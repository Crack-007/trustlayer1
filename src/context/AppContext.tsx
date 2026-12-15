import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  Attestation,
  CategoryId,
  Issuer,
  Profile,
  RealmDataset,
  ToastMessage,
  WalletAccount,
} from "../types";
import {
  ONYX_CHAIN_ID,
  connectWallet,
  disconnectWallet,
  evalRealm,
  fetchNetworkStatus,
  getWalletProvider,
  loadRealmSnapshot,
  type NetworkStatus,
} from "../lib/gno";
import { buildPreviewDataset } from "../data/preview";
import { reputationOf } from "../lib/reputation";

type WalletStatus = "checking" | "disconnected" | "connecting" | "connected" | "error";
type RealmState = "checking" | "available" | "unavailable";

interface WalletState {
  status: WalletStatus;
  account: WalletAccount | null;
  error: string | null;
  provider: string | null;
}

interface RealmStateValue {
  state: RealmState;
  error: string | null;
  fetchedAt: string | null;
  adminAddress: string | null;
}

interface AppContextValue {
  wallet: WalletState;
  network: NetworkStatus & { checking: boolean };
  realm: RealmStateValue;
  dataset: RealmDataset;
  mode: "preview" | "chain";
  toasts: ToastMessage[];
  isIssuer: boolean;
  isAdmin: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  detectWallet: () => string | null;
  refresh: () => Promise<void>;
  refreshNetwork: () => Promise<NetworkStatus>;
  pushToast: (toast: Omit<ToastMessage, "id">) => string;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

const VALID_CATEGORIES: CategoryId[] = [
  "project",
  "opensource",
  "community",
  "achievement",
  "mentorship",
];

function normalizeCategory(value: unknown): CategoryId {
  const candidate = asString(value, "project") as CategoryId;
  return VALID_CATEGORIES.includes(candidate) ? candidate : "project";
}

function normalizeProfiles(raw: unknown[]): Profile[] {
  return raw.map((entry) => {
    const item = entry as Record<string, unknown>;
    return {
      address: asString(item.address),
      username: asString(item.username),
      bio: asString(item.bio),
      skills: Array.isArray(item.skills) ? item.skills.map((s) => asString(s)) : [],
      joinedAt: asString(item.joinedAt, new Date().toISOString()),
      location: asString(item.location) || undefined,
      links: Array.isArray(item.links)
        ? (item.links as Record<string, unknown>[]).map((link) => ({
            label: asString(link.label),
            url: asString(link.url),
          }))
        : undefined,
    };
  });
}

function normalizeAttestations(raw: unknown[]): Attestation[] {
  return raw.map((entry) => {
    const item = entry as Record<string, unknown>;
    const status = asString(item.status) === "revoked" ? "revoked" : "active";
    return {
      id: asString(item.id),
      recipient: asString(item.recipient),
      title: asString(item.title),
      description: asString(item.description),
      category: normalizeCategory(item.category),
      issuer: asString(item.issuer),
      createdAt: asString(item.createdAt, new Date().toISOString()),
      evidence: asString(item.evidence) || undefined,
      status,
      revokedAt: asString(item.revokedAt) || undefined,
      revokedBy: asString(item.revokedBy) || undefined,
      hash: asString(item.hash, asString(item.id)),
    };
  });
}

function normalizeIssuers(raw: unknown[]): Issuer[] {
  return raw.map((entry) => {
    const item = entry as Record<string, unknown>;
    return {
      address: asString(item.address),
      name: asString(item.name, "Authorized issuer"),
      handle: asString(item.handle, "issuer"),
      description: asString(item.description),
      authorizedAt: asString(item.authorizedAt, new Date().toISOString()),
      issued: asNumber(item.issued),
      revoked: asNumber(item.revoked),
      verified: item.verified !== false,
    };
  });
}

function buildDataset(
  profiles: Profile[],
  attestations: Attestation[],
  issuers: Issuer[],
): RealmDataset {
  const reputation = reputationOf(attestations);
  return {
    profiles,
    attestations,
    issuers,
    stats: {
      profiles: profiles.length,
      attestations: attestations.length,
      issuers: issuers.length,
      active: reputation.active,
      revoked: reputation.revoked,
      points: reputation.total,
    },
    source: "chain",
    fetchedAt: new Date().toISOString(),
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const preview = useMemo(() => buildPreviewDataset(), []);
  const [dataset, setDataset] = useState<RealmDataset>(preview);
  const [wallet, setWallet] = useState<WalletState>({
    status: "checking",
    account: null,
    error: null,
    provider: null,
  });
  const [network, setNetwork] = useState<NetworkStatus & { checking: boolean }>({
    reachable: false,
    checking: true,
  });
  const [realm, setRealm] = useState<RealmStateValue>({
    state: "checking",
    error: null,
    fetchedAt: null,
    adminAddress: null,
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timers = useRef<Record<string, number>>({});

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = timers.current[id];
    if (timer) {
      window.clearTimeout(timer);
      delete timers.current[id];
    }
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((current) => [...current.slice(-2), { ...toast, id }]);
      const timer = window.setTimeout(() => dismissToast(id), toast.kind === "error" ? 9000 : 6000);
      timers.current[id] = timer;
      return id;
    },
    [dismissToast],
  );

  const refreshNetwork = useCallback(async () => {
    setNetwork((current) => ({ ...current, checking: true }));
    const status = await fetchNetworkStatus();
    setNetwork({ ...status, checking: false });
    return status;
  }, []);

  /**
   * Wallets such as Adena can inject their provider after the app has mounted.
   * Re-check on demand and for a short window after load so detection is not a
   * one-shot race.
   */
  const detectWallet = useCallback(() => {
    const provider = getWalletProvider();
    const name = provider
      ? typeof window !== "undefined" && window.adena
        ? "Adena"
        : "GnoConnect"
      : null;
    setWallet((current) => {
      if (current.status === "connected" || current.status === "connecting") return current;
      if (current.provider === name) return current;
      return { status: "disconnected", account: null, error: null, provider: name };
    });
    return name;
  }, []);

  useEffect(() => {
    detectWallet();
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      const provider = detectWallet();
      if (provider || attempts >= 16) window.clearInterval(timer);
    }, 500);
    const onFocus = () => detectWallet();
    window.addEventListener("focus", onFocus);
    window.addEventListener("load", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("load", onFocus);
    };
  }, [detectWallet]);

  const probeRealm = useCallback(async () => {
    setRealm((current) => ({ ...current, state: "checking", error: null }));
    const status = await fetchNetworkStatus();
    setNetwork({ ...status, checking: false });
    if (!status.reachable) {
      setRealm({
        state: "unavailable",
        error: status.error ?? "Onyx RPC is unreachable",
        fetchedAt: null,
        adminAddress: null,
      });
      return false;
    }
    try {
      const snapshot = await loadRealmSnapshot();
      const next = buildDataset(
        normalizeProfiles(snapshot.profiles),
        normalizeAttestations(snapshot.attestations),
        normalizeIssuers(snapshot.issuers),
      );
      let adminAddress: string | null = null;
      try {
        const rawAdmin = await evalRealm("AdminAddress()");
        const cleaned = rawAdmin.replace(/^"|"$/g, "").trim();
        adminAddress = cleaned || null;
      } catch {
        adminAddress = null;
      }
      setDataset(next);
      setRealm({
        state: "available",
        error: null,
        fetchedAt: next.fetchedAt,
        adminAddress,
      });
      return true;
    } catch (error) {
      setRealm({
        state: "unavailable",
        error:
          error instanceof Error
            ? error.message
            : "The TrustLayer realm could not be read on Onyx.",
        fetchedAt: null,
        adminAddress: null,
      });
      return false;
    }
  }, []);

  useEffect(() => {
    let active = true;
    const provider =
      typeof window !== "undefined"
        ? window.adena
          ? "Adena"
          : window.gnoConnect
            ? "GnoConnect"
            : null
        : null;
    if (active) {
      setWallet({ status: "disconnected", account: null, error: null, provider });
    }
    void probeRealm();
    return () => {
      active = false;
    };
  }, [probeRealm]);

  const connect = useCallback(async () => {
    setWallet((current) => ({ ...current, status: "connecting", error: null }));
    try {
      const result = await connectWallet();
      setWallet({
        status: "connected",
        account: result.account,
        error: null,
        provider:
          typeof window !== "undefined" && window.adena ? "Adena" : "GnoConnect",
      });
      pushToast({
        kind: "success",
        title: "Wallet connected",
        detail: `${result.account.address.slice(0, 14)}… on ${result.account.chainId}`,
      });
      if (result.warning) {
        pushToast({ kind: "info", title: "Network check", detail: result.warning });
      }
      if (result.account.chainId !== ONYX_CHAIN_ID) {
        pushToast({
          kind: "error",
          title: "Wrong network",
          detail: "Switch this wallet to onyx-1 to sign TrustLayer transactions.",
        });
      }
      await probeRealm();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Wallet connection failed.";
      setWallet((current) => ({ ...current, status: "error", error: message }));
      pushToast({ kind: "error", title: "Connection failed", detail: message });
      throw error;
    }
  }, [probeRealm, pushToast]);

  const disconnect = useCallback(async () => {
    try {
      await disconnectWallet();
    } catch {
      // Wallet-side disconnect is best effort; local state is always cleared.
    }
    setWallet({
      status: "disconnected",
      account: null,
      error: null,
      provider:
        typeof window !== "undefined" && window.adena
          ? "Adena"
          : typeof window !== "undefined" && window.gnoConnect
            ? "GnoConnect"
            : null,
    });
    pushToast({ kind: "info", title: "Wallet disconnected" });
  }, [pushToast]);

  const refresh = useCallback(async () => {
    const ok = await probeRealm();
    pushToast(
      ok
        ? { kind: "success", title: "Realm state refreshed", detail: "Live Onyx data loaded." }
        : {
            kind: "error",
            title: "Realm refresh failed",
            detail: "Showing the last available dataset. No transaction state was changed.",
          },
    );
  }, [probeRealm, pushToast]);

  const isIssuer = useMemo(() => {
    const address = wallet.account?.address?.toLowerCase();
    if (!address) return false;
    return dataset.issuers.some(
      (issuer) => issuer.address.toLowerCase() === address && issuer.verified,
    );
  }, [dataset.issuers, wallet.account]);

  const isAdmin = useMemo(() => {
    const address = wallet.account?.address?.toLowerCase();
    if (!address) return false;
    return Boolean(realm.adminAddress && realm.adminAddress.toLowerCase() === address);
  }, [realm.adminAddress, wallet.account]);

  const value = useMemo<AppContextValue>(
    () => ({
      wallet,
      network,
      realm,
      dataset,
      mode: dataset.source,
      toasts,
      isIssuer,
      isAdmin,
      connect,
      disconnect,
      detectWallet,
      refresh,
      refreshNetwork,
      pushToast,
      dismissToast,
    }),
    [
      wallet,
      network,
      realm,
      dataset,
      toasts,
      isIssuer,
      isAdmin,
      connect,
      disconnect,
      detectWallet,
      refresh,
      refreshNetwork,
      pushToast,
      dismissToast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}

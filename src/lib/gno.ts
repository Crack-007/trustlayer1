import type { WalletAccount } from "../types";

/* -------------------------------------------------------------------------- */
/*  Network configuration                                                     */
/* -------------------------------------------------------------------------- */

export const ONYX_RPC = "https://rpc.onyx.testnets.gno.land:443";
export const ONYX_CHAIN_ID = "onyx-1";
export const ONYX_GNOWEB = "https://onyx.testnets.gno.land";
export const ADENA_URL = "https://adena.app";
export const FAUCET_URL = "https://faucet.gno.land";

/**
 * The realm path is namespaced by the deploying wallet on Onyx.
 * Override with VITE_TRUSTLAYER_REALM after `gnokey maketx addpkg`.
 */
export const REALM_PATH =
  (import.meta.env.VITE_TRUSTLAYER_REALM as string | undefined) ||
  "gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer";

export const EXPLORER_TX_URL = `${ONYX_GNOWEB}/x/tx`;

export function gnowebRealmUrl(path = REALM_PATH) {
  return `${ONYX_GNOWEB}/${path.replace(/^gno\.land\//, "").replace(/^\/+/, "")}`;
}

export function gnowebTxUrl(hash: string) {
  return `${ONYX_GNOWEB}/x/tx/${hash.replace(/^0x/, "")}`;
}

/* -------------------------------------------------------------------------- */
/*  Adena / GnoConnect wallet types                                           */
/* -------------------------------------------------------------------------- */

interface AdenaResponse {
  code?: string;
  message?: string;
  status?: string;
  hash?: string;
  value?: unknown;
  data?: unknown;
  address?: string;
  chainId?: string;
  publicKey?: string;
}

interface AdenaProvider {
  AddEstablish(name: string): Promise<AdenaResponse>;
  GetAccount(): Promise<AdenaResponse>;
  GetNetwork?(): Promise<AdenaResponse>;
  SwitchNetwork?(chainId: string): Promise<AdenaResponse>;
  AddNetwork?(network: Record<string, unknown>): Promise<AdenaResponse>;
  DoContract(payload: Record<string, unknown>): Promise<AdenaResponse>;
}

declare global {
  interface Window {
    adena?: AdenaProvider;
    gnoConnect?: AdenaProvider;
    ethereum?: unknown;
  }
}

export function getWalletProvider(): AdenaProvider | null {
  if (typeof window === "undefined") return null;
  return window.adena ?? window.gnoConnect ?? null;
}

export function walletName(): string {
  if (typeof window === "undefined") return "GnoConnect";
  if (window.adena) return "Adena";
  if (window.gnoConnect) return "GnoConnect";
  return "GnoConnect";
}

function pickAddress(payload: AdenaResponse | undefined): string | null {
  if (!payload) return null;
  const candidate = payload as unknown as Record<string, unknown>;
  const value = candidate.value as Record<string, unknown> | undefined;
  const data = payload.data as Record<string, unknown> | undefined;
  const address =
    payload.address ??
    value?.address ??
    data?.address ??
    (candidate.accounts as { address?: string }[] | undefined)?.[0]?.address ??
    (value?.accounts as { address?: string }[] | undefined)?.[0]?.address ??
    null;
  return typeof address === "string" && address.length > 0 ? address : null;
}

function pickChain(payload: AdenaResponse | undefined): string | null {
  if (!payload) return null;
  const candidate = payload as unknown as Record<string, unknown>;
  const value = candidate.value as Record<string, unknown> | undefined;
  const data = payload.data as Record<string, unknown> | undefined;
  const chain =
    payload.chainId ?? value?.chain_id ?? value?.chainId ?? data?.chain_id ?? null;
  return typeof chain === "string" ? chain : null;
}

export interface ConnectResult {
  account: WalletAccount;
  warning?: string;
}

/**
 * Establishes a GnoConnect session and reads the caller identity from the
 * wallet. The address is only ever used as a read target / transaction signer
 * context — authorization is always enforced by the realm using the caller.
 */
export async function connectWallet(): Promise<ConnectResult> {
  const provider = getWalletProvider();
  if (!provider) {
    throw new Error(
      "No Gno-compatible wallet detected. Install Adena and refresh this page.",
    );
  }

  const established = await provider.AddEstablish("TrustLayer");
  if (established?.code && established.code !== "SUCCESS" && established.code !== "OK") {
    throw new Error(established.message || "Wallet connection was rejected.");
  }

  const accountResponse = await provider.GetAccount();
  const address = pickAddress(accountResponse);
  if (!address) {
    throw new Error("The wallet did not return an account. Unlock it and try again.");
  }

  let chainId = pickChain(accountResponse) ?? ONYX_CHAIN_ID;
  let warning: string | undefined;

  if (chainId !== ONYX_CHAIN_ID) {
    try {
      if (provider.SwitchNetwork) {
        await provider.SwitchNetwork(ONYX_CHAIN_ID);
      } else if (provider.AddNetwork) {
        await provider.AddNetwork({
          chainId: ONYX_CHAIN_ID,
          rpc: ONYX_RPC,
          chainName: "Gno.land Onyx",
        });
      }
      const refreshed = await provider.GetAccount();
      chainId = pickChain(refreshed) ?? ONYX_CHAIN_ID;
    } catch {
      warning =
        "Wallet is connected to a different network. Switch to Onyx (onyx-1) before signing.";
    }
  }

  return { account: { address, chainId }, warning };
}

export async function switchToOnyx(): Promise<void> {
  const provider = getWalletProvider();
  if (!provider) throw new Error("No Gno-compatible wallet detected.");
  if (provider.SwitchNetwork) {
    await provider.SwitchNetwork(ONYX_CHAIN_ID);
    return;
  }
  if (provider.AddNetwork) {
    await provider.AddNetwork({
      chainId: ONYX_CHAIN_ID,
      rpc: ONYX_RPC,
      chainName: "Gno.land Onyx",
    });
    return;
  }
  throw new Error("This wallet does not support network switching.");
}

export async function disconnectWallet(): Promise<void> {
  // GnoConnect wallets manage sessions themselves. Clearing local session state
  // is the supported disconnect behaviour for Adena dApps.
  return;
}

export interface RealmCall {
  func: string;
  args?: string[];
  gasWanted?: number;
  gasFee?: number;
}

export interface RealmCallResult {
  hash?: string;
  code?: string;
  raw: unknown;
}

/** Signs and broadcasts a crossing call through the user's wallet. */
export async function callRealm(call: RealmCall): Promise<RealmCallResult> {
  const provider = getWalletProvider();
  if (!provider) throw new Error("No Gno-compatible wallet detected.");
  const account = await provider.GetAccount();
  const address = pickAddress(account);
  if (!address) throw new Error("Wallet is locked. Unlock it and try again.");

  const payload = {
    messages: [
      {
        type: "/vm.m_call",
        value: {
          caller: address,
          send: "",
          pkg_path: REALM_PATH,
          func: call.func,
          args: call.args ?? [],
        },
      },
    ],
    gasFee: call.gasFee ?? 4000,
    gasWanted: call.gasWanted ?? 3_000_000,
  };

  const response = await provider.DoContract(payload);
  if (response?.code && !["SUCCESS", "OK", "TRANSACTION_SENT"].includes(response.code)) {
    throw new Error(response.message || "The wallet rejected this transaction.");
  }
  return {
    hash: response?.hash ?? (response?.value as { hash?: string } | undefined)?.hash,
    code: response?.code,
    raw: response,
  };
}

/* -------------------------------------------------------------------------- */
/*  RPC reads                                                                 */
/* -------------------------------------------------------------------------- */

interface JsonRpcResponse<T> {
  result?: T;
  error?: { code?: number; message?: string; data?: string };
}

async function rpc<T>(
  method: string,
  params: unknown[] | Record<string, unknown> = [],
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const response = await fetch(ONYX_RPC, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`RPC returned HTTP ${response.status}`);
    const body = (await response.json()) as JsonRpcResponse<T>;
    if (body.error) {
      throw new Error(body.error.data || body.error.message || "RPC error");
    }
    if (!body.result) throw new Error("RPC returned an empty result");
    return body.result;
  } finally {
    clearTimeout(timer);
  }
}

function decodeMaybeBase64(value: unknown): string {
  if (typeof value !== "string") return "";
  try {
    const binary = atob(value);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return value;
  }
}

interface AbciQueryResult {
  response?: {
    code?: number;
    value?: string;
    data?: string;
    Data?: string;
    log?: string;
    Log?: string;
    ResponseBase?: {
      Error?: unknown;
      Data?: string | null;
      Log?: string | null;
    };
  };
}

function encodeBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

/**
 * Gno exposes read-only evaluation through ABCI queries. The data payload is
 * `<pkgpath>.<Expr>`, e.g. `gno.land/r/...trustlayer.ProfilesJSON()`.
 * Onyx expects the payload to be base64 encoded, and returns the result value
 * base64 encoded inside `response.ResponseBase.Data` (or flat fields).
 */
async function abciQuery(path: string, data: string): Promise<string> {
  const result = await rpc<AbciQueryResult>("abci_query", {
    path,
    data: encodeBase64(data),
  });
  const response = result?.response;
  if (!response) throw new Error("The Onyx RPC returned an empty response.");
  const base = response.ResponseBase;
  const log = base?.Log ?? response.log ?? response.Log ?? "";
  if (base?.Error || log.includes("= Error =") || log.includes("package not found")) {
    throw new Error(log.split("\n")[0] || "The realm query failed.");
  }
  if (response.code && response.code !== 0) {
    throw new Error(log || "The realm query failed.");
  }
  const raw = base?.Data ?? response.value ?? response.data ?? response.Data ?? "";
  const decoded = decodeMaybeBase64(raw);
  if (!decoded.trim()) throw new Error("The realm returned an empty response.");
  return decoded;
}

/**
 * Extracts a plain string from either the Amino TypedValue JSON returned by
 * vm/qeval_json or the human-readable text returned by vm/qeval.
 */
function extractString(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) throw new Error("The realm returned an empty response.");
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    const candidates = Array.isArray(parsed)
      ? parsed
      : Array.isArray((parsed as { results?: unknown[] })?.results)
        ? (parsed as { results: unknown[] }).results
        : [parsed];
    for (const candidate of candidates) {
      const item = candidate as { V?: { value?: unknown }; value?: unknown };
      const value = item?.V?.value ?? item?.value;
      if (typeof value === "string") return value;
      if (value !== undefined && value !== null) return JSON.stringify(value);
    }
    if (typeof parsed === "string") return parsed;
  } catch {
    // Fall through: vm/qeval may return raw or quoted text.
  }
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    try {
      const unquoted = JSON.parse(trimmed) as unknown;
      if (typeof unquoted === "string") return unquoted;
    } catch {
      // ignore
    }
  }
  return trimmed;
}

/**
 * Evaluates a read-only realm expression on Onyx.
 * Prefers vm/qeval_json (structured Amino JSON), then falls back to vm/qeval.
 */
export async function evalRealm(expression: string, realm = REALM_PATH): Promise<string> {
  const data = `${realm}.${expression}`;
  try {
    const raw = await abciQuery("vm/qeval_json", data);
    return extractString(raw);
  } catch {
    const raw = await abciQuery("vm/qeval", data);
    return extractString(raw);
  }
}

export interface NetworkStatus {
  reachable: boolean;
  chainId?: string;
  height?: string;
  error?: string;
}

export async function fetchNetworkStatus(): Promise<NetworkStatus> {
  try {
    const result = await rpc<{
      node_info?: { network?: string };
      sync_info?: { latest_block_height?: string };
    }>("status", ["0"]);
    return {
      reachable: true,
      chainId: result?.node_info?.network,
      height: result?.sync_info?.latest_block_height,
    };
  } catch (error) {
    return {
      reachable: false,
      error: error instanceof Error ? error.message : "Onyx RPC is unreachable",
    };
  }
}

export interface TxResult {
  found: boolean;
  code?: number;
  height?: string;
  rawLog?: string;
  gasUsed?: string;
}

export async function fetchTransaction(hash: string): Promise<TxResult> {
  try {
    const result = await rpc<{
      tx_result?: { code?: number; height?: number; log?: string; gas_used?: string };
    }>("tx", [hash]);
    if (!result) return { found: false };
    return {
      found: true,
      code: result.tx_result?.code,
      height: String(result.tx_result?.height ?? ""),
      rawLog: result.tx_result?.log,
      gasUsed: result.tx_result?.gas_used,
    };
  } catch {
    return { found: false };
  }
}

/** Polls the RPC until the transaction is included or the timeout expires. */
export async function waitForTransaction(
  hash: string,
  { attempts = 20, interval = 2500 }: { attempts?: number; interval?: number } = {},
): Promise<TxResult> {
  let last: TxResult = { found: false };
  for (let i = 0; i < attempts; i += 1) {
    last = await fetchTransaction(hash);
    if (last.found) return last;
    await new Promise((resolve) => setTimeout(resolve, interval));
  }
  return last;
}

/* -------------------------------------------------------------------------- */
/*  Realm snapshot                                                            */
/* -------------------------------------------------------------------------- */

export interface ChainSnapshot {
  profiles: unknown[];
  attestations: unknown[];
  issuers: unknown[];
}

function parseJsonArray<T>(raw: string, label: string): T[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (Array.isArray(parsed)) return parsed as T[];
    if (parsed && typeof parsed === "object" && Array.isArray((parsed as { items?: unknown[] }).items)) {
      return (parsed as { items: T[] }).items;
    }
    throw new Error("not an array");
  } catch {
    throw new Error(`Could not decode ${label} from the realm response.`);
  }
}

export async function loadRealmSnapshot(): Promise<ChainSnapshot> {
  const [profilesRaw, attestationsRaw, issuersRaw] = await Promise.all([
    evalRealm("ProfilesJSON()"),
    evalRealm("AttestationsJSON()"),
    evalRealm("IssuersJSON()"),
  ]);
  return {
    profiles: parseJsonArray(profilesRaw, "profiles"),
    attestations: parseJsonArray(attestationsRaw, "attestations"),
    issuers: parseJsonArray(issuersRaw, "issuers"),
  };
}

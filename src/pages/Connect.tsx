import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ExternalLink,
  Fingerprint,
  Loader2,
  Network,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wallet,
  XCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AppShell, PageHeader } from "../components/layout";
import {
  ADENA_URL,
  FAUCET_URL,
  ONYX_CHAIN_ID,
  ONYX_GNOWEB,
  ONYX_RPC,
  REALM_PATH,
  switchToOnyx,
  walletName,
} from "../lib/gno";
import { shortAddress } from "../lib/reputation";
import { Button, Card, CopyButton, DataModeBadge, InlineNotice } from "../components/ui";

export default function Connect() {
  const { wallet, connect, disconnect, detectWallet, network, realm, pushToast } = useApp();
  const [busy, setBusy] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const detected = wallet.provider !== null;
  const connected = wallet.status === "connected" && wallet.account !== null;
  const wrongNetwork = connected && wallet.account?.chainId !== ONYX_CHAIN_ID;
  const inFrame = typeof window !== "undefined" && window.self !== window.top;

  const handleConnect = async () => {
    setBusy(true);
    setError(null);
    try {
      await connect();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleSwitch = async () => {
    setSwitching(true);
    setError(null);
    try {
      await switchToOnyx();
      pushToast({
        kind: "success",
        title: "Network switch requested",
        detail: `Confirm the switch to ${ONYX_CHAIN_ID} in your wallet.`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network switch failed.");
    } finally {
      setSwitching(false);
    }
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Wallet & network"
        title="Connect your Gno wallet"
        description="TrustLayer uses GnoConnect. Your wallet holds the keys; the realm checks the caller. We never ask for a seed phrase and never store private keys."
        actions={<DataModeBadge />}
      />

      {inFrame ? (
        <InlineNotice
          tone="warning"
          title="Preview frame detected — wallet extensions cannot inject here"
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                window.open(window.location.href, "_blank", "noopener,noreferrer")
              }
            >
              Open in new tab
            </Button>
          }
        >
          Adena and other browser extensions are blocked inside embedded previews. Open this page in
          a top-level tab, or use the read-only explorer until then.
        </InlineNotice>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-lg border border-line bg-white/[0.03] font-mono text-[11px] text-slate-400">
                  1
                </span>
                <h2 className="text-[14px] font-medium text-white">Choose a GnoConnect wallet</h2>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] ${
                  detected
                    ? "border-mint/25 bg-mint/10 text-mint"
                    : "border-amber/25 bg-amber/[0.07] text-amber"
                }`}
              >
                {detected ? <CheckCircle2 className="size-3" /> : <XCircle className="size-3" />}
                {detected ? `${walletName()} detected` : "Not detected"}
              </span>
            </div>

            <div className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex size-12 items-center justify-center rounded-xl border border-mint/20 bg-mint/[0.06] text-mint">
                    <Wallet className="size-5" />
                  </span>
                  <div>
                    <div className="text-[13.5px] font-medium text-white">Adena Wallet</div>
                    <div className="mt-0.5 text-[11.5px] text-slate-500">
                      Gno.land-native wallet · GnoConnect provider
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a href={ADENA_URL} target="_blank" rel="noreferrer">
                    <Button variant="secondary" size="sm" iconRight={<ExternalLink className="size-3.5" />}>
                      Get Adena
                    </Button>
                  </a>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      const found = detectWallet();
                      pushToast(
                        found
                          ? { kind: "success", title: `${found} detected`, detail: "Approve the connection in your wallet." }
                          : {
                              kind: "error",
                              title: "Still not detected",
                              detail: "Open this page in a top-level Chromium tab and allow Adena site access.",
                            },
                      );
                    }}
                    icon={<RefreshCw className="size-3.5" />}
                  >
                    Recheck
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleConnect}
                    loading={busy || wallet.status === "connecting"}
                    disabled={!detected || connected}
                    icon={<Fingerprint className="size-3.5" />}
                  >
                    {connected ? "Connected" : "Connect"}
                  </Button>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-line/70 bg-white/[0.015] px-3.5 py-3 text-[11.5px] leading-relaxed text-slate-500">
                {detected
                  ? "TrustLayer requests a read-only account session. Transaction signing always happens in a wallet confirmation popup."
                  : "Install the browser extension, create or import an account, then reload this page. No wallet file or mnemonic is uploaded to this site."}
              </div>

              {!detected ? (
                <div className="mt-3 rounded-lg border border-amber/20 bg-amber/[0.035] px-3.5 py-3">
                  <div className="text-[10px] font-medium uppercase tracking-[0.13em] text-amber">
                    Wallet not injecting?
                  </div>
                  <ul className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-slate-400">
                    <li>· Open this page in a top-level tab — preview iframes block wallet extensions.</li>
                    <li>· Use Chrome, Brave or Edge, not Firefox/Safari.</li>
                    <li>· Set Adena site access to “On all sites” in the extensions menu.</li>
                    <li>· Refresh, then press Recheck above.</li>
                  </ul>
                </div>
              ) : null}

              {error ? (
                <div className="mt-4">
                  <InlineNotice tone="error" title="Connection error">
                    {error}
                  </InlineNotice>
                </div>
              ) : null}

              {wrongNetwork ? (
                <div className="mt-4">
                  <InlineNotice
                    tone="warning"
                    title={`Wallet is on ${wallet.account?.chainId}`}
                    action={
                      <Button size="sm" variant="secondary" onClick={handleSwitch} loading={switching}>
                        Switch to Onyx
                      </Button>
                    }
                  >
                    TrustLayer transactions must be signed on {ONYX_CHAIN_ID}.
                  </InlineNotice>
                </div>
              ) : null}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex size-7 items-center justify-center rounded-lg border border-line bg-white/[0.03] font-mono text-[11px] text-slate-400">
                  2
                </span>
                <h2 className="text-[14px] font-medium text-white">Target network</h2>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] ${
                  network.reachable
                    ? "border-mint/25 bg-mint/10 text-mint"
                    : "border-rose/25 bg-rose/[0.07] text-rose"
                }`}
              >
                <span className={`size-1.5 rounded-full ${network.reachable ? "bg-mint" : "bg-rose"}`} />
                {network.checking ? "Checking" : network.reachable ? "RPC online" : "RPC offline"}
              </span>
            </div>
            <div className="space-y-4 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line/80 bg-[#080f17] p-4">
                  <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500">Chain</div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-mint/[0.07] text-mint">
                      <Network className="size-3.5" />
                    </span>
                    <div>
                      <div className="text-[12.5px] text-white">Gno.land Onyx</div>
                      <div className="font-mono text-[10px] text-slate-500">{ONYX_CHAIN_ID}</div>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-line/80 bg-[#080f17] p-4">
                  <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500">Block height</div>
                  <div className="mt-1.5 font-mono text-[14px] text-white">
                    {network.height ? `#${Number(network.height).toLocaleString()}` : "—"}
                  </div>
                  <div className="mt-1 text-[10.5px] text-slate-500">
                    {network.reachable ? "Public Onyx RPC" : "Unreachable from this browser"}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-line/80 bg-[#080f17] p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-slate-500">
                    RPC endpoint
                  </span>
                  <a
                    href={ONYX_RPC}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[10.5px] text-slate-500 hover:text-mint"
                  >
                    Check <ArrowUpRight className="size-3" />
                  </a>
                </div>
                <div className="mt-1.5 break-all font-mono text-[10.5px] text-slate-400">{ONYX_RPC}</div>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-line/60 pt-3">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-slate-500">
                    Realm path
                  </span>
                  <span className="truncate font-mono text-[10.5px] text-slate-400" title={REALM_PATH}>
                    {REALM_PATH}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/70 bg-white/[0.015] px-3.5 py-3">
                <div className="flex items-center gap-2 text-[11.5px] text-slate-400">
                  <Sparkles className="size-3.5 text-mint" />
                  Need test GNOT for gas?
                </div>
                <a
                  href={FAUCET_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-mint"
                >
                  Open the faucet <ExternalLink className="size-3" />
                </a>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="text-[13px] font-medium text-white">Session</h2>
            <div className="mt-4">
              {connected ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 rounded-xl border border-mint/20 bg-mint/[0.04] px-3.5 py-3">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-mint/15 text-mint">
                      <CheckCircle2 className="size-4" />
                    </span>
                    <div>
                      <div className="text-[12px] font-medium text-white">Wallet connected</div>
                      <div className="text-[10.5px] text-slate-500">
                        {wallet.provider ?? "GnoConnect"} · {wallet.account?.chainId}
                      </div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-line/80 bg-[#080f17] p-3.5">
                    <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500">
                      Account address
                    </div>
                    <div className="mt-1.5 break-all font-mono text-[10.5px] leading-relaxed text-slate-300">
                      {wallet.account?.address}
                    </div>
                    <div className="mt-2.5 flex items-center gap-2">
                      <CopyButton value={wallet.account?.address ?? ""} label="Copy address" />
                      <Link
                        to={`/profile/${wallet.account?.address}`}
                        className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[11px] text-slate-400 hover:text-white"
                      >
                        View profile <ArrowUpRight className="size-3" />
                      </Link>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() => navigate("/dashboard")}
                      iconRight={<ArrowRight className="size-3.5" />}
                    >
                      Go to dashboard
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => void disconnect()}>
                      Disconnect
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-line px-4 py-6 text-center">
                  <span className="mx-auto flex size-10 items-center justify-center rounded-xl border border-line bg-[#0c141e] text-slate-500">
                    <Wallet className="size-4" />
                  </span>
                  <div className="mt-3 text-[12.5px] font-medium text-white">No wallet connected</div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    You can browse public profiles and verify records without connecting.
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    <Button size="sm" onClick={handleConnect} loading={busy} disabled={!detected}>
                      Connect wallet
                    </Button>
                    <Link to="/explorer" className="text-[11px] text-slate-500 hover:text-mint">
                      Continue read-only
                    </Link>
                    <Link to="/demo" className="text-[11px] text-mint/80 hover:text-mint">
                      No wallet? Use the CLI demo path
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-[13px] font-medium text-white">What happens next</h2>
            <ol className="mt-4 space-y-3">
              {[
                "Approve the site in your wallet.",
                "Your address is read — never imported.",
                "Register a profile or inspect one.",
                "Issuers sign records; scores update on-chain.",
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-2.5 text-[11.5px] text-slate-400">
                  <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-mint/25 bg-mint/[0.07] text-[9px] text-mint">
                    {connected && index === 0 ? <Check className="size-2.5" /> : index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </Card>

          <div className="rounded-xl border border-line/70 bg-[#080f17] p-4">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-300">
              <ShieldCheck className="size-3.5 text-mint" /> Realm read status
            </div>
            <div className="mt-2 text-[11px] leading-relaxed text-slate-500">
              {realm.state === "available"
                ? "The deployed TrustLayer realm is readable on Onyx."
                : realm.error ?? "Probing the Onyx realm…"}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <a
                href={ONYX_GNOWEB}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-mint"
              >
                Open gnoweb <ExternalLink className="size-3" />
              </a>
              <span className="ml-auto font-mono text-[10px] text-slate-600">
                {shortAddress(REALM_PATH, 18, 8)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-line/60 bg-white/[0.015] px-4 py-3 text-[11px] text-slate-500">
        {connected ? (
          <Loader2 className="size-3.5 text-mint" />
        ) : (
          <Wallet className="size-3.5 text-slate-600" />
        )}
        Wallet sessions are managed by the extension. TrustLayer stores no keys, no seed phrases and
        no personal wallet metadata outside your browser.
      </div>
    </AppShell>
  );
}

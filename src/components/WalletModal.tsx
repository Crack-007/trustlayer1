import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Fingerprint,
  Loader2,
  ShieldCheck,
  Wallet,
  XCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { ADENA_URL, ONYX_CHAIN_ID, ONYX_RPC, walletName } from "../lib/gno";
import { shortAddress } from "../lib/reputation";
import { Button, InlineNotice, Modal } from "./ui";

export function WalletModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { wallet, connect, detectWallet, pushToast } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const detected = wallet.provider !== null;
  const inFrame = typeof window !== "undefined" && window.self !== window.top;

  useEffect(() => {
    if (open) setError(null);
  }, [open]);

  const handleConnect = async () => {
    setBusy(true);
    setError(null);
    try {
      await connect();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Connect a Gno wallet"
      description="TrustLayer uses GnoConnect. Signing happens entirely inside your wallet."
    >
        <div className="space-y-4">
          {inFrame ? (
            <div className="rounded-xl border border-amber/25 bg-amber/[0.06] px-4 py-3 text-[11.5px] leading-relaxed text-amber">
              <span className="font-medium">Embedded preview detected.</span> Browser wallet
              extensions cannot inject into iframes. Open this app in a top-level tab, or use the
              read-only explorer.{" "}
              <button
                type="button"
                className="underline decoration-amber/40 underline-offset-2"
                onClick={() => window.open(window.location.href, "_blank", "noopener,noreferrer")}
              >
                Open in new tab
              </button>
            </div>
          ) : null}
          <div
            className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 ${
            detected ? "border-mint/25 bg-mint/[0.05]" : "border-amber/25 bg-amber/[0.05]"
          }`}
        >
          <span className={detected ? "text-mint" : "text-amber"}>
            {detected ? <CheckCircle2 className="size-5" /> : <XCircle className="size-5" />}
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium text-white">
              {detected ? `${walletName()} detected` : "No wallet detected"}
            </div>
            <p className="mt-1 text-[12px] leading-relaxed text-slate-400">
              {detected
                ? "Your wallet will ask you to approve this site and read your account. No seed phrase is ever requested."
                : "Install Adena, the Gno.land wallet, then open this app in a top-level Chromium tab and allow site access."}
            </p>
            {!detected ? (
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <a
                  href={ADENA_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-amber underline decoration-amber/30 underline-offset-2"
                >
                  Install Adena <ExternalLink className="size-3" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const found = detectWallet();
                    pushToast(
                      found
                        ? { kind: "success", title: `${found} detected`, detail: "Approve the connection in your wallet." }
                        : {
                            kind: "error",
                            title: "Wallet still not detected",
                            detail: "Open this app in a top-level Chromium tab and allow Adena site access.",
                          },
                    );
                  }}
                  className="inline-flex items-center gap-1 rounded border border-line px-2 py-1 text-[11px] text-slate-300 hover:border-mint/30 hover:text-mint"
                >
                  <Loader2 className="size-3" /> Recheck
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="space-y-2 rounded-xl border border-line/80 bg-[#080e16] p-4">
          <div className="text-[10.5px] font-medium uppercase tracking-[0.15em] text-slate-500">
            Target network
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] text-slate-200">Gno.land Onyx</span>
            <span className="font-mono text-[11px] text-slate-500">{ONYX_CHAIN_ID}</span>
          </div>
          <div className="truncate font-mono text-[10.5px] text-slate-600">{ONYX_RPC}</div>
          <div className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-500">
            <Fingerprint className="size-3 text-mint" />
            Caller identity is enforced inside the realm, never trusted from the UI.
          </div>
        </div>

        {error ? <InlineNotice tone="error">{error}</InlineNotice> : null}

        <Button
          full
          size="lg"
          onClick={handleConnect}
          loading={busy || wallet.status === "connecting"}
          disabled={!detected}
          icon={detected ? <Wallet className="size-4" /> : undefined}
        >
          {busy ? "Waiting for wallet…" : detected ? "Connect wallet" : "Wallet required"}
        </Button>

        <div className="flex items-center justify-between gap-3 pt-1">
          <Link
            to="/connect"
            onClick={onClose}
            className="inline-flex items-center gap-1 text-[12px] text-slate-400 transition-colors hover:text-mint"
          >
            Open connection guide <ArrowRight className="size-3" />
          </Link>
          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
            <ShieldCheck className="size-3 text-mint" /> Read-only explorer is always available
          </span>
        </div>

        {wallet.status === "connected" && wallet.account ? (
          <div className="rounded-lg border border-line/70 bg-white/[0.02] px-3 py-2 font-mono text-[11px] text-slate-400">
            Connected: {shortAddress(wallet.account.address, 10, 6)}
            <button
              type="button"
              className="ml-2 text-mint underline decoration-mint/30 underline-offset-2"
              onClick={() => {
                pushToast({ kind: "info", title: "Copy your address from the profile page" });
              }}
            >
              details
            </button>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}

export const ConnectModal = WalletModal;

export function WalletStatusInline() {
  const { wallet, network } = useApp();
  if (wallet.status === "connected" && wallet.account) {
    return (
      <span className="inline-flex items-center gap-2 text-[12px] text-slate-400">
        <span className="size-1.5 rounded-full bg-mint" />
        <span className="font-mono">{shortAddress(wallet.account.address, 8, 4)}</span>
        <span className="text-slate-600">·</span>
        <span className="font-mono text-[11px]">{wallet.account.chainId}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-2 text-[12px] text-slate-500">
      {network.checking ? (
        <Loader2 className="size-3 animate-spin" />
      ) : (
        <span className={`size-1.5 rounded-full ${network.reachable ? "bg-mint" : "bg-rose"}`} />
      )}
      {network.checking
        ? "Checking Onyx…"
        : network.reachable
          ? "Onyx reachable · no wallet"
          : "Onyx unreachable"}
    </span>
  );
}

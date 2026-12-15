import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, Copy, LogOut, UserRound, Wallet } from "lucide-react";
import { useApp } from "../context/AppContext";
import { shortAddress } from "../lib/reputation";
import { WalletModal } from "./WalletModal";
import { buttonClasses } from "./ui";
import { cn } from "../utils/cn";

export function WalletButton({
  size = "sm",
  className,
}: {
  size?: "sm" | "md";
  className?: string;
}) {
  const { wallet, disconnect, pushToast } = useApp();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (event: MouseEvent) => {
      if (container.current && !container.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menuOpen]);

  const copy = async () => {
    if (!wallet.account) return;
    try {
      await navigator.clipboard.writeText(wallet.account.address);
      setCopied(true);
      pushToast({ kind: "success", title: "Address copied" });
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      pushToast({ kind: "error", title: "Could not copy address" });
    }
  };

  if (wallet.status === "connected" && wallet.account) {
    return (
      <div ref={container} className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          className={cn(
            buttonClasses("secondary", size),
            "gap-2 font-mono text-[11.5px]",
            className,
          )}
        >
          <span className="size-1.5 rounded-full bg-mint" />
          {shortAddress(wallet.account.address, 7, 4)}
          <ChevronDown className={cn("size-3.5 text-slate-500 transition-transform", menuOpen && "rotate-180")} />
        </button>
        {menuOpen ? (
          <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 overflow-hidden rounded-xl border border-line bg-[#0a121b] shadow-panel animate-fade-up">
            <div className="border-b border-line px-4 py-3">
              <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500">
                Connected account
              </div>
              <div className="mt-1 break-all font-mono text-[11px] text-slate-300">
                {wallet.account.address}
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[10.5px] text-slate-500">
                <span className="size-1.5 rounded-full bg-mint" />
                {wallet.provider ?? "GnoConnect"} · {wallet.account.chainId}
              </div>
            </div>
            <div className="p-1.5">
              <button
                type="button"
                onClick={copy}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-slate-300 hover:bg-white/5"
              >
                {copied ? <Check className="size-3.5 text-mint" /> : <Copy className="size-3.5 text-slate-500" />}
                Copy address
              </button>
              <Link
                to={`/profile/${wallet.account.address}`}
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-slate-300 hover:bg-white/5"
              >
                <UserRound className="size-3.5 text-slate-500" /> My public profile
              </Link>
              <Link
                to="/connect"
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-slate-300 hover:bg-white/5"
              >
                <Wallet className="size-3.5 text-slate-500" /> Wallet & network settings
              </Link>
              <div className="my-1 h-px bg-line" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void disconnect();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-rose/90 hover:bg-rose/5"
              >
                <LogOut className="size-3.5" /> Disconnect
              </button>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(buttonClasses("primary", size), className)}
        disabled={wallet.status === "connecting" || wallet.status === "checking"}
      >
        <Wallet className="size-3.5" />
        {wallet.status === "connecting" || wallet.status === "checking" ? "Connecting…" : "Connect wallet"}
      </button>
      <WalletModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

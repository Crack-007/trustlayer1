import {
  useEffect,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Inbox,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn } from "../utils/cn";
import type { AttestationStatus, CategoryId } from "../types";
import { CATEGORIES, shortAddress, tierFor } from "../lib/reputation";
import { useApp } from "../context/AppContext";

/* -------------------------------------------------------------------------- */
/*  Buttons                                                                   */
/* -------------------------------------------------------------------------- */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md" | "lg";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-mint text-[#03130e] hover:bg-[#5aebbb] shadow-[0_10px_30px_-12px_rgba(62,224,168,0.55)] border border-mint/60",
  secondary:
    "bg-[#101a25] text-slate-100 border border-line hover:border-[#2b4053] hover:bg-[#13202c]",
  ghost: "bg-transparent text-slate-300 border border-transparent hover:bg-white/5 hover:text-white",
  danger:
    "bg-rose/10 text-rose border border-rose/30 hover:bg-rose/20 hover:border-rose/50",
  outline:
    "bg-transparent text-mint border border-mint/35 hover:bg-mint/10 hover:border-mint/60",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[13px] rounded-lg gap-1.5",
  md: "h-11 px-5 text-sm rounded-xl gap-2",
  lg: "h-12 px-6 text-[15px] rounded-xl gap-2",
};

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md") {
  return cn(
    "inline-flex items-center justify-center font-medium transition-all duration-200 select-none disabled:cursor-not-allowed disabled:opacity-45",
    buttonVariants[variant],
    buttonSizes[size],
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  full?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  iconRight,
  full,
  className,
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={cn(buttonClasses(variant, size), full && "w-full", className)}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" /> : icon}
      {children}
      {iconRight}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/*  Surfaces                                                                  */
/* -------------------------------------------------------------------------- */

export function Card({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article";
}) {
  return <Tag className={cn("card hairline-top", className)}>{children}</Tag>;
}

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("card-flat", className)}>{children}</div>;
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-line/80", className)} />;
}

export function SectionLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400",
        className,
      )}
    >
      <span className="inline-block size-1.5 rounded-full bg-mint/80" />
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow ? <SectionLabel className="mb-4">{eyebrow}</SectionLabel> : null}
        <h2 className="text-[26px] leading-[1.12] font-medium tracking-[-0.035em] text-white sm:text-[34px]">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-[15px] leading-relaxed text-slate-400">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Badges & pills                                                            */
/* -------------------------------------------------------------------------- */

type Tone = "mint" | "violet" | "cyan" | "amber" | "rose" | "neutral";

const tones: Record<Tone, string> = {
  mint: "bg-mint/10 text-mint border-mint/25",
  violet: "bg-violet/10 text-violet border-violet/25",
  cyan: "bg-cyan/10 text-cyan border-cyan/25",
  amber: "bg-amber/10 text-amber border-amber/25",
  rose: "bg-rose/10 text-rose border-rose/25",
  neutral: "bg-white/5 text-slate-300 border-white/10",
};

export function Badge({
  children,
  tone = "neutral",
  className,
  dot = false,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none",
        tones[tone],
        className,
      )}
    >
      {dot ? <span className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

export function StatusPill({ status }: { status: AttestationStatus }) {
  return (
    <Badge tone={status === "active" ? "mint" : "rose"} dot>
      {status === "active" ? "Active" : "Revoked"}
    </Badge>
  );
}

export function CategoryPill({
  category,
  withPoints = false,
}: {
  category: CategoryId;
  withPoints?: boolean;
}) {
  const meta = CATEGORIES[category];
  if (!meta) return null;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium leading-none"
      style={{
        color: meta.color,
        borderColor: `${meta.color}33`,
        backgroundColor: meta.soft,
      }}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
      {meta.short}
      {withPoints ? <span className="opacity-70">· {meta.points}</span> : null}
    </span>
  );
}

export function TierChip({ points, className }: { points: number; className?: string }) {
  const tier = tierFor(points);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
        className,
      )}
      style={{
        color: tier.color,
        borderColor: `${tier.color}33`,
        backgroundColor: `${tier.color}14`,
      }}
    >
      {tier.label}
    </span>
  );
}

export function VerificationBadge({
  verified,
  label = "Verified on-chain",
  className,
}: {
  verified: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
        verified
          ? "border-mint/25 bg-mint/10 text-mint"
          : "border-white/10 bg-white/5 text-slate-400",
        className,
      )}
    >
      <ShieldCheck className="size-3.5" />
      {verified ? label : "Unverified"}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Avatar                                                                    */
/* -------------------------------------------------------------------------- */

function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

const avatarSizes = {
  xs: "size-7 text-[10px] rounded-md",
  sm: "size-9 text-[11px] rounded-lg",
  md: "size-12 text-sm rounded-xl",
  lg: "size-16 text-lg rounded-2xl",
  xl: "size-24 text-2xl rounded-3xl",
};

export function Avatar({
  address,
  username,
  size = "md",
  className,
  verified = false,
}: {
  address: string;
  username?: string;
  size?: keyof typeof avatarSizes;
  className?: string;
  verified?: boolean;
}) {
  const hash = hashString(address || username || "trustlayer");
  const hue = hash % 360;
  const hue2 = (hue + 42) % 360;
  const initials = (username || shortAddress(address, 3, 2) || "TL")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={cn("relative shrink-0", className)}>
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden border border-white/15 font-medium tracking-wide text-white/95",
          avatarSizes[size],
        )}
        style={{
          backgroundImage: `linear-gradient(140deg, hsl(${hue} 32% 24%) 0%, hsl(${hue2} 38% 15%) 100%)`,
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12)",
        }}
        aria-hidden="true"
      >
        <span
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 25% 20%, rgba(255,255,255,0.22), transparent 55%), radial-gradient(circle at 80% 85%, rgba(62,224,168,0.22), transparent 50%)",
          }}
        />
        <span className="relative">{initials}</span>
      </div>
      {verified ? (
        <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full border border-[#05080d] bg-mint text-[#04120d]">
          <Check className="size-2.5" strokeWidth={3.5} />
        </span>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Score ring                                                                */
/* -------------------------------------------------------------------------- */

export function ScoreRing({
  score,
  size = 148,
  stroke = 9,
  max = 120,
  showTier = true,
  caption = "reputation",
  accent = "#3ee0a8",
}: {
  score: number;
  size?: number;
  stroke?: number;
  max?: number;
  showTier?: boolean;
  caption?: string;
  accent?: string;
}) {
  const gradientId = useId().replace(/[:]/g, "");
  const pct = Math.min(100, Math.round((score / max) * 100));
  const radius = 50 - stroke / 2;
  const tier = tierFor(score);
  return (
    <div className="relative inline-flex flex-col items-center" style={{ width: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={accent} />
            <stop offset="60%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="ring-track"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${pct} 100`}
          style={{ transition: "stroke-dasharray 900ms cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="flex items-baseline gap-1">
          <span className="text-[34px] leading-none font-medium tracking-[-0.04em] text-white">
            {score}
          </span>
          <span className="text-[11px] text-slate-500">pts</span>
        </div>
        <span className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-slate-500">
          {caption}
        </span>
      </div>
      {showTier ? (
        <div
          className="mt-3 rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em]"
          style={{ color: tier.color, borderColor: `${tier.color}30`, backgroundColor: `${tier.color}12` }}
        >
          {tier.label}
        </div>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Stats & layout primitives                                                 */
/* -------------------------------------------------------------------------- */

export function Stat({
  label,
  value,
  hint,
  icon,
  accent = false,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-line/80 bg-[#0a121b]/80 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.13em] text-slate-500">
          {label}
        </span>
        {icon ? <span className={accent ? "text-mint" : "text-slate-500"}>{icon}</span> : null}
      </div>
      <div className="mt-2 text-[22px] leading-none font-medium tracking-tight text-white">
        {value}
      </div>
      {hint ? <div className="mt-2 text-[12px] leading-snug text-slate-500">{hint}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-[#080e16]/60 px-6 py-14 text-center",
        className,
      )}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-xl border border-line bg-[#0c141e] text-slate-400">
        {icon ?? <Inbox className="size-5" />}
      </div>
      <h3 className="text-[15px] font-medium text-white">{title}</h3>
      <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-slate-500">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-gradient-to-r from-[#111b26] via-[#182533] to-[#111b26]",
        className,
      )}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Forms                                                                     */
/* -------------------------------------------------------------------------- */

export function Field({
  label,
  hint,
  error,
  children,
  required,
  htmlFor,
}: {
  label: string;
  hint?: ReactNode;
  error?: string | null;
  children: ReactNode;
  required?: boolean;
  htmlFor?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={htmlFor} className="text-[13px] font-medium text-slate-200">
          {label}
          {required ? <span className="ml-1 text-mint">*</span> : null}
        </label>
        {hint ? <span className="text-[11px] text-slate-500">{hint}</span> : null}
      </div>
      {children}
      {error ? (
        <p className="flex items-center gap-1.5 text-[12px] text-rose">
          <AlertCircle className="size-3.5" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

const controlClass =
  "w-full rounded-xl border border-line bg-[#080e16] px-3.5 py-2.5 text-[14px] text-slate-100 placeholder:text-slate-600 transition-colors focus:border-mint/50 focus:bg-[#0a131c] focus:outline-none focus:ring-2 focus:ring-mint/10 disabled:opacity-50";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(controlClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(controlClass, "min-h-[110px] resize-y", className)} {...props} />;
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(controlClass, "appearance-none pr-9", className)} {...props}>
      {children}
    </select>
  );
}

/* -------------------------------------------------------------------------- */
/*  Notices                                                                   */
/* -------------------------------------------------------------------------- */

export function InlineNotice({
  tone = "info",
  title,
  children,
  action,
}: {
  tone?: "info" | "success" | "warning" | "error";
  title?: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  const config = {
    info: { icon: AlertCircle, cls: "border-cyan/25 bg-cyan/[0.06] text-cyan" },
    success: { icon: CheckCircle2, cls: "border-mint/25 bg-mint/[0.06] text-mint" },
    warning: { icon: AlertTriangle, cls: "border-amber/25 bg-amber/[0.06] text-amber" },
    error: { icon: AlertCircle, cls: "border-rose/25 bg-rose/[0.06] text-rose" },
  }[tone];
  const Icon = config.icon;
  return (
    <div className={cn("flex items-start gap-3 rounded-xl border px-4 py-3", config.cls)}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1 text-[12.5px] leading-relaxed">
        {title ? <div className="font-medium">{title}</div> : null}
        <div className={cn("text-slate-400", title && "mt-0.5")}>{children}</div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function TxFeedback({
  status,
  hash,
  error,
  successTitle = "Transaction confirmed",
  successDetail,
  onRetry,
}: {
  status: "idle" | "pending" | "success" | "error";
  hash?: string | null;
  error?: string | null;
  successTitle?: string;
  successDetail?: string;
  onRetry?: () => void;
}) {
  if (status === "idle") return null;
  if (status === "pending") {
    return (
      <InlineNotice tone="info" title="Waiting for wallet approval">
        <span className="flex items-center gap-2">
          <Loader2 className="size-3.5 animate-spin" />
          Confirm in Adena. Your signature stays inside the wallet.
        </span>
      </InlineNotice>
    );
  }
  if (status === "error") {
    return (
      <InlineNotice
        tone="error"
        title="Transaction not submitted"
        action={
          onRetry ? (
            <Button size="sm" variant="secondary" onClick={onRetry}>
              Retry
            </Button>
          ) : undefined
        }
      >
        {error ?? "The transaction failed. No state was changed."}
      </InlineNotice>
    );
  }
  return (
    <InlineNotice tone="success" title={successTitle}>
      <div className="space-y-1">
        <div>{successDetail ?? "The realm accepted your transaction."}</div>
        {hash ? (
          <a
            href={`https://onyx.testnets.gno.land/x/tx/${hash.replace(/^0x/, "")}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11.5px] text-mint underline decoration-mint/30 underline-offset-2 hover:decoration-mint"
          >
            {shortAddress(hash, 12, 10)} <ArrowUpRight className="size-3" />
          </a>
        ) : null}
      </div>
    </InlineNotice>
  );
}

/* -------------------------------------------------------------------------- */
/*  Utilities                                                                 */
/* -------------------------------------------------------------------------- */

export function CopyButton({
  value,
  label,
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-line bg-white/[0.02] px-2 py-1 text-[11px] text-slate-400 transition-colors hover:border-line hover:text-slate-200",
        className,
      )}
      aria-label={`Copy ${label ?? "value"}`}
    >
      {copied ? <Check className="size-3 text-mint" /> : <Copy className="size-3" />}
      {copied ? "Copied" : (label ?? "Copy")}
    </button>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  width = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  width?: "md" | "lg";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div
        className="absolute inset-0 bg-[#02050a]/80 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-line bg-[#0a111a] shadow-panel animate-fade-up sm:rounded-2xl",
          width === "lg" ? "sm:max-w-2xl" : "sm:max-w-md",
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <h3 className="text-[16px] font-medium text-white">{title}</h3>
            {description ? (
              <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-white/5 hover:text-white"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function DataModeBadge({ className }: { className?: string }) {
  const { mode, realm, network } = useApp();
  const isChain = mode === "chain";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.1em]",
        isChain
          ? "border-mint/25 bg-mint/10 text-mint"
          : "border-amber/25 bg-amber/[0.07] text-amber",
        className,
      )}
      title={
        isChain
          ? `Live realm read from ${realm.fetchedAt ?? "Onyx"}`
          : network.reachable
            ? "Preview dataset: the TrustLayer realm has not been deployed to Onyx yet."
            : "Preview dataset: the Onyx RPC is unreachable."
      }
    >
      <span className={cn("size-1.5 rounded-full", isChain ? "bg-mint pulse-dot text-mint" : "bg-amber")} />
      {isChain ? "On-chain data" : "Preview data"}
    </span>
  );
}

export function Toaster() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
      {toasts.map((toast) => {
        const tone = {
          success: "border-mint/30 text-mint",
          error: "border-rose/30 text-rose",
          info: "border-cyan/30 text-cyan",
          pending: "border-amber/30 text-amber",
        }[toast.kind];
        return (
          <div
            key={toast.id}
            className={cn(
              "glass flex items-start gap-3 rounded-xl border bg-[#0a111a]/95 px-4 py-3 shadow-panel animate-fade-up",
              tone,
            )}
          >
            <span className="mt-0.5">
              {toast.kind === "success" ? (
                <CheckCircle2 className="size-4" />
              ) : toast.kind === "error" ? (
                <AlertCircle className="size-4" />
              ) : (
                <AlertTriangle className="size-4" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] font-medium text-white">{toast.title}</div>
              {toast.detail ? (
                <div className="mt-0.5 break-words text-[11.5px] leading-relaxed text-slate-400">
                  {toast.detail}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 text-slate-500 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="size-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

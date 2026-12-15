import { cn } from "../utils/cn";

export function LogoMark({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="tl-mark" x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6ff3c4" />
          <stop offset="0.55" stopColor="#3ee0a8" />
          <stop offset="1" stopColor="#1d9c7c" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="31" height="31" rx="9" fill="#08110f" stroke="#1d3a31" />
      <path
        d="M16 6.2l7.4 4.05v6.1c0 4.75-3.2 8.05-7.4 9.65-4.2-1.6-7.4-4.9-7.4-9.65v-6.1L16 6.2z"
        stroke="url(#tl-mark)"
        strokeWidth="1.3"
        opacity="0.9"
      />
      <path
        d="M12.2 15.55l2.6 2.65 5.05-5.5"
        stroke="url(#tl-mark)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M16 6.2v19.8" stroke="#3ee0a8" strokeWidth="0.5" opacity="0.22" />
    </svg>
  );
}

export function Logo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark size={compact ? 28 : 32} />
      <span className="flex flex-col leading-none">
        <span className="text-[15.5px] font-medium tracking-[-0.02em] text-white">
          Trust<span className="text-slate-300">Layer</span>
        </span>
        <span className="mt-1 hidden font-mono text-[8.5px] uppercase tracking-[0.22em] text-slate-500 sm:block">
          Gno.land protocol
        </span>
      </span>
    </span>
  );
}

export function OnyxMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true" className={className}>
      <path d="M8 1.5l5.6 3.2v5.6L8 13.5l-5.6-3.2V4.7L8 1.5z" stroke="currentColor" strokeWidth="1.1" />
      <path d="M5.4 8h5.2M8 5.4v5.2" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
    </svg>
  );
}

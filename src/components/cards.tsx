import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  ExternalLink,
  FileCheck2,
  Fingerprint,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import type { Attestation, Issuer, Profile } from "../types";
import {
  CATEGORY_WEIGHTS,
  displayName,
  formatDate,
  relativeTime,
  reputationOf,
  shortAddress,
  tierFor,
} from "../lib/reputation";
import { cn } from "../utils/cn";
import { Avatar, Badge, CategoryPill, CopyButton, StatusPill, TierChip } from "./ui";

export function ProfileCard({
  profile,
  attestations,
  issuers,
  rank,
  className,
}: {
  profile: Profile;
  attestations: Attestation[];
  issuers: Issuer[];
  rank?: number;
  className?: string;
}) {
  const records = attestations.filter((a) => a.recipient === profile.address);
  const reputation = reputationOf(records);
  const tier = tierFor(reputation.total);
  const issuerNames = issuers
    .filter((issuer) => records.some((record) => record.issuer === issuer.address))
    .map((issuer) => issuer.name);

  return (
    <Link
      to={`/profile/${profile.address}`}
      className={cn(
        "group relative flex flex-col rounded-2xl border border-line bg-[#0a111a] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#263a4b] hover:shadow-[0_24px_60px_-40px_rgba(62,224,168,0.5)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar address={profile.address} username={profile.username} size="md" verified />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-[14px] font-medium text-white">
                {profile.username}
              </span>
              {rank ? (
                <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9.5px] text-slate-500">
                  #{rank}
                </span>
              ) : null}
            </div>
            <div className="mt-0.5 truncate font-mono text-[10.5px] text-slate-500">
              {shortAddress(profile.address, 8, 4)}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[24px] leading-none font-medium tracking-tight text-white">
            {reputation.total}
          </div>
          <div className="mt-1 text-[9.5px] uppercase tracking-[0.13em] text-slate-500">
            points
          </div>
        </div>
      </div>

      <p className="mt-3.5 line-clamp-2 text-[12px] leading-relaxed text-slate-400">
        {profile.bio}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {profile.skills.slice(0, 3).map((skill) => (
          <span
            key={skill}
            className="rounded-md border border-line/80 bg-white/[0.02] px-2 py-1 text-[10px] text-slate-400"
          >
            {skill}
          </span>
        ))}
        {profile.skills.length > 3 ? (
          <span className="rounded-md border border-line/80 px-2 py-1 text-[10px] text-slate-600">
            +{profile.skills.length - 3}
          </span>
        ) : null}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-line/60 pt-3.5 text-[10.5px] text-slate-500">
        <span className="inline-flex items-center gap-3">
          <span>{reputation.active} active</span>
          <span className="text-slate-700">·</span>
          <span>{issuerNames.length} issuer{issuerNames.length === 1 ? "" : "s"}</span>
        </span>
        <span
          className="inline-flex items-center gap-1 font-medium"
          style={{ color: tier.color }}
        >
          {tier.label}
          <ArrowUpRight className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export function AttestationCard({
  attestation,
  issuer,
  recipient,
  showRecipient = false,
  compact = false,
  className,
}: {
  attestation: Attestation;
  issuer?: Issuer;
  recipient?: Profile;
  showRecipient?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link
      to={`/attestations/${attestation.id}`}
      className={cn(
        "group block rounded-xl border border-line/80 bg-[#0a121b]/70 p-4 transition-all duration-200 hover:border-[#263a4b] hover:bg-[#0c1620]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <CategoryPill category={attestation.category} withPoints />
          <StatusPill status={attestation.status} />
        </div>
        <span className="shrink-0 font-mono text-[10px] text-slate-600">
          {relativeTime(attestation.createdAt)}
        </span>
      </div>

      <h3 className="mt-2.5 line-clamp-2 text-[13.5px] font-medium leading-snug text-slate-100 transition-colors group-hover:text-white">
        {attestation.title}
      </h3>
      {!compact ? (
        <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500">
          {attestation.description}
        </p>
      ) : null}

      {showRecipient && recipient ? (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-line/60 bg-white/[0.02] px-2.5 py-2">
          <Avatar address={recipient.address} username={recipient.username} size="xs" />
          <div className="min-w-0">
            <div className="truncate text-[11px] text-slate-300">@{recipient.username}</div>
            <div className="truncate font-mono text-[9.5px] text-slate-600">
              {shortAddress(recipient.address, 8, 4)}
            </div>
          </div>
          <span className="ml-auto font-mono text-[9.5px] text-slate-600">
            {attestation.id.slice(0, 12)}
          </span>
        </div>
      ) : null}

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/50 pt-2.5 text-[10.5px] text-slate-500">
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <ShieldCheck className="size-3 shrink-0 text-mint/70" />
          <span className="truncate">
            {issuer ? issuer.name : "Authorized issuer"}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-2">
          {attestation.evidence ? <ExternalLink className="size-3 text-slate-600" /> : null}
          <span>{formatDate(attestation.createdAt)}</span>
        </span>
      </div>
    </Link>
  );
}

export function IssuerCard({
  issuer,
  className,
}: {
  issuer: Issuer;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border border-line bg-[#0a121b] p-4 transition-colors hover:border-[#263a4b]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-mint/20 bg-mint/[0.07] text-mint">
            <BadgeCheck className="size-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[12.5px] font-medium text-white">{issuer.name}</div>
            <div className="truncate font-mono text-[10px] text-slate-500">
              {shortAddress(issuer.address, 8, 5)}
            </div>
          </div>
        </div>
        <Badge tone="mint" dot>
          Authorized
        </Badge>
      </div>
      <p className="mt-3 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500">
        {issuer.description}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line/60 pt-3">
        <div>
          <div className="text-[9.5px] uppercase tracking-[0.12em] text-slate-600">Issued</div>
          <div className="mt-0.5 font-mono text-[12px] text-slate-200">{issuer.issued}</div>
        </div>
        <div>
          <div className="text-[9.5px] uppercase tracking-[0.12em] text-slate-600">Revoked</div>
          <div className="mt-0.5 font-mono text-[12px] text-slate-200">{issuer.revoked}</div>
        </div>
      </div>
    </div>
  );
}

export function SearchField({
  initialValue = "",
  placeholder = "Search a wallet address, username or attestation ID",
  route = "/explorer",
  size = "md",
  autoFocus = false,
}: {
  initialValue?: string;
  placeholder?: string;
  route?: string;
  size?: "sm" | "md";
  autoFocus?: boolean;
}) {
  const [value, setValue] = useState(initialValue);
  const navigate = useNavigate();

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const query = value.trim();
    if (!query) return;
    navigate(`${route}?q=${encodeURIComponent(query)}`);
  };

  return (
    <form onSubmit={submit} className="relative w-full">
      <Search
        className={cn(
          "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500",
          size === "sm" ? "size-3.5" : "size-4",
        )}
      />
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={cn(
          "w-full rounded-xl border border-line bg-[#080e16] pl-10 pr-24 text-slate-100 placeholder:text-slate-600 transition-colors focus:border-mint/50 focus:outline-none focus:ring-2 focus:ring-mint/10",
          size === "sm" ? "h-10 text-[12.5px]" : "h-12 text-[13.5px]",
        )}
        aria-label="Search TrustLayer"
      />
      {value ? (
        <button
          type="button"
          onClick={() => setValue("")}
          className="absolute right-[74px] top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-white"
          aria-label="Clear search"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 flex h-8 -translate-y-1/2 items-center gap-1.5 rounded-lg bg-mint px-3 text-[11.5px] font-medium text-[#03130e] transition-colors hover:bg-[#5aebbb]"
      >
        Inspect
        <ArrowUpRight className="size-3" />
      </button>
    </form>
  );
}

export function VerificationChecklist({
  issuerAuthorized,
  recipientRecorded,
  active,
  source,
}: {
  issuerAuthorized: boolean;
  recipientRecorded: boolean;
  active: boolean;
  source: "chain" | "preview";
}) {
  const rows = [
    { label: "Recipient identity recorded", ok: recipientRecorded },
    { label: "Issuer in authorized registry", ok: issuerAuthorized },
    { label: "Record is active (not revoked)", ok: active },
    { label: source === "chain" ? "Read from deployed realm" : "Preview dataset (not on-chain)", ok: source === "chain" },
  ];
  return (
    <div className="space-y-2.5">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between gap-3 text-[12px]">
          <span className="flex items-center gap-2 text-slate-400">
            <span
              className={cn(
                "flex size-4 items-center justify-center rounded-full border",
                row.ok ? "border-mint/30 bg-mint/10 text-mint" : "border-white/10 bg-white/[0.03] text-slate-500",
              )}
            >
              {row.ok ? <ShieldCheck className="size-2.5" /> : <X className="size-2.5" />}
            </span>
            {row.label}
          </span>
          <span className={row.ok ? "text-mint" : "text-slate-500"}>
            {row.ok ? "Pass" : "Review"}
          </span>
        </div>
      ))}
    </div>
  );
}

export function AttestationSummary({
  attestation,
  issuer,
  recipient,
}: {
  attestation: Attestation;
  issuer?: Issuer;
  recipient?: Profile;
}) {
  const rows = [
    { label: "Attestation ID", value: attestation.id, mono: true },
    { label: "Recipient", value: attestation.recipient, mono: true },
    { label: "Issuer", value: issuer?.name ?? shortAddress(attestation.issuer, 12, 8), mono: false },
    { label: "Issuer address", value: attestation.issuer, mono: true },
    { label: "Created", value: formatDate(attestation.createdAt), mono: false },
    { label: "Category", value: `${attestation.category} · ${CATEGORY_WEIGHTS[attestation.category]} pts`, mono: false },
    { label: "Status", value: attestation.status === "active" ? "Active" : `Revoked ${formatDate(attestation.revokedAt)}`, mono: false },
  ];
  return (
    <div className="divide-y divide-line/60">
      {rows.map((row) => (
        <div key={row.label} className="flex items-start justify-between gap-4 py-2.5">
          <span className="shrink-0 text-[11.5px] text-slate-500">{row.label}</span>
          <span
            className={cn(
              "max-w-[62%] break-all text-right text-[11.5px] text-slate-200",
              row.mono && "font-mono text-[10.5px]",
            )}
          >
            {row.value}
          </span>
        </div>
      ))}
      {recipient ? (
        <div className="flex items-center justify-between gap-4 py-2.5">
          <span className="text-[11.5px] text-slate-500">Profile</span>
          <Link
            to={`/profile/${recipient.address}`}
            className="inline-flex items-center gap-1 text-[11.5px] text-mint hover:underline"
          >
            @{recipient.username}
            <ArrowUpRight className="size-3" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}

export function ProfileIdentity({
  profile,
  attestationCount,
  active,
  score,
  className,
}: {
  profile: Profile;
  attestationCount: number;
  active: number;
  score: number;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-center", className)}>
      <Avatar address={profile.address} username={profile.username} size="xl" verified />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[26px] leading-none font-medium tracking-[-0.03em] text-white">
            @{profile.username}
          </h1>
          <TierChip points={score} />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
            <Fingerprint className="size-3" />
            {shortAddress(profile.address, 10, 8)}
          </span>
          <CopyButton value={profile.address} label="Copy address" />
          {profile.location ? (
            <span className="text-[11px] text-slate-500">{profile.location}</span>
          ) : null}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3" /> Joined {formatDate(profile.joinedAt)}
          </span>
          <span>{active} active records</span>
          <span>{attestationCount - active} revoked</span>
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-line bg-white/[0.02] px-4 py-3">
        <div className="text-center">
          <div className="text-[22px] leading-none font-medium text-white">{score}</div>
          <div className="mt-1 text-[9.5px] uppercase tracking-[0.12em] text-slate-500">score</div>
        </div>
        <div className="h-9 w-px bg-line" />
        <div className="text-center">
          <div className="text-[22px] leading-none font-medium text-white">{active}</div>
          <div className="mt-1 text-[9.5px] uppercase tracking-[0.12em] text-slate-500">valid</div>
        </div>
        <div className="h-9 w-px bg-line" />
        <div className="text-center">
          <div className="text-[22px] leading-none font-medium text-white">
            {displayName(profile.username, profile.address).length > 8 ? "Pro" : "New"}
          </div>
          <div className="mt-1 text-[9.5px] uppercase tracking-[0.12em] text-slate-500">level</div>
        </div>
      </div>
    </div>
  );
}

export function EmptyAttestations({
  title = "No verified records yet",
  description = "Authorized issuers can add the first contribution record to this profile.",
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line px-6 py-12 text-center">
      <div className="mb-3 flex size-11 items-center justify-center rounded-xl border border-line bg-[#0c141e] text-slate-500">
        <FileCheck2 className="size-5" />
      </div>
      <h3 className="text-[13.5px] font-medium text-white">{title}</h3>
      <p className="mt-1.5 max-w-xs text-[11.5px] leading-relaxed text-slate-500">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function TrustStrip({ items }: { items: { label: string; value: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="bg-[#080f17] px-4 py-3.5">
          <div className="font-mono text-[15px] text-white">{item.value}</div>
          <div className="mt-1 text-[10px] uppercase tracking-[0.12em] text-slate-500">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}

export function IssuerAttribution({ issuer }: { issuer?: Issuer }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-line/70 bg-white/[0.02] px-3 py-2">
      <span className="flex size-6 items-center justify-center rounded-md bg-mint/10 text-mint">
        <Sparkles className="size-3" />
      </span>
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-[0.1em] text-slate-600">Issued by</div>
        <div className="truncate text-[11.5px] text-slate-300">
          {issuer?.name ?? "Authorized issuer"}
        </div>
      </div>
    </div>
  );
}

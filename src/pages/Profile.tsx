import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Fingerprint,
  History,
  Link2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AppShell, PageHeader } from "../components/layout";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CategoryPill,
  DataModeBadge,
  EmptyState,
  ScoreRing,
  StatusPill,
  TierChip,
} from "../components/ui";
import { CategoryDonut, Sparkline, WeightBars } from "../components/charts";
import { IssuerCard, SearchField, VerificationChecklist } from "../components/cards";
import {
  formatDate,
  monthlySeries,
  percentileFor,
  reputationOf,
  shortAddress,
  tierFor,
} from "../lib/reputation";
import { gnowebRealmUrl, REALM_PATH } from "../lib/gno";

export default function Profile() {
  const { address } = useParams();
  const { dataset, wallet } = useApp();
  const [filter, setFilter] = useState<"all" | "active" | "revoked">("all");

  const ownProfile = wallet.account
    ? dataset.profiles.find(
        (profile) => profile.address.toLowerCase() === wallet.account?.address.toLowerCase(),
      )
    : undefined;

  const profile = useMemo(() => {
    if (address) {
      return (
        dataset.profiles.find((p) => p.address.toLowerCase() === address.toLowerCase()) ??
        dataset.profiles.find(
          (p) => p.username.toLowerCase() === address.replace(/^@/, "").toLowerCase(),
        )
      );
    }
    return ownProfile ?? dataset.profiles[0];
  }, [address, dataset.profiles, ownProfile]);

  if (!profile) {
    return (
      <AppShell>
        <PageHeader title="Profile not found" description="No profile exists at that address." />
        <EmptyState
          title="We couldn't resolve that profile"
          description="Search by wallet address or username in the public explorer. The address may not have registered a profile yet."
          icon={<Fingerprint className="size-5" />}
          action={
            <Link to="/explorer">
              <Button size="sm">Open explorer</Button>
            </Link>
          }
        />
      </AppShell>
    );
  }

  const records = dataset.attestations.filter((a) => a.recipient === profile.address);
  const reputation = reputationOf(records);
  const tier = tierFor(reputation.total);
  const allScores = dataset.profiles.map((p) =>
    reputationOf(dataset.attestations.filter((a) => a.recipient === p.address)).total,
  );
  const percentile = percentileFor(reputation.total, allScores);
  const series = monthlySeries(records, 10);
  const sorted = [...records].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const filtered = sorted.filter((a) => filter === "all" || a.status === filter);
  const issuers = dataset.issuers.filter((issuer) =>
    records.some((record) => record.issuer === issuer.address),
  );
  const isOwn = wallet.account?.address.toLowerCase() === profile.address.toLowerCase();
  const isPreviewIdentity = !ownProfile && !address;

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/explorer"
          className="inline-flex items-center gap-1.5 text-[11.5px] text-slate-500 transition-colors hover:text-mint"
        >
          <ArrowLeft className="size-3.5" /> Public explorer
        </Link>
        <div className="flex items-center gap-2">
          <DataModeBadge />
          <Badge tone={profile.links?.length ? "mint" : "neutral"} dot>
            Public profile
          </Badge>
        </div>
      </div>

      {isPreviewIdentity ? (
        <div className="flex flex-col gap-2 rounded-xl border border-amber/20 bg-amber/[0.035] px-4 py-3 text-[11.5px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>
            <span className="font-medium text-amber">Preview identity.</span> Connect your wallet to
            view your own profile, or inspect this sample record.
          </span>
          <Link to="/connect" className="shrink-0 text-mint hover:underline">
            Connect wallet
          </Link>
        </div>
      ) : null}

      {/* Identity header */}
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 dot-bg opacity-30" />
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(62,224,168,0.10),transparent)] blur-2xl" />
        <div className="relative p-5 sm:p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-start">
              <Avatar address={profile.address} username={profile.username} size="xl" verified />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-[26px] leading-none font-medium tracking-[-0.035em] text-white">
                    @{profile.username}
                  </h1>
                  <TierChip points={reputation.total} />
                  {isOwn ? <Badge tone="mint">Your profile</Badge> : null}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-slate-500">
                    <Fingerprint className="size-3" />
                    {shortAddress(profile.address, 12, 8)}
                  </span>
                  {profile.location ? (
                    <span className="inline-flex items-center gap-1 text-[10.5px] text-slate-500">
                      <MapPin className="size-3" /> {profile.location}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1 text-[10.5px] text-slate-500">
                    <CalendarDays className="size-3" /> Joined {formatDate(profile.joinedAt)}
                  </span>
                </div>
                <p className="mt-3 max-w-2xl text-[12.5px] leading-relaxed text-slate-400">
                  {profile.bio}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {profile.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-line bg-white/[0.02] px-2 py-1 text-[10px] text-slate-400"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {profile.links?.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-mint"
                    >
                      <Link2 className="size-3" /> {link.label}
                      <ExternalLink className="size-2.5" />
                    </a>
                  ))}
                  <a
                    href={gnowebRealmUrl(REALM_PATH)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-mint/80 hover:text-mint"
                  >
                    <ShieldCheck className="size-3" /> Verify source realm
                    <ExternalLink className="size-2.5" />
                  </a>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-center gap-4 rounded-xl border border-line/80 bg-[#080f17] p-4 sm:flex-row lg:flex-col">
              <ScoreRing score={reputation.total} max={120} size={132} />
              <div className="w-full space-y-2 sm:w-40">
                {[
                  { label: "Percentile", value: `top ${100 - percentile}%` },
                  { label: "Valid records", value: reputation.active },
                  { label: "Revoked", value: reputation.revoked },
                  { label: "Issuers", value: reputation.issuers },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-slate-500">{row.label}</span>
                    <span className="font-mono text-slate-300">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Search within public data */}
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-[#080f17] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-[11.5px] text-slate-400">
          <Sparkles className="size-3.5 text-mint" />
          Inspect another profile or verify a specific attestation ID.
        </div>
        <div className="w-full sm:max-w-md">
          <SearchField size="sm" placeholder="Address, @username or attestation ID" />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-[13px] font-medium text-white">
                  <History className="size-4 text-slate-500" />
                  Verified contribution history
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {reputation.active} active · {reputation.revoked} revoked · newest first
                </div>
              </div>
              <div className="flex rounded-lg border border-line bg-[#080f17] p-0.5">
                {(["all", "active", "revoked"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFilter(value)}
                    className={`rounded-md px-2.5 py-1.5 text-[10.5px] capitalize transition-colors ${
                      filter === value
                        ? "bg-white/[0.07] text-white"
                        : "text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            {filtered.length ? (
              <div className="p-5">
                <div className="relative space-y-3 before:absolute before:bottom-2 before:left-[11px] before:top-2 before:w-px before:bg-line">
                  {filtered.map((attestation) => {
                    const issuer = dataset.issuers.find((i) => i.address === attestation.issuer);
                    return (
                      <div key={attestation.id} className="relative pl-7">
                        <span
                          className="absolute left-0 top-4 flex size-[23px] items-center justify-center rounded-full border bg-[#0a121b]"
                          style={{
                            borderColor:
                              attestation.status === "revoked"
                                ? "rgba(251,113,133,0.35)"
                                : "rgba(62,224,168,0.3)",
                          }}
                        >
                          <span
                            className="size-1.5 rounded-full"
                            style={{
                              backgroundColor:
                                attestation.status === "revoked" ? "#fb7185" : "#3ee0a8",
                            }}
                          />
                        </span>
                        <Link
                          to={`/attestations/${attestation.id}`}
                          className="group block rounded-xl border border-line/80 bg-[#0a121b]/60 p-4 transition-colors hover:border-[#263a4b] hover:bg-[#0c1620]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <CategoryPill category={attestation.category} withPoints />
                              <StatusPill status={attestation.status} />
                            </div>
                            <span className="font-mono text-[10px] text-slate-600">
                              {formatDate(attestation.createdAt)}
                            </span>
                          </div>
                          <h3 className="mt-2.5 text-[13.5px] font-medium leading-snug text-slate-100 group-hover:text-white">
                            {attestation.title}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-slate-500">
                            {attestation.description}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/50 pt-2.5 text-[10.5px] text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                              <BadgeCheck className="size-3 text-mint/70" />
                              {issuer?.name ?? "Authorized issuer"}
                            </span>
                            <span className="inline-flex items-center gap-3">
                              <span className="font-mono text-[9.5px] text-slate-600">
                                {attestation.id}
                              </span>
                              <span className="inline-flex items-center gap-1 text-mint/80">
                                Inspect <ArrowUpRight className="size-3" />
                              </span>
                            </span>
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-5">
                <EmptyState
                  title={
                    filter === "revoked"
                      ? "No revoked records"
                      : "No verified contributions yet"
                  }
                  description={
                    filter === "revoked"
                      ? "Every record on this profile is currently active and contributing to reputation."
                      : "This profile exists on-chain but has no attestations. An authorized issuer can add the first contribution record."
                  }
                  icon={<History className="size-5" />}
                  action={
                    <Link to="/issue">
                      <Button size="sm" variant="secondary">
                        Issue an attestation
                      </Button>
                    </Link>
                  }
                />
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium text-white">Reputation by category</div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Weighted points from valid attestations only
                </div>
              </div>
              <Badge tone="violet">{tier.label}</Badge>
            </div>
            <div className="mt-5">
              <WeightBars
                breakdown={reputation.breakdown}
                counts={reputation.count}
                total={reputation.total}
              />
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-[13px] font-medium text-white">Reputation composition</div>
              <span className="font-mono text-[10.5px] text-slate-500">8 mo</span>
            </div>
            <div className="mt-4">
              <CategoryDonut breakdown={reputation.breakdown} total={reputation.total} size={156} />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3">
              <span className="text-[10.5px] text-slate-500">Trajectory</span>
              <Sparkline values={series.map((point) => point.cumulative)} width={120} height={30} />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-mint" />
              <div className="text-[13px] font-medium text-white">Independent verification</div>
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-slate-500">
              Anyone can verify this profile without an account. The record set, issuer registry and
              revocation state are readable on-chain.
            </p>
            <div className="mt-4">
              <VerificationChecklist
                issuerAuthorized={issuers.length > 0}
                recipientRecorded={Boolean(profile.address)}
                active={reputation.active > 0}
                source={dataset.source}
              />
            </div>
            <div className="mt-4 rounded-lg border border-line/70 bg-[#080f17] p-3">
              <div className="text-[9.5px] uppercase tracking-[0.13em] text-slate-600">
                Canonical address
              </div>
              <div className="mt-1 break-all font-mono text-[10px] leading-relaxed text-slate-400">
                {profile.address}
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <Link to="/verify" className="flex-1">
                <Button size="sm" variant="secondary" full icon={<ShieldCheck className="size-3.5" />}>
                  Verify a record
                </Button>
              </Link>
              {isOwn ? (
                <Link to="/profile/edit">
                  <Button size="sm" variant="outline" icon={<Wallet className="size-3.5" />}>
                    Edit
                  </Button>
                </Link>
              ) : null}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13px] font-medium text-white">
                <BadgeCheck className="size-4 text-slate-500" /> Issuers on this profile
              </div>
              <span className="font-mono text-[10.5px] text-slate-500">{issuers.length}</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {issuers.length ? (
                issuers.map((issuer) => <IssuerCard key={issuer.address} issuer={issuer} />)
              ) : (
                <div className="rounded-lg border border-dashed border-line px-3 py-6 text-center text-[11px] text-slate-500">
                  No issuer has attested to this profile yet.
                </div>
              )}
            </div>
            <Link
              to="/issuer"
              className="mt-3 inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-mint"
            >
              View issuer network <ArrowUpRight className="size-3" />
            </Link>
          </Card>

          <div className="flex items-center gap-2 rounded-xl border border-line/60 bg-white/[0.015] px-4 py-3 text-[11px] text-slate-500">
            <CheckCircle2 className="size-3.5 text-mint" />
            Profile data and scores are read-only. Only the profile owner can update metadata.
          </div>
        </div>
      </div>
    </AppShell>
  );
}

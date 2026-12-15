import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookUser,
  CirclePlus,
  Compass,
  FileCheck2,
  Fingerprint,
  PencilLine,
  RefreshCw,
  ScanSearch,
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
  DataModeBadge,
  EmptyState,
  InlineNotice,
  ScoreRing,
  SectionLabel,
  TierChip,
} from "../components/ui";
import { CategoryDonut, ScoreTrendChart, Sparkline } from "../components/charts";
import { AttestationCard, IssuerCard } from "../components/cards";
import {
  formatDate,
  monthlySeries,
  percentileFor,
  reputationOf,
  shortAddress,
  tierFor,
} from "../lib/reputation";

export default function Dashboard() {
  const { wallet, dataset, refresh, pushToast } = useApp();
  const ownProfile = wallet.account
    ? dataset.profiles.find(
        (profile) => profile.address.toLowerCase() === wallet.account?.address.toLowerCase(),
      )
    : undefined;
  const isPreviewIdentity = !ownProfile;
  const profile =
    ownProfile ??
    dataset.profiles[0] ?? {
      address: "",
      username: "awaiting-profile",
      bio: "No profile is registered on this realm yet.",
      skills: [],
      joinedAt: new Date().toISOString(),
    };
  const records = profile.address
    ? dataset.attestations.filter((att) => att.recipient === profile.address)
    : [];
  const reputation = reputationOf(records);
  const tier = tierFor(reputation.total);
  const allScores = dataset.profiles.map((p) =>
    reputationOf(dataset.attestations.filter((a) => a.recipient === p.address)).total,
  );
  const percentile = percentileFor(reputation.total, allScores);
  const series = monthlySeries(records, 8);
  const recent = [...records]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);
  const issuers = dataset.issuers
    .filter((issuer) => records.some((record) => record.issuer === issuer.address))
    .slice(0, 2);
  const connected = wallet.status === "connected" && wallet.account !== null;
  const sparkValues = series.map((point) => point.cumulative);

  return (
    <AppShell>
      <PageHeader
        eyebrow={connected ? "Workspace" : "Read-only workspace"}
        title={ownProfile ? `Welcome back, @${ownProfile.username}` : "Your reputation workspace"}
        description="A verifiable record of what you have shipped. Scores update from valid on-chain attestations — never from the interface."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              icon={<RefreshCw className="size-3.5" />}
              onClick={() => {
                void refresh();
                pushToast({ kind: "info", title: "Refreshing realm state" });
              }}
            >
              Refresh
            </Button>
            {connected ? (
              <Link to="/issue">
                <Button size="sm" icon={<CirclePlus className="size-3.5" />}>
                  Issue attestation
                </Button>
              </Link>
            ) : (
              <Link to="/connect">
                <Button size="sm" icon={<Wallet className="size-3.5" />}>
                  Connect wallet
                </Button>
              </Link>
            )}
          </>
        }
      />

      {isPreviewIdentity ? (
        <InlineNotice
          tone="warning"
          title={connected ? "No profile registered for this wallet" : "You are viewing a preview identity"}
          action={
            connected ? (
              <Link to="/profile/edit">
                <Button size="sm" variant="secondary">
                  Register profile
                </Button>
              </Link>
            ) : (
              <Link to="/connect">
                <Button size="sm" variant="secondary">
                  Connect
                </Button>
              </Link>
            )
          }
        >
          {connected
            ? "The connected wallet has no on-chain profile yet. Register one to make this dashboard yours."
            : "This dashboard is populated with the clearly-labelled preview dataset. Connect a wallet to read your own profile and sign transactions."}
        </InlineNotice>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-5">
          {/* Identity */}
          <Card className="relative overflow-hidden p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(closest-side,rgba(62,224,168,0.10),transparent)] blur-xl" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <Avatar
                  address={profile.address}
                  username={profile.username}
                  size="xl"
                  verified
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[20px] font-medium tracking-tight text-white">
                      @{profile.username}
                    </h2>
                    <TierChip points={reputation.total} />
                    {isPreviewIdentity ? <Badge tone="amber">Preview identity</Badge> : null}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5 font-mono">
                      <Fingerprint className="size-3" />
                      {shortAddress(profile.address, 10, 8)}
                    </span>
                    <span>{profile.location ?? "Gno.land"}</span>
                    <span>Joined {formatDate(profile.joinedAt)}</span>
                  </div>
                  <p className="mt-3 max-w-xl text-[12.5px] leading-relaxed text-slate-400">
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
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Link to="/profile/edit">
                  <Button variant="secondary" size="sm" icon={<PencilLine className="size-3.5" />}>
                    Edit profile
                  </Button>
                </Link>
                <Link to={`/profile/${profile.address}`}>
                  <Button variant="outline" size="sm" iconRight={<ArrowUpRight className="size-3.5" />}>
                    Public view
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative mt-5 grid grid-cols-2 gap-3 border-t border-line/70 pt-4 sm:grid-cols-4">
              {[
                { label: "Reputation", value: `${reputation.total} pts` },
                { label: "Valid records", value: reputation.active },
                { label: "Issuers", value: reputation.issuers },
                { label: "Percentile", value: `top ${100 - percentile}%` },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-[9.5px] uppercase tracking-[0.13em] text-slate-500">
                    {stat.label}
                  </div>
                  <div className="mt-1 font-mono text-[14px] text-white">{stat.value}</div>
                </div>
              ))}
            </div>
          </Card>

          {/* Trend */}
          <Card className="p-5 sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <SectionLabel>Reputation trajectory</SectionLabel>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-[28px] leading-none font-medium tracking-tight text-white">
                    {reputation.total}
                  </span>
                  <span className="text-[11px] text-slate-500">points earned</span>
                  <span className="ml-1 inline-flex items-center gap-1 rounded-full border border-mint/25 bg-mint/10 px-2 py-0.5 text-[10px] text-mint">
                    <Sparkles className="size-2.5" /> {tier.label}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[10.5px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-mint" /> cumulative points
                </span>
                <span className="text-slate-700">·</span>
                <span>last 8 months</span>
              </div>
            </div>
            <div className="mt-4">
              <ScoreTrendChart data={series} height={210} />
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-line/60 pt-3 text-[10.5px] text-slate-500">
              <span>Revoked records are excluded from every point on this chart.</span>
              <Link to="/docs#reputation" className="inline-flex items-center gap-1 hover:text-mint">
                Weights <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </Card>

          {/* Category + recent */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <SectionLabel>Score composition</SectionLabel>
                <span className="font-mono text-[10.5px] text-slate-500">
                  {reputation.active} valid
                </span>
              </div>
              <div className="mt-5">
                <CategoryDonut
                  breakdown={reputation.breakdown}
                  total={reputation.total}
                  size={150}
                  centerLabel="points"
                />
              </div>
            </Card>

            <Card className="flex flex-col p-5">
              <div className="flex items-center justify-between">
                <SectionLabel>Recent attestations</SectionLabel>
                <Link
                  to="/attestations"
                  className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-mint"
                >
                  All records <ArrowRight className="size-3" />
                </Link>
              </div>
              <div className="mt-4 flex-1 space-y-2.5">
                {recent.length ? (
                  recent.map((attestation) => (
                    <AttestationCard
                      key={attestation.id}
                      attestation={attestation}
                      issuer={dataset.issuers.find((i) => i.address === attestation.issuer)}
                      compact
                    />
                  ))
                ) : (
                  <EmptyState
                    title="No contributions yet"
                    description="Authorized issuers can add the first verified record to this profile."
                    icon={<FileCheck2 className="size-5" />}
                    className="py-8"
                    action={
                      <Link to="/issue">
                        <Button size="sm" variant="secondary">
                          Issue an attestation
                        </Button>
                      </Link>
                    }
                  />
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <SectionLabel>Reputation score</SectionLabel>
              <DataModeBadge />
            </div>
            <div className="mt-4 flex justify-center">
              <ScoreRing score={reputation.total} max={120} size={156} />
            </div>
            <div className="mt-5 space-y-2.5 border-t border-line/70 pt-4">
              {[
                { label: "Active records", value: reputation.active },
                { label: "Revoked (excluded)", value: reputation.revoked },
                { label: "Last verified", value: formatDate(reputation.lastActivity) },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between text-[11.5px]">
                  <span className="text-slate-500">{row.label}</span>
                  <span className="font-mono text-slate-300">{row.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-line/60 bg-white/[0.015] px-3 py-2 text-[10.5px] text-slate-500">
              <ShieldCheck className="size-3.5 shrink-0 text-mint/80" />
              Derived from {reputation.active} valid realm records.
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <SectionLabel>Quick actions</SectionLabel>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {[
                { label: "Issue", icon: CirclePlus, to: "/issue" },
                { label: "Edit profile", icon: BookUser, to: "/profile/edit" },
                { label: "Verify", icon: ScanSearch, to: "/verify" },
                { label: "Issuer console", icon: BadgeCheck, to: "/issuer" },
              ].map((action) => (
                <Link
                  key={action.label}
                  to={action.to}
                  className="group flex flex-col gap-2 rounded-lg border border-line/70 bg-white/[0.015] p-3 transition-colors hover:border-mint/25 hover:bg-mint/[0.04]"
                >
                  <action.icon className="size-4 text-slate-500 group-hover:text-mint" />
                  <span className="text-[11.5px] text-slate-300">{action.label}</span>
                </Link>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-line/60 px-3 py-2">
              <span className="text-[10.5px] text-slate-500">Reputation trend</span>
              <Sparkline values={sparkValues} width={80} height={22} />
            </div>
          </Card>

          {issuers.length ? (
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <SectionLabel>Issuers on this profile</SectionLabel>
                <Link to="/issuer" className="text-[10.5px] text-slate-500 hover:text-mint">
                  Directory
                </Link>
              </div>
              <div className="mt-3 space-y-2.5">
                {issuers.map((issuer) => (
                  <IssuerCard key={issuer.address} issuer={issuer} />
                ))}
              </div>
            </Card>
          ) : (
            <Card className="p-5">
              <SectionLabel>Getting started</SectionLabel>
              <div className="mt-3 space-y-3">
                {[
                  "Connect a Gno wallet",
                  "Register a public profile",
                  "Receive a verified attestation",
                  "Share your verification link",
                ].map((step, index) => (
                  <div key={step} className="flex items-center gap-2.5 text-[11.5px] text-slate-400">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-line bg-white/[0.02] font-mono text-[9.5px] text-slate-500">
                      {index + 1}
                    </span>
                    {step}
                  </div>
                ))}
              </div>
              <Link to="/docs#how-it-works" className="mt-4 inline-flex items-center gap-1 text-[11px] text-mint">
                Read the flow <Compass className="size-3" />
              </Link>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}

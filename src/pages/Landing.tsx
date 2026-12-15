import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Blocks,
  CheckCircle2,
  Database,
  FileCheck2,
  Fingerprint,
  Globe2,
  Layers3,
  Link2,
  LockKeyhole,
  PlayCircle,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { PublicLayout } from "../components/layout";
import { Avatar, Badge, Button, Card, CategoryPill, DataModeBadge, SectionHeading, TierChip } from "../components/ui";
import { ScoreSimulator, Sparkline, WeightBars } from "../components/charts";
import { IssuerCard, ProfileCard, SearchField } from "../components/cards";
import { leaderboard } from "../data/preview";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  CATEGORY_WEIGHTS,
  monthlySeries,
  reputationOf,
  shortAddress,
} from "../lib/reputation";
import { REALM_PATH } from "../lib/gno";

const valueProps = [
  {
    icon: Link2,
    title: "Portable by default",
    body: "Your profile is keyed to your wallet, not an employer. Take your verified record across apps, gigs and ecosystems.",
  },
  {
    icon: ShieldCheck,
    title: "Independently verifiable",
    body: "Anyone can resolve an attestation, inspect the issuer, and confirm the record still counts — without asking you.",
  },
  {
    icon: LockKeyhole,
    title: "Permissioned at the core",
    body: "Only registry-authorized issuers can write. Revocation is restricted to the issuer or protocol admin, in the realm.",
  },
];

const steps = [
  {
    number: "01",
    icon: Wallet,
    title: "Connect a Gno wallet",
    body: "Adena or any GnoConnect wallet. Your address becomes the identity anchor — no email, no password, no custody.",
  },
  {
    number: "02",
    icon: FileCheck2,
    title: "Receive verified contributions",
    body: "An authorized issuer signs an attestation with the category, evidence and recipient. It lands on-chain, permanently.",
  },
  {
    number: "03",
    icon: ScanSearch,
    title: "Verify reputation anywhere",
    body: "Scores are derived from valid records using public weights. Revoke a record and the score recalculates immediately.",
  },
];

export default function Landing() {
  const { dataset, network } = useApp();
  const ranked = leaderboard(dataset.profiles, dataset.attestations);
  const featured = ranked[0];
  const featuredProfile =
    featured?.profile ??
    dataset.profiles[0] ?? {
      address: "",
      username: "awaiting-profile",
      bio: "No profile is registered on this realm yet. Register a wallet profile to begin.",
      skills: [],
      joinedAt: new Date().toISOString(),
    };
  const featuredRep = featured?.reputation ?? reputationOf([]);
  const topRecords = dataset.attestations
    .filter((a) => a.recipient === featuredProfile.address && a.status === "active")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const featuredAttestation = topRecords[0];
  const series = monthlySeries(topRecords, 8);
  const topThree = ranked.slice(0, 3);

  return (
    <PublicLayout>
      {/* Hero ------------------------------------------------------------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-[0.55]" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(62,224,168,0.13),transparent)] blur-2xl" />
        <div className="pointer-events-none absolute right-0 top-24 h-[360px] w-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(167,139,250,0.10),transparent)] blur-2xl" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-ink" />

        <div className="relative mx-auto max-w-[1240px] px-5 pb-16 pt-28 sm:px-8 sm:pt-32 lg:pb-20 lg:pt-36">
          <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
            <div className="animate-fade-up">
              <div className="inline-flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-mint/25 bg-mint/[0.07] px-3 py-1.5 text-[11px] font-medium text-mint">
                  <span className="size-1.5 rounded-full bg-mint pulse-dot text-mint" />
                  Decentralized reputation protocol
                </span>
                <DataModeBadge />
              </div>

              <h1 className="mt-6 text-[40px] leading-[1.03] font-medium tracking-[-0.045em] text-white sm:text-[54px] lg:text-[60px]">
                Proof of contribution.
                <br />
                Reputation you can
                <br className="hidden sm:block" />{" "}
                <span className="font-display text-[1.1em] italic text-gradient-mint">verify.</span>
              </h1>

              <p className="mt-6 max-w-[520px] text-[15px] leading-relaxed text-slate-400 sm:text-[16px]">
                TrustLayer turns verified work into portable, on-chain credentials. Issuers
                attest to what you actually shipped. The protocol scores it transparently.
                Anyone can check it — no account required.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/connect">
                  <Button size="lg" icon={<Wallet className="size-4" />} iconRight={<ArrowRight className="size-4" />}>
                    Connect wallet
                  </Button>
                </Link>
                <Link to="/explorer">
                  <Button size="lg" variant="secondary" icon={<CompassIcon />}>
                    Explore reputations
                  </Button>
                </Link>
              </div>

              <div className="mt-4 flex items-center gap-2 text-[11.5px] text-slate-500">
                <PlayCircle className="size-3.5 text-mint/80" />
                <span>No wallet yet?</span>
                <Link
                  to="/demo"
                  className="font-medium text-slate-300 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-mint hover:decoration-mint/40"
                >
                  Open the guided live demo
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[11.5px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Blocks className="size-3.5 text-slate-600" /> Native Gno realm
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 className="size-3.5 text-slate-600" /> Onyx testnet
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-slate-600" /> Non-custodial
                </span>
              </div>
            </div>

            {/* Credential visual */}
            <div className="relative mx-auto w-full max-w-[470px] lg:max-w-none">
              <div className="absolute -inset-6 rounded-[32px] bg-[radial-gradient(closest-side,rgba(62,224,168,0.08),transparent)] blur-xl" />
              <div className="relative rounded-2xl border border-[#1d2b38] bg-[linear-gradient(160deg,rgba(16,26,37,0.96),rgba(7,12,19,0.98))] p-5 shadow-panel animate-fade-up sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-lg border border-mint/20 bg-mint/[0.07] text-mint">
                      <ShieldCheck className="size-3.5" />
                    </span>
                    <div>
                      <div className="text-[11px] font-medium text-slate-200">Reputation credential</div>
                      <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-slate-500">
                        TL · ONYX
                      </div>
                    </div>
                  </div>
                  <Badge tone={dataset.source === "chain" ? "mint" : "amber"} dot>
                    {dataset.source === "chain" ? "Verified" : "Preview record"}
                  </Badge>
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <Avatar
                    address={featuredProfile.address}
                    username={featuredProfile.username}
                    size="lg"
                    verified
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-medium text-white">
                      @{featuredProfile.username}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
                      {shortAddress(featuredProfile.address, 10, 8)}
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <TierChip points={featuredRep.total} />
                      <span className="text-[10px] text-slate-500">
                        {featuredRep.active} valid records
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-[auto_1fr] items-center gap-5 rounded-xl border border-line/70 bg-[#070d14]/80 p-4">
                  <div className="relative">
                    <svg width="112" height="112" viewBox="0 0 100 100" className="-rotate-90">
                      <circle cx="50" cy="50" r="44" fill="none" strokeWidth="7" className="ring-track" />
                      <circle
                        cx="50"
                        cy="50"
                        r="44"
                        fill="none"
                        stroke="#3ee0a8"
                        strokeWidth="7"
                        strokeLinecap="round"
                        pathLength={100}
                        strokeDasharray={`${Math.min(100, Math.round((featuredRep.total / 120) * 100))} 100`}
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="36"
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="1.5"
                        strokeOpacity="0.35"
                        strokeDasharray="1 4"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[30px] leading-none font-medium tracking-tight text-white">
                        {featuredRep.total}
                      </span>
                      <span className="mt-1 text-[8.5px] uppercase tracking-[0.16em] text-slate-500">
                        points
                      </span>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center justify-between text-[10.5px] text-slate-500">
                      <span>Reputation trajectory</span>
                      <span className="inline-flex items-center gap-1 text-mint">
                        <Sparkles className="size-3" /> +{featuredRep.total} pts
                      </span>
                    </div>
                    <Sparkline values={series.map((point) => point.cumulative)} width={150} height={38} />
                    <div className="mt-2 space-y-1.5">
                      {CATEGORY_ORDER.slice(0, 3).map((id) => (
                        <div key={id} className="flex items-center justify-between text-[10px]">
                          <span className="text-slate-500">{CATEGORIES[id].short}</span>
                          <span className="font-mono text-slate-400">{featuredRep.breakdown[id]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-line/60 bg-white/[0.015] px-3 py-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
                    <Fingerprint className="size-3 text-mint/70" />
                    <span className="font-mono">{featuredProfile.address.slice(0, 16)}…</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                    <CheckCircle2 className="size-3 text-mint" />
                    {dataset.source === "chain" ? "on-chain" : "preview"}
                  </span>
                </div>
              </div>

              {featuredAttestation ? (
                <div className="absolute -right-4 -top-7 hidden w-[236px] rotate-[2.5deg] rounded-xl border border-line bg-[#0c1621]/95 p-3.5 shadow-panel backdrop-blur-md animate-float md:block lg:-right-8">
                  <div className="flex items-center justify-between">
                    <CategoryPill category={featuredAttestation.category} withPoints />
                    <CheckCircle2 className="size-3.5 text-mint" />
                  </div>
                  <div className="mt-2 line-clamp-2 text-[11.5px] leading-snug font-medium text-slate-100">
                    {featuredAttestation.title}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[9.5px] text-slate-500">
                    <span>Authorized issuer</span>
                    <span className="font-mono">{featuredAttestation.id.slice(0, 10)}</span>
                  </div>
                </div>
              ) : null}

              <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-xl border border-mint/25 bg-[#08120f] px-3.5 py-2.5 shadow-panel sm:flex">
                <span className="flex size-7 items-center justify-center rounded-full bg-mint/15 text-mint">
                  <BadgeCheck className="size-4" />
                </span>
                <div>
                  <div className="text-[11px] font-medium text-white">
                    {dataset.source === "chain" ? "Contribution verified" : "Preview contribution"}
                  </div>
                  <div className="font-mono text-[9px] text-slate-500">
                    {featuredAttestation?.id.slice(0, 14) ?? "att_preview"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Protocol strip */}
          <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4">
            {[
              { label: "Verified profiles", value: dataset.stats.profiles },
              { label: "Active attestations", value: dataset.stats.active },
              { label: "Authorized issuers", value: dataset.stats.issuers },
              { label: "Reputation points", value: dataset.stats.points },
            ].map((stat) => (
              <div key={stat.label} className="bg-[#070d14] px-4 py-4 sm:px-5">
                <div className="font-mono text-[18px] leading-none text-white">
                  {stat.value.toLocaleString()}
                </div>
                <div className="mt-2 text-[10px] uppercase tracking-[0.13em] text-slate-500">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-600">
            <span>
              {network.reachable
                ? `Onyx RPC online${network.height ? ` · block #${Number(network.height).toLocaleString()}` : ""} · preview dataset shown until the realm is deployed`
                : "Onyx RPC unreachable · preview dataset shown for inspection only"}
            </span>
            <span className="font-mono">{REALM_PATH}</span>
          </div>
        </div>
      </section>

      {/* Value props ------------------------------------------------------ */}
      <section className="relative border-t border-line/70 bg-[#060b11]">
        <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.4fr] lg:gap-14">
            <div>
              <SectionHeading
                eyebrow="The trust gap"
                title={
                  <>
                    Work is verifiable.
                    <br />
                    Reputation usually isn&apos;t.
                  </>
                }
                description="Résumés are self-reported. Badges are easy to fake. TrustLayer anchors contribution claims to signed, revocable records that live on a public chain."
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {valueProps.map((prop) => (
                <div
                  key={prop.title}
                  className="group rounded-xl border border-line bg-[#0a121b] p-5 transition-colors hover:border-[#25394a]"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg border border-line bg-white/[0.02] text-mint transition-colors group-hover:border-mint/25 group-hover:bg-mint/[0.06]">
                    <prop.icon className="size-4" />
                  </span>
                  <h3 className="mt-4 text-[13.5px] font-medium text-white">{prop.title}</h3>
                  <p className="mt-2 text-[11.5px] leading-relaxed text-slate-500">{prop.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works ----------------------------------------------------- */}
      <section id="how-it-works" className="border-t border-line/70">
        <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 lg:py-20">
          <SectionHeading
            eyebrow="How it works"
            title="From signed work to portable proof"
            description="Three primitives. One permissioned write path. Every score is reproducible from public records."
            align="center"
          />
          <div className="relative mt-12 grid gap-4 md:grid-cols-3">
            <div className="pointer-events-none absolute left-[16%] right-[16%] top-[52px] hidden border-t border-dashed border-line md:block" />
            {steps.map((step) => (
              <div
                key={step.number}
                className="relative rounded-2xl border border-line bg-[#080f17] p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl border border-mint/20 bg-mint/[0.06] text-mint">
                    <step.icon className="size-5" />
                  </span>
                  <span className="font-mono text-[11px] text-slate-600">{step.number}</span>
                </div>
                <h3 className="mt-5 text-[15px] font-medium text-white">{step.title}</h3>
                <p className="mt-2 text-[12px] leading-relaxed text-slate-500">{step.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex justify-center">
            <Link
              to="/docs#how-it-works"
              className="inline-flex items-center gap-1.5 text-[12px] text-slate-400 transition-colors hover:text-mint"
            >
              Read the protocol documentation <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Reputation engine ------------------------------------------------ */}
      <section id="reputation" className="relative overflow-hidden border-t border-line/70 bg-[#060b11]">
        <div className="pointer-events-none absolute right-0 top-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(167,139,250,0.07),transparent)] blur-2xl" />
        <div className="relative mx-auto max-w-[1240px] px-5 py-16 sm:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
            <div>
              <SectionHeading
                eyebrow="Reputation engine"
                title={
                  <>
                    Scores you can
                    <br />
                    <span className="font-display italic text-gradient-mint">recompute.</span>
                  </>
                }
                description="No hidden model. Every category has a fixed, documented weight, and revoked records contribute nothing. The frontend never writes a score."
              />
              <div className="mt-7 space-y-2">
                {CATEGORY_ORDER.map((id) => {
                  const meta = CATEGORIES[id];
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between gap-4 rounded-lg border border-line/70 bg-white/[0.015] px-3.5 py-2.5"
                    >
                      <span className="flex items-center gap-2.5 text-[12px] text-slate-300">
                        <span className="size-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                        {meta.label}
                      </span>
                      <span className="font-mono text-[11.5px]" style={{ color: meta.color }}>
                        +{meta.points} pts
                      </span>
                    </div>
                  );
                })}
              </div>
              <Link
                to="/docs#reputation"
                className="mt-5 inline-flex items-center gap-1.5 text-[12px] text-slate-400 transition-colors hover:text-mint"
              >
                Weight rules and edge cases <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            <Card className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-[13px] font-medium text-white">Score simulator</div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Adjust records to see how weights compose
                  </div>
                </div>
                <Badge tone="violet">Client-side</Badge>
              </div>
              <div className="mt-5">
                <ScoreSimulator />
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Issuers ---------------------------------------------------------- */}
      <section className="border-t border-line/70">
        <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 lg:py-20">
          <SectionHeading
            eyebrow="Issuer network"
            title="Authorized voices, public accountability"
            description="Issuers are added by the protocol administrator. Each issuance and revocation is tied to a wallet address and visible to anyone."
            action={
              <Link to="/issuer">
                <Button variant="secondary" icon={<BadgeCheck className="size-4" />}>
                  Issuer console
                </Button>
              </Link>
            }
          />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {dataset.issuers.slice(0, 4).map((issuer) => (
              <IssuerCard key={issuer.address} issuer={issuer} />
            ))}
          </div>
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-line/60 bg-white/[0.015] px-3.5 py-3 text-[11px] leading-relaxed text-slate-500">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-mint/70" />
            Issuer authorization is enforced in the Gno realm. A modified frontend cannot create
            or revoke an attestation on behalf of another wallet.
          </div>
        </div>
      </section>

      {/* Explorer preview ------------------------------------------------- */}
      <section className="border-t border-line/70 bg-[#060b11]">
        <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 lg:py-20">
          <SectionHeading
            eyebrow="Public explorer"
            title="Inspect any reputation, instantly"
            description="Search a wallet address or username. Read the full attestation history, issuer identity and revocation state — no wallet connection needed."
            action={
              <Link to="/explorer">
                <Button variant="secondary" iconRight={<ArrowUpRight className="size-4" />}>
                  Open explorer
                </Button>
              </Link>
            }
          />
          <div className="mt-7">
            <SearchField />
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {topThree.map((entry, index) => (
              <ProfileCard
                key={entry.profile.address}
                profile={entry.profile}
                attestations={dataset.attestations}
                issuers={dataset.issuers}
                rank={index + 1}
              />
            ))}
          </div>
          <div className="mt-5 grid gap-4 rounded-2xl border border-line bg-[#080f17] p-5 sm:grid-cols-[1.1fr_1fr] sm:p-6">
            <div>
              <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-500">
                Category distribution
              </div>
              <div className="mt-4">
                <WeightBars
                  breakdown={dataset.attestations
                    .filter((a) => a.status === "active")
                    .reduce(
                      (acc, a) => {
                        acc[a.category] += CATEGORY_WEIGHTS[a.category];
                        return acc;
                      },
                      { project: 0, opensource: 0, community: 0, achievement: 0, mentorship: 0 },
                    )}
                />
              </div>
            </div>
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-line/70 bg-[#070d14] p-4">
              <div>
                <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-slate-500">
                  Verification is public
                </div>
                <p className="mt-2 text-[12px] leading-relaxed text-slate-400">
                  Every record resolves to a realm read, an issuer address and a timestamp.
                  Revoked records remain visible but stop scoring.
                </p>
              </div>
              <Link to="/verify" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-mint">
                Verify an attestation <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA -------------------------------------------------------------- */}
      <section className="relative overflow-hidden border-t border-line/70">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(62,224,168,0.12),transparent)] blur-2xl" />
        <div className="relative mx-auto max-w-[900px] px-5 py-20 text-center sm:px-8 lg:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.02] px-3 py-1.5 text-[11px] text-slate-400">
            <Database className="size-3 text-mint" /> Reputation infrastructure for Gno.land
          </span>
          <h2 className="mt-6 text-[32px] leading-[1.08] font-medium tracking-[-0.04em] text-white sm:text-[44px]">
            Your work already speaks.
            <br />
            <span className="font-display italic text-gradient-mint">Make it verifiable.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[14px] leading-relaxed text-slate-400">
            Register a profile, receive your first verified contribution and let anyone check the
            record themselves. The protocol does the rest.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/connect">
              <Button size="lg" icon={<Wallet className="size-4" />} iconRight={<ArrowRight className="size-4" />}>
                Connect wallet
              </Button>
            </Link>
            <Link to="/docs#deployment">
              <Button size="lg" variant="secondary" icon={<Layers3 className="size-4" />}>
                Deploy the realm
              </Button>
            </Link>
          </div>
          <div className="mt-4 flex items-center justify-center gap-2 text-[11.5px] text-slate-500">
            <PlayCircle className="size-3.5 text-mint/80" />
            <Link to="/demo" className="transition-colors hover:text-mint">
              No wallet? Follow the guided CLI demo
            </Link>
          </div>
          <p className="mt-6 text-[10.5px] text-slate-600">
            Testnet build · Onyx (onyx-1) · No seed phrases, no custody, no score overrides
          </p>
        </div>
      </section>
    </PublicLayout>
  );
}

function CompassIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" strokeLinejoin="round" />
    </svg>
  );
}

import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeCheck,
  ChevronRight,
  Compass,
  ExternalLink,
  Fingerprint,
  History,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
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
  Input,
  StatusPill,
} from "../components/ui";
import { IssuerCard, ProfileCard, SearchField } from "../components/cards";
import { resolveAttestation, resolveQuery } from "../data/preview";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  formatDate,
  reputationOf,
  shortAddress,
} from "../lib/reputation";
import type { CategoryId } from "../types";
import { cn } from "../utils/cn";
import { gnowebRealmUrl, REALM_PATH } from "../lib/gno";

type Tab = "profiles" | "attestations" | "issuers";

export default function Explorer() {
  const { dataset, refresh } = useApp();
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState<Tab>(initialQuery ? "profiles" : "profiles");
  const [status, setStatus] = useState<"all" | "active" | "revoked">("all");
  const [category, setCategory] = useState<"all" | CategoryId>("all");
  const [sort, setSort] = useState<"score" | "recent" | "name">("score");

  const matchedProfile = useMemo(
    () => (initialQuery ? resolveQuery(dataset.profiles, initialQuery) : undefined),
    [initialQuery, dataset.profiles],
  );
  const matchedAttestation = useMemo(
    () => (initialQuery ? resolveAttestation(dataset.attestations, initialQuery) : undefined),
    [initialQuery, dataset.attestations],
  );

  const filteredProfiles = useMemo(() => {
    const needle = query.trim().toLowerCase().replace(/^@/, "");
    const list = dataset.profiles.filter((profile) => {
      if (!needle) return true;
      return (
        profile.username.toLowerCase().includes(needle) ||
        profile.address.toLowerCase().includes(needle) ||
        profile.skills.some((skill) => skill.toLowerCase().includes(needle))
      );
    });
    return list.sort((a, b) => {
      if (sort === "name") return a.username.localeCompare(b.username);
      const aRep = reputationOf(dataset.attestations.filter((x) => x.recipient === a.address)).total;
      const bRep = reputationOf(dataset.attestations.filter((x) => x.recipient === b.address)).total;
      if (sort === "recent") {
        const aLast =
          dataset.attestations
            .filter((x) => x.recipient === a.address)
            .sort((x, y) => y.createdAt.localeCompare(x.createdAt))[0]?.createdAt ?? "";
        const bLast =
          dataset.attestations
            .filter((x) => x.recipient === b.address)
            .sort((x, y) => y.createdAt.localeCompare(x.createdAt))[0]?.createdAt ?? "";
        return bLast.localeCompare(aLast);
      }
      return bRep - aRep;
    });
  }, [dataset.profiles, dataset.attestations, query, sort]);

  const filteredAttestations = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return dataset.attestations
      .filter((record) => {
        if (status !== "all" && record.status !== status) return false;
        if (category !== "all" && record.category !== category) return false;
        if (!needle) return true;
        const recipient = dataset.profiles.find((p) => p.address === record.recipient);
        const issuer = dataset.issuers.find((i) => i.address === record.issuer);
        return (
          record.title.toLowerCase().includes(needle) ||
          record.id.toLowerCase().includes(needle) ||
          (recipient?.username.toLowerCase().includes(needle) ?? false) ||
          (issuer?.name.toLowerCase().includes(needle) ?? false)
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [dataset, query, status, category]);

  const ranked = [...filteredProfiles].sort(
    (a, b) =>
      reputationOf(dataset.attestations.filter((x) => x.recipient === b.address)).total -
      reputationOf(dataset.attestations.filter((x) => x.recipient === a.address)).total,
  );

  return (
    <AppShell>
      <PageHeader
        eyebrow="Public explorer"
        title="Inspect any reputation"
        description="Search a wallet address, username or attestation ID. No account, no wallet and no permission required."
        actions={
          <>
            <DataModeBadge />
            <Button
              variant="secondary"
              size="sm"
              icon={<RefreshCw className="size-3.5" />}
              onClick={() => void refresh()}
            >
              Refresh
            </Button>
          </>
        }
      />

      <Card className="relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(closest-side,rgba(62,224,168,0.09),transparent)] blur-2xl" />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg border border-mint/20 bg-mint/[0.06] text-mint">
                <Compass className="size-4" />
              </span>
              <div>
                <div className="text-[13px] font-medium text-white">Protocol search</div>
                <div className="text-[10.5px] text-slate-500">
                  Addresses, usernames, attestation IDs and skills
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="mint" dot>
                {dataset.stats.profiles} profiles
              </Badge>
              <Badge tone="neutral">{dataset.stats.active} valid records</Badge>
            </div>
          </div>
          <div className="mt-4">
            <SearchField
              initialValue={initialQuery}
              placeholder="g1… · @username · att_…"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.12em] text-slate-600">
              Try
            </span>
            {dataset.profiles.slice(0, 4).map((profile) => (
              <button
                key={profile.address}
                type="button"
                onClick={() => setParams({ q: profile.username })}
                className="rounded-md border border-line bg-white/[0.02] px-2 py-1 font-mono text-[10px] text-slate-400 transition-colors hover:border-mint/30 hover:text-mint"
              >
                @{profile.username}
              </button>
            ))}
            {matchedProfile || matchedAttestation ? (
              <button
                type="button"
                onClick={() => {
                  setParams({});
                  setQuery("");
                }}
                className="ml-auto inline-flex items-center gap-1 text-[10.5px] text-slate-500 hover:text-white"
              >
                <X className="size-3" /> Clear result
              </button>
            ) : null}
          </div>
        </div>
      </Card>

      {initialQuery ? (
        matchedProfile ? (
          <Card className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Avatar address={matchedProfile.address} username={matchedProfile.username} size="md" verified />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-medium text-white">@{matchedProfile.username}</span>
                    <Badge tone="mint">Resolved profile</Badge>
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                    {matchedProfile.address}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="text-right">
                  <div className="font-mono text-[16px] text-white">
                    {reputationOf(dataset.attestations.filter((a) => a.recipient === matchedProfile.address)).total}
                  </div>
                  <div className="text-[9px] uppercase tracking-[0.12em] text-slate-500">points</div>
                </div>
                <Link to={`/profile/${matchedProfile.address}`}>
                  <Button size="sm" variant="secondary" iconRight={<ArrowUpRight className="size-3.5" />}>
                    Open profile
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        ) : matchedAttestation ? (
          <Card className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="mint">Resolved attestation</Badge>
                  <StatusPill status={matchedAttestation.status} />
                </div>
                <div className="mt-2 truncate text-[13.5px] font-medium text-white">
                  {matchedAttestation.title}
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                  {matchedAttestation.id}
                </div>
              </div>
              <Link to={`/attestations/${matchedAttestation.id}`}>
                <Button size="sm" variant="secondary" iconRight={<ArrowUpRight className="size-3.5" />}>
                  Verify record
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <EmptyState
            title="No exact match for that query"
            description={`Nothing in the current dataset resolves to “${initialQuery}”. Browse the directory below, or verify a full attestation ID on the verification page.`}
            icon={<Search className="size-5" />}
            action={
              <Link to="/verify">
                <Button size="sm" variant="secondary">
                  Open verification
                </Button>
              </Link>
            }
          />
        )
      ) : null}

      <div className="flex items-center gap-1 border-b border-line">
        {(
          [
            { id: "profiles", label: "Profiles", icon: Sparkles, count: dataset.profiles.length },
            { id: "attestations", label: "Attestations", icon: History, count: dataset.attestations.length },
            { id: "issuers", label: "Issuers", icon: BadgeCheck, count: dataset.issuers.length },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "relative flex items-center gap-2 px-4 py-3 text-[12px] transition-colors",
              tab === item.id ? "text-white" : "text-slate-500 hover:text-slate-300",
            )}
          >
            <item.icon className="size-3.5" />
            {item.label}
            <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9px] text-slate-500">
              {item.count}
            </span>
            {tab === item.id ? (
              <span className="absolute inset-x-2 -bottom-px h-px bg-mint" />
            ) : null}
          </button>
        ))}
      </div>

      {tab === "profiles" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-500" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter profiles or skills"
                className="h-9 pl-9 pr-8 text-[12px]"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10.5px] text-slate-500">Sort</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as "score" | "recent" | "name")}
                className="h-8 rounded-lg border border-line bg-[#080f17] px-2.5 text-[10.5px] text-slate-300 focus:border-mint/40 focus:outline-none"
              >
                <option value="score">Reputation</option>
                <option value="recent">Recent activity</option>
                <option value="name">Username</option>
              </select>
            </div>
          </div>
          {ranked.length ? (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {ranked.map((profile, index) => (
                <ProfileCard
                  key={profile.address}
                  profile={profile}
                  attestations={dataset.attestations}
                  issuers={dataset.issuers}
                  rank={index + 1}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No profiles match that filter"
              description="Try another username, skill or wallet prefix. Profiles are created by wallet owners."
              icon={<Compass className="size-5" />}
              action={
                <Button size="sm" variant="secondary" onClick={() => setQuery("")}>
                  Clear filter
                </Button>
              }
            />
          )}
        </div>
      ) : null}

      {tab === "attestations" ? (
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-2 border-b border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg border border-line bg-[#080f17] p-0.5">
                {(["all", "active", "revoked"] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStatus(value)}
                    className={cn(
                      "rounded-md px-2.5 py-1.5 text-[10.5px] capitalize transition-colors",
                      status === value
                        ? "bg-white/[0.07] text-white"
                        : "text-slate-500 hover:text-slate-300",
                    )}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value as "all" | CategoryId)}
                className="h-8 rounded-lg border border-line bg-[#080f17] px-2.5 text-[10.5px] text-slate-300 focus:border-mint/40 focus:outline-none"
              >
                <option value="all">All categories</option>
                {CATEGORY_ORDER.map((id) => (
                  <option key={id} value={id}>
                    {CATEGORIES[id].short}
                  </option>
                ))}
              </select>
            </div>
            <span className="font-mono text-[10px] text-slate-600">
              {filteredAttestations.length} records
            </span>
          </div>
          <div className="divide-y divide-line/50">
            {filteredAttestations.slice(0, 24).map((record) => {
              const recipient = dataset.profiles.find((p) => p.address === record.recipient);
              const issuer = dataset.issuers.find((i) => i.address === record.issuer);
              return (
                <Link
                  key={record.id}
                  to={`/attestations/${record.id}`}
                  className="group flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <CategoryPill category={record.category} withPoints />
                      <StatusPill status={record.status} />
                      <span className="font-mono text-[9.5px] text-slate-600">
                        {formatDate(record.createdAt)}
                      </span>
                    </div>
                    <div className="mt-1.5 truncate text-[12px] font-medium text-slate-200 group-hover:text-white">
                      {record.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Fingerprint className="size-2.5" />
                        {recipient ? `@${recipient.username}` : shortAddress(record.recipient, 10, 5)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <BadgeCheck className="size-2.5" />
                        {issuer?.name ?? shortAddress(record.issuer, 8, 4)}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight className="size-3.5 shrink-0 text-slate-600 group-hover:text-mint" />
                </Link>
              );
            })}
          </div>
          {!filteredAttestations.length ? (
            <div className="p-5">
              <EmptyState
                title="No attestations match"
                description="Try a different status, category or search term."
                icon={<History className="size-5" />}
              />
            </div>
          ) : null}
        </Card>
      ) : null}

      {tab === "issuers" ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {dataset.issuers.map((issuer) => (
              <IssuerCard key={issuer.address} issuer={issuer} />
            ))}
          </div>
          <div className="flex flex-col gap-3 rounded-xl border border-line/70 bg-[#080f17] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-mint" />
              <div className="text-[11px] leading-relaxed text-slate-500">
                Issuers are added and removed by the protocol administrator. Every issuance is
                attributed to the caller inside the realm.
              </div>
            </div>
            <a
              href={gnowebRealmUrl(REALM_PATH)}
              target="_blank"
              rel="noreferrer"
              className="shrink-0"
            >
              <Button size="sm" variant="secondary" iconRight={<ExternalLink className="size-3.5" />}>
                Inspect registry
              </Button>
            </a>
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/60 bg-white/[0.015] px-4 py-3 text-[10.5px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-mint/70" />
          Explorer reads are permissionless. No wallet is required to verify a record.
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono">
          {REALM_PATH}
          <ChevronRight className="size-3" />
          {dataset.source === "chain" ? "live" : "preview"}
        </span>
      </div>
    </AppShell>
  );
}

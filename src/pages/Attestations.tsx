import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CirclePlus,
  ExternalLink,
  Filter,
  History,
  Search,
  ShieldCheck,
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
import {
  CATEGORIES,
  CATEGORY_ORDER,
  formatDate,
  reputationOf,
  shortAddress,
} from "../lib/reputation";
import type { CategoryId } from "../types";
import { cn } from "../utils/cn";

export default function Attestations() {
  const { wallet, dataset } = useApp();
  const ownProfile = wallet.account
    ? dataset.profiles.find(
        (profile) => profile.address.toLowerCase() === wallet.account?.address.toLowerCase(),
      )
    : undefined;
  const profile =
    ownProfile ??
    dataset.profiles[0] ?? {
      address: "",
      username: "awaiting-profile",
      bio: "",
      skills: [],
      joinedAt: new Date().toISOString(),
    };
  const records = profile.address
    ? dataset.attestations.filter((a) => a.recipient === profile.address)
    : [];
  const reputation = reputationOf(records);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "revoked">("all");
  const [category, setCategory] = useState<"all" | CategoryId>("all");
  const [sort, setSort] = useState<"newest" | "oldest" | "points">("newest");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = records.filter((record) => {
      if (status !== "all" && record.status !== status) return false;
      if (category !== "all" && record.category !== category) return false;
      if (!needle) return true;
      const issuer = dataset.issuers.find((i) => i.address === record.issuer);
      return (
        record.title.toLowerCase().includes(needle) ||
        record.id.toLowerCase().includes(needle) ||
        record.description.toLowerCase().includes(needle) ||
        (issuer?.name.toLowerCase().includes(needle) ?? false)
      );
    });
    return list.sort((a, b) => {
      if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
      if (sort === "points") {
        return CATEGORIES[b.category].points - CATEGORIES[a.category].points;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [records, query, status, category, sort, dataset.issuers]);

  const hasFilters = Boolean(query) || status !== "all" || category !== "all";

  return (
    <AppShell>
      <PageHeader
        eyebrow={ownProfile ? "Contribution ledger" : "Preview ledger"}
        title="Attestation history"
        description="Every verified contribution on this profile, including revoked records. Only active records contribute to reputation."
        actions={
          <>
            <Link to={`/profile/${profile.address}`}>
              <Button variant="secondary" size="sm">
                Public profile
              </Button>
            </Link>
            <Link to="/issue">
              <Button size="sm" icon={<CirclePlus className="size-3.5" />}>
                Issue attestation
              </Button>
            </Link>
          </>
        }
      />

      {!ownProfile ? (
        <div className="flex flex-col gap-2 rounded-xl border border-amber/20 bg-amber/[0.035] px-4 py-3 text-[11.5px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>
            <span className="font-medium text-amber">Preview ledger.</span> Showing sample records
            for @{profile.username}. Connect a wallet to view your own attestation history.
          </span>
          <Link to="/connect" className="shrink-0 text-mint hover:underline">
            Connect wallet
          </Link>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 rounded-xl border border-line bg-[#080f17] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Avatar address={profile.address} username={profile.username} size="sm" verified />
          <div>
            <div className="text-[12.5px] font-medium text-white">@{profile.username}</div>
            <div className="font-mono text-[10px] text-slate-500">
              {shortAddress(profile.address, 12, 8)}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[11px]">
          <span className="text-slate-500">
            <span className="font-mono text-slate-200">{reputation.active}</span> active
          </span>
          <span className="text-slate-500">
            <span className="font-mono text-slate-200">{reputation.revoked}</span> revoked
          </span>
          <span className="text-slate-500">
            <span className="font-mono text-mint">{reputation.total}</span> points
          </span>
          <DataModeBadge />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-500" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search records or issuers"
                className="h-9 pl-9 pr-8 text-[12px]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </div>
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
              <div className="relative">
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value as "all" | CategoryId)}
                  className="h-8 appearance-none rounded-lg border border-line bg-[#080f17] pl-2.5 pr-7 text-[10.5px] text-slate-300 focus:border-mint/40 focus:outline-none"
                  aria-label="Filter by category"
                >
                  <option value="all">All categories</option>
                  {CATEGORY_ORDER.map((id) => (
                    <option key={id} value={id}>
                      {CATEGORIES[id].short}
                    </option>
                  ))}
                </select>
                <Filter className="pointer-events-none absolute right-2 top-1/2 size-3 -translate-y-1/2 text-slate-600" />
              </div>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as "newest" | "oldest" | "points")
                  }
                  className="h-8 appearance-none rounded-lg border border-line bg-[#080f17] pl-2.5 pr-7 text-[10.5px] text-slate-300 focus:border-mint/40 focus:outline-none"
                  aria-label="Sort records"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="points">Highest points</option>
                </select>
                <ArrowRight className="pointer-events-none absolute right-2 top-1/2 size-3 -translate-y-1/2 rotate-90 text-slate-600" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatus("all");
                  setCategory("all");
                  setSort("newest");
                }}
                className="inline-flex items-center gap-1 text-[10.5px] text-slate-500 hover:text-mint"
              >
                <X className="size-3" /> Clear filters
              </button>
            ) : null}
            <span className="font-mono text-[10px] text-slate-600">
              {filtered.length}/{records.length}
            </span>
          </div>
        </div>

        {filtered.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-line/70 bg-[#080f17] text-[9.5px] uppercase tracking-[0.13em] text-slate-500">
                  <th className="px-4 py-2.5 font-medium">Contribution</th>
                  <th className="px-4 py-2.5 font-medium">Category</th>
                  <th className="px-4 py-2.5 font-medium">Issuer</th>
                  <th className="px-4 py-2.5 font-medium">Date</th>
                  <th className="px-4 py-2.5 text-right font-medium">Points</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((record) => {
                  const issuer = dataset.issuers.find((i) => i.address === record.issuer);
                  return (
                    <tr
                      key={record.id}
                      className="group border-b border-line/40 transition-colors last:border-0 hover:bg-white/[0.02]"
                    >
                      <td className="max-w-[320px] px-4 py-3">
                        <Link
                          to={`/attestations/${record.id}`}
                          className="block truncate text-[12px] font-medium text-slate-200 group-hover:text-white"
                        >
                          {record.title}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-2 font-mono text-[9.5px] text-slate-600">
                          {record.id}
                          {record.evidence ? <ExternalLink className="size-2.5" /> : null}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <CategoryPill category={record.category} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-[11.5px] text-slate-300">
                          {issuer?.name ?? shortAddress(record.issuer, 8, 4)}
                        </div>
                        <div className="mt-0.5 font-mono text-[9.5px] text-slate-600">
                          {shortAddress(record.issuer, 8, 4)}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[10.5px] text-slate-400">
                        {formatDate(record.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={cn(
                            "font-mono text-[11.5px]",
                            record.status === "revoked" ? "text-slate-600 line-through" : "text-slate-200",
                          )}
                        >
                          +{CATEGORIES[record.category].points}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill status={record.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/attestations/${record.id}`}
                          className="inline-flex items-center gap-1 text-[10.5px] text-slate-500 hover:text-mint"
                        >
                          Inspect <ArrowUpRight className="size-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-5">
            <EmptyState
              title={hasFilters ? "No records match these filters" : "No attestations yet"}
              description={
                hasFilters
                  ? "Try a different category, status or search term. All records remain publicly verifiable."
                  : "This profile has no attestation history. Authorized issuers can add the first verified contribution."
              }
              icon={<History className="size-5" />}
              action={
                hasFilters ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setQuery("");
                      setStatus("all");
                      setCategory("all");
                    }}
                  >
                    Clear filters
                  </Button>
                ) : (
                  <Link to="/issue">
                    <Button size="sm">Issue attestation</Button>
                  </Link>
                )
              }
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 px-4 py-3 text-[10.5px] text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3 text-mint/70" />
            Revoked records remain visible but are excluded from every reputation calculation.
          </span>
          <Badge tone="neutral">{records.length} total records</Badge>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        {CATEGORY_ORDER.map((id) => {
          const meta = CATEGORIES[id];
          const count = reputation.count[id];
          return (
            <div
              key={id}
              className="flex items-center justify-between rounded-xl border border-line/70 bg-[#080f17] px-4 py-3"
            >
              <span className="flex items-center gap-2 text-[11.5px] text-slate-400">
                <span className="size-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                {meta.short}
              </span>
              <span className="font-mono text-[11px] text-slate-300">
                {count} · {reputation.breakdown[id]} pts
              </span>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}

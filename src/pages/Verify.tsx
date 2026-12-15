import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  ExternalLink,
  Fingerprint,
  History,
  ScanSearch,
  ShieldCheck,
  ShieldX,
  XCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AppShell, PageHeader } from "../components/layout";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CategoryPill,
  CopyButton,
  DataModeBadge,
  EmptyState,
  StatusPill,
} from "../components/ui";
import { SearchField, VerificationChecklist } from "../components/cards";
import { resolveAttestation, resolveQuery } from "../data/preview";
import {
  CATEGORIES,
  formatDate,
  formatDateTime,
  reputationOf,
  shortAddress,
} from "../lib/reputation";
import { gnowebRealmUrl, REALM_PATH } from "../lib/gno";

export default function Verify() {
  const { dataset } = useApp();
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";

  const attestation = useMemo(
    () => (query ? resolveAttestation(dataset.attestations, query) : undefined),
    [query, dataset.attestations],
  );
  const profile = useMemo(
    () => (query && !attestation ? resolveQuery(dataset.profiles, query) : undefined),
    [query, attestation, dataset.profiles],
  );
  const recipient = attestation
    ? dataset.profiles.find((p) => p.address === attestation.recipient)
    : undefined;
  const issuer = attestation
    ? dataset.issuers.find((i) => i.address === attestation.issuer)
    : undefined;
  const examples = dataset.attestations
    .filter((a) => a.status === "active")
    .slice(0, 3);
  const revokedExample = dataset.attestations.find((a) => a.status === "revoked");

  return (
    <AppShell>
      <PageHeader
        eyebrow="Public verification"
        title="Verify any contribution record"
        description="Resolve an attestation by ID, or inspect a profile by address or username. Verification does not require a wallet or an account."
        actions={<DataModeBadge />}
      />

      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-[560px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(62,224,168,0.10),transparent)] blur-2xl" />
        <div className="relative p-5 sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl border border-mint/25 bg-mint/[0.08] text-mint">
                <ScanSearch className="size-4" />
              </span>
              <div>
                <div className="text-[13.5px] font-medium text-white">
                  Independent attestation lookup
                </div>
                <div className="text-[11px] text-slate-500">
                  Paste an attestation ID, recipient address or username
                </div>
              </div>
            </div>
            <Badge tone="neutral">
              {dataset.attestations.length} records indexed
            </Badge>
          </div>
          <div className="mt-4">
            <SearchField
              initialValue={query}
              placeholder="att_… · g1… · @username"
              route="/verify"
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[10.5px] text-slate-500">
            <span>Try an example:</span>
            {examples.slice(0, 2).map((example) => (
              <button
                key={example.id}
                type="button"
                onClick={() => setParams({ q: example.id })}
                className="rounded border border-line bg-white/[0.02] px-2 py-1 font-mono text-[9.5px] text-slate-400 hover:border-mint/30 hover:text-mint"
              >
                {example.id}
              </button>
            ))}
            {revokedExample ? (
              <button
                type="button"
                onClick={() => setParams({ q: revokedExample.id })}
                className="rounded border border-rose/20 bg-rose/[0.04] px-2 py-1 font-mono text-[9.5px] text-rose/80 hover:border-rose/40"
              >
                revoked example
              </button>
            ) : null}
          </div>
        </div>
      </Card>

      {!query ? (
        <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <Card className="p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-mint" />
              <h2 className="text-[13px] font-medium text-white">What verification proves</h2>
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-slate-400">
              A verified record proves that an authorized issuer signed a specific contribution
              claim for a specific recipient at a specific time. It is not a claim about the
              recipient&apos;s character or employability.
            </p>
            <div className="mt-5 space-y-3">
              {[
                {
                  title: "Issuer authority",
                  body: "The issuer address is checked against the administrator-controlled registry inside the realm.",
                },
                {
                  title: "Record integrity",
                  body: "Recipient, title, category, evidence and timestamp are stored together and attributed to the caller.",
                },
                {
                  title: "Revocation state",
                  body: "Revoked records remain public but are excluded from every reputation calculation.",
                },
              ].map((item, index) => (
                <div key={item.title} className="flex items-start gap-3 rounded-xl border border-line/60 bg-white/[0.015] p-3.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-mint/25 bg-mint/[0.07] text-[9px] text-mint">
                    {index + 1}
                  </span>
                  <div>
                    <div className="text-[12px] font-medium text-slate-200">{item.title}</div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <a href={gnowebRealmUrl(REALM_PATH)} target="_blank" rel="noreferrer" className="mt-4 inline-block">
              <Button size="sm" variant="secondary" iconRight={<ExternalLink className="size-3.5" />}>
                Verify against gnoweb
              </Button>
            </a>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-[13px] font-medium text-white">Recent records</div>
              <History className="size-4 text-slate-600" />
            </div>
            <div className="mt-3 space-y-2">
              {dataset.attestations
                .slice()
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                .slice(0, 5)
                .map((record) => (
                  <button
                    key={record.id}
                    type="button"
                    onClick={() => setParams({ q: record.id })}
                    className="group flex w-full items-center justify-between gap-3 rounded-lg border border-line/60 px-3 py-2.5 text-left transition-colors hover:border-[#263a4b]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[11.5px] text-slate-300 group-hover:text-white">
                        {record.title}
                      </div>
                      <div className="mt-0.5 font-mono text-[9px] text-slate-600">
                        {record.id} · {formatDate(record.createdAt)}
                      </div>
                    </div>
                    <StatusPill status={record.status} />
                  </button>
                ))}
            </div>
          </Card>
        </div>
      ) : attestation ? (
        <div className="grid gap-5 lg:grid-cols-[1.4fr_0.85fr]">
          <div className="space-y-5">
            <Card className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={attestation.status === "active" ? "mint" : "rose"} dot>
                  {attestation.status === "active" ? "Valid attestation" : "Revoked attestation"}
                </Badge>
                <CategoryPill category={attestation.category} withPoints />
                <span className="ml-auto font-mono text-[10px] text-slate-600">
                  {attestation.id}
                </span>
              </div>
              <h2 className="mt-3 text-[19px] leading-snug font-medium tracking-tight text-white">
                {attestation.title}
              </h2>
              <p className="mt-2 text-[12.5px] leading-relaxed text-slate-400">
                {attestation.description}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line/70 bg-[#080f17] p-3.5">
                  <div className="text-[9.5px] uppercase tracking-[0.13em] text-slate-600">
                    Recipient
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    {recipient ? (
                      <Avatar address={recipient.address} username={recipient.username} size="xs" verified />
                    ) : null}
                    <div className="min-w-0">
                      <div className="truncate text-[11.5px] text-slate-200">
                        {recipient ? `@${recipient.username}` : "Unknown profile"}
                      </div>
                      <div className="truncate font-mono text-[9px] text-slate-500">
                        {shortAddress(attestation.recipient, 12, 8)}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-line/70 bg-[#080f17] p-3.5">
                  <div className="text-[9.5px] uppercase tracking-[0.13em] text-slate-600">
                    Authorized issuer
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="flex size-6 items-center justify-center rounded-md bg-mint/10 text-mint">
                      <BadgeCheck className="size-3" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[11.5px] text-slate-200">
                        {issuer?.name ?? "Authorized issuer"}
                      </div>
                      <div className="truncate font-mono text-[9px] text-slate-500">
                        {shortAddress(attestation.issuer, 10, 6)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <VerificationChecklist
                  issuerAuthorized={Boolean(issuer)}
                  recipientRecorded={Boolean(recipient)}
                  active={attestation.status === "active"}
                  source={dataset.source}
                />
              </div>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-line/70 pt-4">
                <Link to={`/attestations/${attestation.id}`}>
                  <Button size="sm" variant="secondary" iconRight={<ArrowUpRight className="size-3.5" />}>
                    Full record
                  </Button>
                </Link>
                {recipient ? (
                  <Link to={`/profile/${recipient.address}`}>
                    <Button size="sm" variant="ghost">
                      Recipient profile
                    </Button>
                  </Link>
                ) : null}
                <CopyButton value={attestation.id} label="Copy ID" className="py-2" />
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-2">
                <Fingerprint className="size-4 text-slate-500" />
                <h2 className="text-[13px] font-medium text-white">Verification trace</h2>
              </div>
              <div className="mt-4 space-y-0">
                {[
                  {
                    title: "Attestation resolved",
                    detail: `${attestation.id} · ${formatDateTime(attestation.createdAt)}`,
                    ok: true,
                  },
                  {
                    title: "Issuer found in authorized registry",
                    detail: issuer ? `${issuer.name} · ${shortAddress(issuer.address, 10, 6)}` : "No matching registry entry",
                    ok: Boolean(issuer),
                  },
                  {
                    title: "Recipient profile recorded",
                    detail: recipient ? `@${recipient.username}` : shortAddress(attestation.recipient, 12, 8),
                    ok: Boolean(recipient),
                  },
                  {
                    title: "Record status is active",
                    detail:
                      attestation.status === "active"
                        ? "Contributing to reputation"
                        : `Revoked ${formatDateTime(attestation.revokedAt)}`,
                    ok: attestation.status === "active",
                  },
                ].map((step, index) => (
                  <div key={step.title} className="relative flex gap-3 pb-5 last:pb-0">
                    {index < 3 ? (
                      <span className="absolute left-[9px] top-5 h-full w-px bg-line" />
                    ) : null}
                    <span
                      className={`relative z-10 mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border ${
                        step.ok
                          ? "border-mint/30 bg-mint/10 text-mint"
                          : "border-rose/30 bg-rose/10 text-rose"
                      }`}
                    >
                      {step.ok ? <CheckCircle2 className="size-3" /> : <XCircle className="size-3" />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[12px] font-medium text-slate-200">{step.title}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-slate-500">{step.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-5">
            <Card className="p-5">
              <div className="text-[13px] font-medium text-white">Reputation effect</div>
              <div className="mt-3 flex items-baseline gap-2">
                <span
                  className={`text-[32px] leading-none font-medium tracking-tight ${
                    attestation.status === "active" ? "text-mint" : "text-slate-600 line-through"
                  }`}
                >
                  +{CATEGORIES[attestation.category].points}
                </span>
                <span className="text-[11px] text-slate-500">points</span>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                {attestation.status === "active"
                  ? "Included in the recipient's reputation total under the published weight table."
                  : "Excluded from reputation while the record remains publicly auditable."}
              </p>
              {recipient ? (
                <div className="mt-4 rounded-lg border border-line/70 bg-[#080f17] px-3 py-2.5">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-slate-500">Recipient score</span>
                    <span className="font-mono text-slate-200">
                      {reputationOf(dataset.attestations.filter((a) => a.recipient === recipient.address)).total}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10.5px]">
                    <span className="text-slate-500">Valid records</span>
                    <span className="font-mono text-slate-200">
                      {reputationOf(dataset.attestations.filter((a) => a.recipient === recipient.address)).active}
                    </span>
                  </div>
                </div>
              ) : null}
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-mint" />
                <div className="text-[13px] font-medium text-white">Independent source</div>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                TrustLayer does not ask you to trust this page. Resolve the same record directly
                from the deployed realm.
              </p>
              <div className="mt-3 break-all rounded-lg border border-line/70 bg-[#080f17] px-3 py-2.5 font-mono text-[10px] text-slate-400">
                {REALM_PATH}
              </div>
              <div className="mt-3">
                <a href={gnowebRealmUrl(REALM_PATH)} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="secondary" full iconRight={<ExternalLink className="size-3.5" />}>
                    Open source realm
                  </Button>
                </a>
              </div>
              <div className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-slate-600">
                <ShieldX className="size-3" />
                No signature or wallet is requested for verification.
              </div>
            </Card>
          </div>
        </div>
      ) : profile ? (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Avatar address={profile.address} username={profile.username} size="lg" verified />
              <div>
                <div className="text-[16px] font-medium text-white">@{profile.username}</div>
                <div className="mt-0.5 font-mono text-[10px] text-slate-500">{profile.address}</div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {reputationOf(dataset.attestations.filter((a) => a.recipient === profile.address)).active} valid
                  records ·{" "}
                  {reputationOf(dataset.attestations.filter((a) => a.recipient === profile.address)).total} points
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to={`/profile/${profile.address}`}>
                <Button size="sm">Open profile</Button>
              </Link>
              <Link to="/explorer">
                <Button size="sm" variant="secondary">
                  Back to explorer
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      ) : (
        <EmptyState
          title="No record resolved"
          description={`Nothing in the current dataset matches “${query}”. Check the attestation ID, or search a profile address or username.`}
          icon={<ShieldX className="size-5" />}
          action={
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setParams({})}
            >
              Clear verification
            </Button>
          }
        />
      )}
    </AppShell>
  );
}

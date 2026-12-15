import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeCheck,
  CirclePlus,
  Fingerprint,
  History,
  KeyRound,
  LockKeyhole,
  Plus,
  ShieldCheck,
  ShieldX,
  TrendingUp,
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
  InlineNotice,
  SectionLabel,
} from "../components/ui";
import { ScoreTrendChart } from "../components/charts";
import { AttestationCard, IssuerCard } from "../components/cards";
import { CATEGORY_WEIGHTS, monthlySeries, shortAddress, formatDate } from "../lib/reputation";
import { ONYX_CHAIN_ID } from "../lib/gno";

export default function IssuerConsole() {
  const { dataset, wallet, realm, isIssuer, pushToast } = useApp();
  const connected = wallet.status === "connected" && wallet.account !== null;
  const ownIssuer = wallet.account
    ? dataset.issuers.find(
        (issuer) => issuer.address.toLowerCase() === wallet.account?.address.toLowerCase(),
      )
    : undefined;
  const records = useMemo(
    () =>
      ownIssuer
        ? dataset.attestations.filter((record) => record.issuer === ownIssuer.address)
        : [],
    [dataset.attestations, ownIssuer],
  );
  const active = records.filter((r) => r.status === "active");
  const revoked = records.filter((r) => r.status === "revoked");
  const series = monthlySeries(records, 8);
  const chainReady = realm.state === "available";

  return (
    <AppShell>
      <PageHeader
        eyebrow="Issuer console"
        title="Authorized issuance"
        description="Issuers sign contribution records and may revoke their own attestations. Authorization is granted by the protocol administrator and enforced in the realm."
        actions={
          <>
            <DataModeBadge />
            <Link to="/issue">
              <Button size="sm" icon={<CirclePlus className="size-3.5" />}>
                Issue attestation
              </Button>
            </Link>
          </>
        }
      />

      {!connected ? (
        <InlineNotice
          tone="info"
          title="Read-only issuer directory"
          action={
            <Link to="/connect">
              <Button size="sm" variant="secondary">
                Connect wallet
              </Button>
            </Link>
          }
        >
          Connect the wallet that holds issuer authorization to see your console. You can still
          inspect the public issuer directory and every record below.
        </InlineNotice>
      ) : isIssuer ? (
        <InlineNotice tone="success" title="Issuer authorization verified">
          {ownIssuer?.name ?? "This wallet"} is authorized to issue and revoke attestations on{" "}
          {ONYX_CHAIN_ID}. The realm attributes every record to your transaction caller.
        </InlineNotice>
      ) : (
        <InlineNotice
          tone="warning"
          title="This wallet is not an authorized issuer"
          action={
            <Link to="/admin">
              <Button size="sm" variant="secondary">
                Admin registry
              </Button>
            </Link>
          }
        >
          The realm will reject any attestation signed by this address. Ask the protocol
          administrator to add it to the issuer registry, then refresh.
        </InlineNotice>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                {ownIssuer ? (
                  <Avatar address={ownIssuer.address} username={ownIssuer.name} size="lg" verified />
                ) : (
                  <span className="flex size-16 items-center justify-center rounded-2xl border border-line bg-[#0c141e] text-slate-600">
                    <KeyRound className="size-6" />
                  </span>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[16px] font-medium text-white">
                      {ownIssuer?.name ?? "No issuer profile for this wallet"}
                    </h2>
                    {ownIssuer ? <Badge tone="mint" dot>Authorized</Badge> : <Badge tone="neutral">Unverified</Badge>}
                  </div>
                  <div className="mt-1 font-mono text-[10.5px] text-slate-500">
                    {wallet.account ? shortAddress(wallet.account.address, 12, 8) : "Not connected"}
                  </div>
                  <p className="mt-1.5 max-w-md text-[11.5px] leading-relaxed text-slate-500">
                    {ownIssuer?.description ??
                      "Issuer records are issued under the authority of the protocol administrator. Connect an authorized wallet to manage issuance."}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<LockKeyhole className="size-3.5" />}
                  disabled={!isIssuer || !chainReady}
                  onClick={() => {
                    if (!isIssuer) {
                      pushToast({ kind: "error", title: "Issuer authorization required" });
                      return;
                    }
                    pushToast({ kind: "info", title: "Open the composer", detail: "Use Issue attestation to sign a record." });
                  }}
                >
                  Sign record
                </Button>
                <Link to="/issue">
                  <Button size="sm" icon={<Plus className="size-3.5" />}>
                    New attestation
                  </Button>
                </Link>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line/70 pt-4 sm:grid-cols-4">
              {[
                { label: "Issued", value: active.length },
                { label: "Revoked", value: revoked.length },
                {
                  label: "Points issued",
                  value: records
                    .filter((r) => r.status === "active")
                    .reduce((sum, r) => sum + CATEGORY_WEIGHTS[r.category], 0),
                },
                { label: "Authorized", value: ownIssuer ? formatDate(ownIssuer.authorizedAt) : "—" },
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

          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <SectionLabel>Issuance trajectory</SectionLabel>
                <div className="mt-2 text-[13px] font-medium text-white">
                  {records.length} records signed by this issuer
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500">
                <TrendingUp className="size-3.5 text-mint" /> cumulative points
              </div>
            </div>
            <div className="mt-4">
              {records.length ? (
                <ScoreTrendChart data={series} height={190} color="#a78bfa" />
              ) : (
                <div className="flex h-[190px] items-center justify-center rounded-xl border border-dashed border-line text-[11px] text-slate-500">
                  No issuance history for this wallet yet.
                </div>
              )}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <History className="size-4 text-slate-500" />
                <h2 className="text-[13px] font-medium text-white">Records issued</h2>
              </div>
              <Badge tone="neutral">{records.length}</Badge>
            </div>
            {records.length ? (
              <div className="space-y-2 p-4">
                {records.slice(0, 5).map((record) => (
                  <AttestationCard
                    key={record.id}
                    attestation={record}
                    issuer={ownIssuer}
                    recipient={dataset.profiles.find((p) => p.address === record.recipient)}
                    showRecipient
                    compact
                  />
                ))}
              </div>
            ) : (
              <div className="p-5">
                <EmptyState
                  title="No records issued yet"
                  description="Once this wallet issues an attestation, the record appears here with its revocation state and recipient."
                  icon={<History className="size-5" />}
                  action={
                    <Link to="/issue">
                      <Button size="sm">Issue an attestation</Button>
                    </Link>
                  }
                />
              </div>
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <ShieldX className="size-4 text-slate-500" />
                <h2 className="text-[13px] font-medium text-white">Revocable records</h2>
              </div>
              <span className="text-[10.5px] text-slate-500">Issuer or admin only</span>
            </div>
            <div className="divide-y divide-line/50">
              {records
                .filter((r) => r.status === "active")
                .slice(0, 5)
                .map((record) => (
                  <div
                    key={record.id}
                    className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[12px] text-slate-200">{record.title}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-[9.5px] text-slate-600">
                        <span className="font-mono">{record.id}</span>
                        <CategoryPill category={record.category} withPoints />
                      </div>
                    </div>
                    <Link to={`/attestations/${record.id}`} className="shrink-0">
                      <Button size="sm" variant="secondary" iconRight={<ArrowUpRight className="size-3" />}>
                        Manage
                      </Button>
                    </Link>
                  </div>
                ))}
              {!records.filter((r) => r.status === "active").length ? (
                <div className="px-5 py-8 text-center text-[11px] text-slate-500">
                  No active records to revoke.
                </div>
              ) : null}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <SectionLabel>Authorization checklist</SectionLabel>
            <div className="mt-4 space-y-3">
              {[
                { label: "Wallet connected", ok: connected, icon: Wallet },
                { label: "On onyx-1 network", ok: wallet.account?.chainId === ONYX_CHAIN_ID, icon: Fingerprint },
                { label: "In issuer registry", ok: isIssuer, icon: BadgeCheck },
                { label: "Realm readable", ok: chainReady, icon: ShieldCheck },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="flex items-center gap-2 text-slate-400">
                    <row.icon className={`size-3.5 ${row.ok ? "text-mint" : "text-slate-600"}`} />
                    {row.label}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[9.5px] ${
                      row.ok
                        ? "border-mint/25 bg-mint/10 text-mint"
                        : "border-white/10 bg-white/[0.03] text-slate-500"
                    }`}
                  >
                    {row.ok ? "Ready" : "Pending"}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-lg border border-line/60 bg-white/[0.015] px-3 py-2.5 text-[10.5px] leading-relaxed text-slate-500">
              Authorization is not cosmetic. The realm checks the transaction caller against the
              registry before writing.
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <SectionLabel>Issuer network</SectionLabel>
              <Link to="/explorer" className="text-[10.5px] text-slate-500 hover:text-mint">
                Directory
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {dataset.issuers.slice(0, 3).map((issuer) => (
                <IssuerCard key={issuer.address} issuer={issuer} />
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-[13px] font-medium text-white">
              <LockKeyhole className="size-4 text-slate-500" /> Key hygiene
            </div>
            <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-slate-500">
              <li>· Never paste a seed phrase into any dApp, including this one.</li>
              <li>· Use a dedicated issuer wallet with a limited testnet balance.</li>
              <li>· Ask the admin to revoke a compromised issuer immediately.</li>
              <li>· Revocation is public and permanently visible.</li>
            </ul>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

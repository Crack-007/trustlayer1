import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Plus,
  RefreshCw,
  Settings2,
  ShieldCheck,
  ShieldX,
  UserPlus,
  XCircle,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AppShell, PageHeader } from "../components/layout";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CopyButton,
  DataModeBadge,
  Field,
  InlineNotice,
  Input,
  Modal,
  SectionLabel,
  TxFeedback,
} from "../components/ui";
import { callRealm, gnowebRealmUrl, ONYX_CHAIN_ID, REALM_PATH } from "../lib/gno";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  formatDate,
  formatDateTime,
  isValidAddress,
  shortAddress,
} from "../lib/reputation";
import { cn } from "../utils/cn";

export default function Admin() {
  const { dataset, wallet, realm, isAdmin, refresh, pushToast } = useApp();
  const connected = wallet.status === "connected" && wallet.account !== null;
  const chainReady = realm.state === "available";
  const [address, setAddress] = useState("");
  const [label, setLabel] = useState("");
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmIssuer, setConfirmIssuer] = useState<string | null>(null);

  const audit = useMemo(() => {
    const events = [
      ...dataset.issuers.map((issuer) => ({
        kind: "authorize" as const,
        actor: issuer.address,
        subject: issuer.name,
        at: issuer.authorizedAt,
        reference: "AuthorizeIssuer",
      })),
      ...dataset.attestations
        .filter((record) => record.status === "revoked")
        .map((record) => ({
          kind: "revoke" as const,
          actor: record.revokedBy ?? record.issuer,
          subject: record.title,
          at: record.revokedAt ?? record.createdAt,
          reference: record.id,
        })),
    ];
    return events.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
  }, [dataset]);

  const addressError = !address.trim()
    ? touched
      ? "An issuer address is required."
      : null
    : isValidAddress(address.trim())
      ? null
      : "Enter a valid g1… address.";
  const alreadyIssuer = dataset.issuers.some(
    (issuer) => issuer.address.toLowerCase() === address.trim().toLowerCase(),
  );

  const authorize = async (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (addressError || alreadyIssuer) return;
    if (!isAdmin) {
      pushToast({
        kind: "error",
        title: "Administrator wallet required",
        detail: "Only the protocol admin can authorize an issuer.",
      });
      return;
    }
    if (!chainReady) {
      pushToast({
        kind: "error",
        title: "Realm unavailable",
        detail: "AuthorizeIssuer requires the deployed Onyx realm.",
      });
      return;
    }
    setStatus("pending");
    setError(null);
    try {
      const result = await callRealm({
        func: "AuthorizeIssuer",
        args: [address.trim()],
        gasWanted: 2_000_000,
        gasFee: 4000,
      });
      setTxHash(result.hash ?? null);
      setStatus("success");
      pushToast({
        kind: "success",
        title: "Issuer authorized",
        detail: `${shortAddress(address.trim(), 10, 6)} can now issue attestations.`,
      });
      setAddress("");
      setLabel("");
      await refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Authorization failed.";
      setError(message);
      setStatus("error");
      pushToast({ kind: "error", title: "Authorization failed", detail: message });
    }
  };

  const revokeIssuer = async (issuerAddress: string) => {
    if (!isAdmin || !chainReady) {
      pushToast({
        kind: "error",
        title: "Administrator wallet required",
        detail: "Connect the admin wallet and ensure the realm is readable.",
      });
      return;
    }
    setStatus("pending");
    setError(null);
    setConfirmIssuer(null);
    try {
      const result = await callRealm({
        func: "RevokeIssuer",
        args: [issuerAddress],
        gasWanted: 2_000_000,
        gasFee: 4000,
      });
      setTxHash(result.hash ?? null);
      setStatus("success");
      pushToast({
        kind: "success",
        title: "Issuer authorization revoked",
        detail: `${shortAddress(issuerAddress, 10, 6)} can no longer issue records.`,
      });
      await refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Revocation failed.";
      setError(message);
      setStatus("error");
      pushToast({ kind: "error", title: "Issuer revocation failed", detail: message });
    }
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Protocol administration"
        title="Issuer registry"
        description="The administrator controls who may issue and revoke attestations. These permissions live in the realm, not in this interface."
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

      {!connected ? (
        <InlineNotice
          tone="info"
          title="Administrator wallet not connected"
          action={
            <Link to="/connect">
              <Button size="sm" variant="secondary">
                Connect wallet
              </Button>
            </Link>
          }
        >
          The registry below is public and read-only. Authorizing or removing issuers requires the
          protocol administrator wallet.
        </InlineNotice>
      ) : !isAdmin ? (
        <InlineNotice
          tone="warning"
          title="This wallet is not the protocol administrator"
          action={
            <Badge tone="rose">Read-only</Badge>
          }
        >
          Connected as {shortAddress(wallet.account?.address ?? "", 12, 8)}. Registry changes are
          rejected unless the transaction caller is the realm admin
          {realm.adminAddress ? ` (${shortAddress(realm.adminAddress, 10, 6)}).` : "."}
        </InlineNotice>
      ) : (
        <InlineNotice tone="success" title="Administrator session verified">
          {shortAddress(wallet.account?.address ?? "", 12, 8)} is authorized to manage the issuer
          registry on {ONYX_CHAIN_ID}.
        </InlineNotice>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <Settings2 className="size-4 text-slate-500" />
                <div>
                  <h2 className="text-[13px] font-medium text-white">Authorized issuers</h2>
                  <div className="text-[10.5px] text-slate-500">
                    {dataset.issuers.length} registry entries · administrator-controlled
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone="mint" dot>
                  {dataset.issuers.length} active
                </Badge>
                <CopyButton value={REALM_PATH} label="Realm path" />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="border-b border-line/70 bg-[#080f17] text-[9.5px] uppercase tracking-[0.13em] text-slate-500">
                    <th className="px-5 py-2.5 font-medium">Issuer</th>
                    <th className="px-4 py-2.5 font-medium">Address</th>
                    <th className="px-4 py-2.5 font-medium">Authorized</th>
                    <th className="px-4 py-2.5 text-right font-medium">Issued</th>
                    <th className="px-4 py-2.5 text-right font-medium">Revoked</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 text-right font-medium">Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {dataset.issuers.map((issuer) => (
                    <tr
                      key={issuer.address}
                      className="border-b border-line/40 transition-colors last:border-0 hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar address={issuer.address} username={issuer.name} size="sm" />
                          <div>
                            <div className="text-[12px] font-medium text-slate-200">{issuer.name}</div>
                            <div className="text-[9.5px] text-slate-600">{issuer.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-[10px] text-slate-400">
                          {shortAddress(issuer.address, 9, 6)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-[10px] text-slate-400">
                        {formatDate(issuer.authorizedAt)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[11px] text-slate-300">
                        {issuer.issued}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[11px] text-slate-300">
                        {issuer.revoked}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone="mint" dot>
                          Authorized
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmIssuer(issuer.address)}
                          disabled={!isAdmin || !chainReady}
                          icon={<ShieldX className="size-3" />}
                        >
                          Revoke
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 px-5 py-3 text-[10.5px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-3 text-mint/70" />
                Revoking an issuer blocks future issuance; existing records remain valid until
                individually revoked.
              </span>
              <span className="font-mono">AuthorizeIssuer · RevokeIssuer</span>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <SectionLabel>Protocol configuration</SectionLabel>
              <Badge tone="violet">Read-only</Badge>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { label: "Realm path", value: REALM_PATH, mono: true },
                { label: "Chain ID", value: ONYX_CHAIN_ID, mono: true },
                { label: "Profiles", value: dataset.stats.profiles.toString() },
                { label: "Attestations", value: dataset.stats.attestations.toString() },
                { label: "Active records", value: dataset.stats.active.toString() },
                { label: "Revoked records", value: dataset.stats.revoked.toString() },
                { label: "Reputation points", value: dataset.stats.points.toString() },
                { label: "Admin address", value: realm.adminAddress ?? "Not exposed" , mono: Boolean(realm.adminAddress) },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 rounded-lg border border-line/60 px-3 py-2.5">
                  <span className="text-[10.5px] text-slate-500">{row.label}</span>
                  <span
                    className={cn(
                      "truncate text-right text-[10.5px] text-slate-300",
                      row.mono && "font-mono",
                    )}
                    title={row.value}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-5">
              <div className="text-[10px] uppercase tracking-[0.13em] text-slate-500">
                Reputation weights (fixed in realm)
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {CATEGORY_ORDER.map((id) => (
                  <div key={id} className="rounded-lg border border-line/60 bg-white/[0.015] px-2.5 py-2">
                    <div className="flex items-center gap-1.5 text-[9.5px] text-slate-500">
                      <span className="size-1.5 rounded-full" style={{ backgroundColor: CATEGORIES[id].color }} />
                      {CATEGORIES[id].short}
                    </div>
                    <div className="mt-1 font-mono text-[12px] text-slate-200">
                      +{CATEGORIES[id].points}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <Clock className="size-4 text-slate-500" />
                <h2 className="text-[13px] font-medium text-white">Audit trail</h2>
              </div>
              <Badge tone="neutral">Public</Badge>
            </div>
            <div className="divide-y divide-line/50">
              {audit.map((event, index) => (
                <div key={`${event.reference}-${index}`} className="flex items-start justify-between gap-3 px-5 py-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border",
                        event.kind === "authorize"
                          ? "border-mint/25 bg-mint/[0.06] text-mint"
                          : "border-rose/25 bg-rose/[0.06] text-rose",
                      )}
                    >
                      {event.kind === "authorize" ? (
                        <UserPlus className="size-3" />
                      ) : (
                        <ShieldX className="size-3" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[11.5px] text-slate-300">
                        {event.kind === "authorize" ? "Issuer authorized" : "Attestation revoked"} ·{" "}
                        <span className="text-slate-500">{event.subject}</span>
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[9.5px] text-slate-600">
                        {shortAddress(event.actor, 10, 6)} · {event.reference}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[9.5px] text-slate-600">
                    {formatDateTime(event.at)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-line/60 px-5 py-3 text-[10px] text-slate-600">
              Events are derived from issuer authorization timestamps and revocation records in the
              current dataset.
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserPlus className="size-4 text-slate-500" />
                <h2 className="text-[13px] font-medium text-white">Authorize issuer</h2>
              </div>
              <Badge tone={isAdmin ? "mint" : "neutral"}>{isAdmin ? "Admin" : "Read-only"}</Badge>
            </div>
            <form onSubmit={authorize} className="mt-4 space-y-4">
              <Field
                label="Issuer wallet address"
                required
                htmlFor="issuer-address"
                error={touched ? addressError : null}
              >
                <Input
                  id="issuer-address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="g1…"
                  className="font-mono text-[11.5px]"
                  disabled={!isAdmin || !chainReady}
                />
                {alreadyIssuer ? (
                  <p className="text-[12px] text-amber">This address is already in the registry.</p>
                ) : null}
              </Field>
              <Field label="Display label" htmlFor="issuer-label" hint="Optional">
                <Input
                  id="issuer-label"
                  value={label}
                  onChange={(event) => setLabel(event.target.value.slice(0, 48))}
                  placeholder="e.g. Ecosystem Grants"
                  maxLength={48}
                  disabled={!isAdmin || !chainReady}
                />
              </Field>
              <div className="rounded-lg border border-line/60 bg-white/[0.015] px-3 py-2.5 text-[10.5px] leading-relaxed text-slate-500">
                Authority is bound to the wallet address. Display labels are metadata only and are
                not used for authorization.
              </div>
              <Button
                type="submit"
                full
                size="sm"
                disabled={!isAdmin || !chainReady || Boolean(addressError) || alreadyIssuer}
                loading={status === "pending"}
                icon={<Plus className="size-3.5" />}
              >
                {isAdmin ? "Authorize issuer" : "Admin signature required"}
              </Button>
            </form>
            {status !== "idle" ? (
              <div className="mt-3">
                <TxFeedback
                  status={status}
                  hash={txHash}
                  error={error}
                  successTitle="Registry updated"
                  successDetail="The issuer registry now reflects this change."
                  onRetry={() => {
                    setStatus("idle");
                    setError(null);
                  }}
                />
              </div>
            ) : null}
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <KeyRound className="size-4 text-slate-500" />
              <h2 className="text-[13px] font-medium text-white">Admin session</h2>
            </div>
            <div className="mt-3 space-y-2.5">
              {[
                { label: "Wallet", value: wallet.account ? shortAddress(wallet.account.address, 10, 6) : "Not connected" },
                { label: "Admin", value: isAdmin ? "Yes" : "No" },
                { label: "Network", value: wallet.account?.chainId ?? ONYX_CHAIN_ID },
                { label: "Realm", value: chainReady ? "Readable" : "Unavailable" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">{row.label}</span>
                  <span className="font-mono text-[10.5px] text-slate-300">{row.value}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-line/60 bg-white/[0.015] px-3 py-2.5 text-[10.5px] leading-relaxed text-slate-500">
              <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-mint/70" />
              Admin authority is a realm-level permission. Browser extensions cannot grant it.
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-[13px] font-medium text-white">
              <ShieldCheck className="size-4 text-mint" /> Operational guidance
            </div>
            <ul className="mt-3 space-y-2 text-[11px] leading-relaxed text-slate-500">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-mint/60" />
                Verify an issuer&apos;s legal or organizational identity off-chain before authorizing.
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 size-3 shrink-0 text-rose/60" />
                Never authorize an address you cannot control or verify.
              </li>
              <li className="flex items-start gap-2">
                <Fingerprint className="mt-0.5 size-3 shrink-0 text-slate-500" />
                Revoke compromised issuer wallets immediately; future calls will fail in the realm.
              </li>
            </ul>
          </Card>
        </div>
      </div>

      <Modal
        open={Boolean(confirmIssuer)}
        onClose={() => setConfirmIssuer(null)}
        title="Revoke issuer authorization?"
        description="This address will no longer be able to create or revoke attestations."
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-line/70 bg-[#080f17] p-3.5">
            <div className="text-[10px] uppercase tracking-[0.13em] text-slate-600">Issuer address</div>
            <div className="mt-1 break-all font-mono text-[10.5px] text-slate-300">{confirmIssuer}</div>
          </div>
          <InlineNotice tone="warning">
            Existing attestations remain valid and visible. Future issuance from this wallet will be
            rejected by the realm.
          </InlineNotice>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setConfirmIssuer(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => confirmIssuer && void revokeIssuer(confirmIssuer)}
              loading={status === "pending"}
            >
              Revoke authorization
            </Button>
          </div>
        </div>
      </Modal>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/60 bg-white/[0.015] px-4 py-3 text-[10.5px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <BadgeCheck className="size-3 text-mint/70" />
          {dataset.issuers.length} issuers · {dataset.stats.active} valid records ·{" "}
          {dataset.stats.points} points
        </span>
        <a
          href={gnowebRealmUrl(REALM_PATH)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 hover:text-mint"
        >
          Inspect realm on gnoweb <ArrowUpRight className="size-3" />
        </a>
      </div>
    </AppShell>
  );
}

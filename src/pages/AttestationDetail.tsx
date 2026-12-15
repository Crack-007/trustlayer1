import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Fingerprint,
  Link2,
  LockKeyhole,
  ShieldCheck,
  ShieldX,
  UserRound,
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
  InlineNotice,
  Modal,
  StatusPill,
  TxFeedback,
} from "../components/ui";
import { IssuerAttribution, VerificationChecklist } from "../components/cards";
import { callRealm, gnowebRealmUrl, REALM_PATH } from "../lib/gno";
import {
  CATEGORIES,
  formatDate,
  formatDateTime,
  percentileFor,
  reputationOf,
  shortAddress,
} from "../lib/reputation";

export default function AttestationDetail() {
  const { id } = useParams();
  const { dataset, wallet, realm, isAdmin, refresh, pushToast } = useApp();
  const attestation = dataset.attestations.find(
    (record) => record.id.toLowerCase() === (id ?? "").toLowerCase(),
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [hash, setHash] = useState<string | null>(null);

  const recipient = attestation
    ? dataset.profiles.find((profile) => profile.address === attestation.recipient)
    : undefined;
  const issuer = attestation
    ? dataset.issuers.find((item) => item.address === attestation.issuer)
    : undefined;
  const related = useMemo(
    () =>
      attestation
        ? dataset.attestations
            .filter(
              (record) =>
                record.id !== attestation.id && record.recipient === attestation.recipient,
            )
            .slice(0, 3)
        : [],
    [attestation, dataset.attestations],
  );

  if (!attestation) {
    return (
      <AppShell>
        <PageHeader
          title="Attestation not found"
          description="No record matches that identifier in the current dataset."
        />
        <EmptyState
          title="This attestation could not be resolved"
          description="The ID may be incorrect, or the record may not exist on the deployed realm. Search the public explorer or verify the exact attestation ID."
          icon={<ShieldX className="size-5" />}
          action={
            <Link to="/explorer">
              <Button size="sm">Open explorer</Button>
            </Link>
          }
        />
      </AppShell>
    );
  }

  const recipientRecords = dataset.attestations.filter(
    (record) => record.recipient === attestation.recipient,
  );
  const recipientReputation = reputationOf(recipientRecords);
  const datasetScores = dataset.profiles.map(
    (profile) =>
      reputationOf(
        dataset.attestations.filter((record) => record.recipient === profile.address),
      ).total,
  );
  const recipientPercentile = percentileFor(recipientReputation.total, datasetScores);
  const meta = CATEGORIES[attestation.category];
  const active = attestation.status === "active";
  const connectedAddress = wallet.account?.address?.toLowerCase();
  const canRevoke =
    Boolean(connectedAddress) &&
    (connectedAddress === attestation.issuer.toLowerCase() || isAdmin) &&
    realm.state === "available" &&
    active;

  const revoke = async () => {
    setStatus("pending");
    setError(null);
    try {
      const result = await callRealm({
        func: "RevokeAttestation",
        args: [attestation.id],
        gasWanted: 2_000_000,
        gasFee: 4000,
      });
      setHash(result.hash ?? null);
      setStatus("success");
      setConfirmOpen(false);
      pushToast({
        kind: "success",
        title: "Attestation revoked",
        detail: "The record remains visible but no longer contributes to reputation.",
      });
      await refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Revocation failed.";
      setError(message);
      setStatus("error");
      pushToast({ kind: "error", title: "Revocation failed", detail: message });
    }
  };

  const verifyUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/#/attestations/${attestation.id}`
      : `/#/attestations/${attestation.id}`;

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/attestations"
            className="inline-flex items-center gap-1.5 text-[11.5px] text-slate-500 hover:text-mint"
          >
            <ArrowLeft className="size-3.5" /> Attestations
          </Link>
          <span className="text-slate-700">/</span>
          <span className="font-mono text-[10.5px] text-slate-600">{attestation.id}</span>
        </div>
        <div className="flex items-center gap-2">
          <DataModeBadge />
          <CopyButton value={verifyUrl} label="Copy verification link" />
        </div>
      </div>

      <PageHeader
        eyebrow="Attestation detail"
        title={attestation.title}
        description={attestation.description}
        actions={
          <>
            <StatusPill status={attestation.status} />
            <CategoryPill category={attestation.category} withPoints />
          </>
        }
      />

      {!active ? (
        <InlineNotice tone="warning" title="This attestation has been revoked">
          Revoked on {formatDate(attestation.revokedAt)}
          {attestation.revokedBy ? ` by ${shortAddress(attestation.revokedBy, 10, 6)}` : ""}. The
          record stays publicly auditable, but its {meta.points} points no longer count toward
          reputation.
        </InlineNotice>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-mint" />
                <h2 className="text-[13px] font-medium text-white">Independent verification</h2>
              </div>
              <Badge tone={active ? "mint" : "rose"} dot>
                {active ? "Valid record" : "Revoked record"}
              </Badge>
            </div>
            <div className="p-5">
              <VerificationChecklist
                issuerAuthorized={Boolean(issuer)}
                recipientRecorded={Boolean(recipient)}
                active={active}
                source={dataset.source}
              />
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line/70 bg-[#080f17] p-3.5">
                  <div className="text-[9.5px] uppercase tracking-[0.13em] text-slate-600">
                    Record identifier
                  </div>
                  <div className="mt-1.5 break-all font-mono text-[10.5px] text-slate-300">
                    {attestation.id}
                  </div>
                  <CopyButton value={attestation.id} label="Copy ID" className="mt-2" />
                </div>
                <div className="rounded-xl border border-line/70 bg-[#080f17] p-3.5">
                  <div className="text-[9.5px] uppercase tracking-[0.13em] text-slate-600">
                    Record hash
                  </div>
                  <div className="mt-1.5 break-all font-mono text-[10.5px] text-slate-300">
                    {attestation.hash}
                  </div>
                  <CopyButton value={attestation.hash} label="Copy hash" className="mt-2" />
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <div className="border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-slate-500" />
                <h2 className="text-[13px] font-medium text-white">Record metadata</h2>
              </div>
            </div>
            <div className="divide-y divide-line/60 px-5">
              {[
                { label: "Recipient", value: recipient ? `@${recipient.username}` : attestation.recipient, mono: false, copy: attestation.recipient },
                { label: "Recipient address", value: attestation.recipient, mono: true, copy: attestation.recipient },
                { label: "Issuer", value: issuer?.name ?? "Authorized issuer", mono: false, copy: undefined },
                { label: "Issuer address", value: attestation.issuer, mono: true, copy: attestation.issuer },
                { label: "Category", value: `${meta.label} · ${meta.points} points`, mono: false, copy: undefined },
                { label: "Created", value: formatDateTime(attestation.createdAt), mono: false, copy: undefined },
                { label: "Status", value: active ? "Active" : `Revoked ${formatDateTime(attestation.revokedAt)}`, mono: false, copy: undefined },
                ...(attestation.revokedBy
                  ? [{ label: "Revoked by", value: attestation.revokedBy, mono: true, copy: attestation.revokedBy }]
                  : []),
              ].map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-4 py-3">
                  <span className="shrink-0 text-[11.5px] text-slate-500">{row.label}</span>
                  <div className="flex min-w-0 items-start justify-end gap-2 text-right">
                    <span
                      className={
                        row.mono
                          ? "break-all font-mono text-[10.5px] leading-relaxed text-slate-300"
                          : "text-[11.5px] leading-relaxed text-slate-200"
                      }
                    >
                      {row.value}
                    </span>
                    {row.copy ? <CopyButton value={row.copy} className="shrink-0" /> : null}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-line px-5 py-3">
              <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500">
                <LockKeyhole className="size-3 text-mint/70" />
                Issuer identity is read from the transaction caller inside the realm.
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Link2 className="size-4 text-slate-500" />
              <h2 className="text-[13px] font-medium text-white">Evidence reference</h2>
            </div>
            {attestation.evidence ? (
              <div className="mt-3 flex flex-col gap-3 rounded-xl border border-line/70 bg-[#080f17] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="text-[9.5px] uppercase tracking-[0.13em] text-slate-600">
                    External reference
                  </div>
                  <div className="mt-1 truncate font-mono text-[10.5px] text-slate-300">
                    {attestation.evidence}
                  </div>
                </div>
                <a href={attestation.evidence} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="secondary" iconRight={<ExternalLink className="size-3.5" />}>
                    Open evidence
                  </Button>
                </a>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-dashed border-line px-4 py-5 text-center text-[11px] text-slate-500">
                No evidence reference was attached to this attestation. Issuers may optionally
                include a public URL.
              </div>
            )}
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-line/60 px-3 py-2.5 text-[10.5px] leading-relaxed text-slate-500">
              <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-mint/70" />
              Evidence is a reference, not the source of truth. Reputation is derived from the
              on-chain record, never from the linked content.
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Fingerprint className="size-4 text-slate-500" />
              <h2 className="text-[13px] font-medium text-white">Verify it yourself</h2>
            </div>
            <ol className="mt-4 space-y-3">
              {[
                {
                  title: "Open the realm on gnoweb",
                  body: "Read the attestation directly from the deployed TrustLayer realm — no TrustLayer interface required.",
                },
                {
                  title: "Confirm the issuer registry entry",
                  body: "The issuer address must be present in the administrator-controlled registry at the time of issuance.",
                },
                {
                  title: "Check status and recalculate",
                  body: "Only active records count. Apply the published category weights to reproduce the score independently.",
                },
              ].map((step, index) => (
                <li key={step.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-line bg-white/[0.02] font-mono text-[9.5px] text-slate-500">
                    {index + 1}
                  </span>
                  <div>
                    <div className="text-[12px] font-medium text-slate-200">{step.title}</div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={gnowebRealmUrl(REALM_PATH)} target="_blank" rel="noreferrer">
                <Button size="sm" variant="secondary" iconRight={<ArrowUpRight className="size-3.5" />}>
                  Open realm on gnoweb
                </Button>
              </a>
              <Link to="/verify">
                <Button size="sm" variant="ghost">
                  Verification guide
                </Button>
              </Link>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="text-[13px] font-medium text-white">Recipient</div>
            {recipient ? (
              <>
                <Link
                  to={`/profile/${recipient.address}`}
                  className="mt-3 flex items-center gap-3 rounded-xl border border-line/70 bg-[#080f17] p-3 transition-colors hover:border-mint/25"
                >
                  <Avatar address={recipient.address} username={recipient.username} size="md" verified />
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-medium text-white">
                      @{recipient.username}
                    </div>
                    <div className="truncate font-mono text-[9.5px] text-slate-500">
                      {shortAddress(recipient.address, 10, 6)}
                    </div>
                    <div className="mt-0.5 text-[10px] text-slate-500">
                      {recipientReputation.total} pts · {recipientReputation.active} valid
                    </div>
                  </div>
                  <ArrowUpRight className="ml-auto size-3.5 shrink-0 text-slate-500" />
                </Link>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-line/60 px-3 py-2">
                    <div className="text-[9px] uppercase tracking-[0.1em] text-slate-600">Score</div>
                    <div className="mt-0.5 font-mono text-[12px] text-slate-200">
                      {recipientReputation.total}
                    </div>
                  </div>
                  <div className="rounded-lg border border-line/60 px-3 py-2">
                    <div className="text-[9px] uppercase tracking-[0.1em] text-slate-600">
                      Percentile
                    </div>
                    <div className="mt-0.5 font-mono text-[12px] text-slate-200">
                      top {100 - recipientPercentile}%
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-3 rounded-xl border border-line/70 bg-[#080f17] p-3 text-[11px] text-slate-500">
                Recipient address is recorded: {shortAddress(attestation.recipient, 12, 8)}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="text-[13px] font-medium text-white">Issuer</div>
            <div className="mt-3">
              <IssuerAttribution issuer={issuer} />
            </div>
            {issuer ? (
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Authorized since</span>
                  <span className="font-mono text-[10.5px] text-slate-300">
                    {formatDate(issuer.authorizedAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Records issued</span>
                  <span className="font-mono text-[10.5px] text-slate-300">{issuer.issued}</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Address</span>
                  <CopyButton value={issuer.address} label="Copy" />
                </div>
              </div>
            ) : (
              <p className="mt-2 text-[11px] text-slate-500">
                Issuer details are resolved from the on-chain registry.
              </p>
            )}
            <Link to="/issuer" className="mt-3 inline-flex items-center gap-1 text-[11px] text-mint">
              Issuer network <ArrowUpRight className="size-3" />
            </Link>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-[13px] font-medium text-white">Score impact</div>
              <CategoryPill category={attestation.category} />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span
                className={`text-[30px] font-medium tracking-tight ${active ? "text-mint" : "text-slate-600 line-through"}`}
              >
                +{meta.points}
              </span>
              <span className="text-[11px] text-slate-500">points</span>
            </div>
            <div className="mt-2 text-[11px] leading-relaxed text-slate-500">
              {active
                ? "This record is active and contributes to the recipient's reputation score."
                : "This record is revoked. Its points are excluded from all reputation calculations."}
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
              <div
                className="h-full rounded-full"
                style={{
                  width: active ? `${(meta.points / 15) * 100}%` : "0%",
                  backgroundColor: meta.color,
                }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between font-mono text-[9.5px] text-slate-600">
              <span>weight {meta.points}/15</span>
              <span>{active ? "counted" : "excluded"}</span>
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-[13px] font-medium text-white">Actions</div>
            <div className="mt-3 space-y-2">
              <CopyButton value={verifyUrl} label="Copy verification link" className="w-full justify-center py-2" />
              <a href={gnowebRealmUrl(REALM_PATH)} target="_blank" rel="noreferrer" className="block">
                <Button size="sm" variant="secondary" full iconRight={<ExternalLink className="size-3.5" />}>
                  View on-chain source
                </Button>
              </a>
              {canRevoke ? (
                <Button
                  size="sm"
                  variant="danger"
                  full
                  icon={<ShieldX className="size-3.5" />}
                  onClick={() => setConfirmOpen(true)}
                  disabled={status === "pending"}
                >
                  Revoke attestation
                </Button>
              ) : (
                <div className="flex items-start gap-2 rounded-lg border border-line/60 bg-white/[0.015] px-3 py-2 text-[10.5px] leading-relaxed text-slate-500">
                  {active ? (
                    <>
                      <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-slate-600" />
                      Only the original issuer or the protocol administrator can revoke this record.
                    </>
                  ) : (
                    <>
                      <XCircle className="mt-0.5 size-3.5 shrink-0 text-rose/70" />
                      This record is already revoked. No further action is required.
                    </>
                  )}
                </div>
              )}
            </div>
            {status !== "idle" ? (
              <div className="mt-3">
                <TxFeedback
                  status={status}
                  hash={hash}
                  error={error}
                  successTitle="Attestation revoked"
                  successDetail="The record is now excluded from reputation. The revocation is public."
                  onRetry={() => {
                    setStatus("idle");
                    setError(null);
                  }}
                />
              </div>
            ) : null}
          </Card>

          {related.length ? (
            <Card className="p-5">
              <div className="text-[13px] font-medium text-white">More from this profile</div>
              <div className="mt-3 space-y-2">
                {related.map((record) => (
                  <Link
                    key={record.id}
                    to={`/attestations/${record.id}`}
                    className="group flex items-center justify-between gap-3 rounded-lg border border-line/60 px-3 py-2.5 transition-colors hover:border-[#263a4b]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[11.5px] text-slate-300 group-hover:text-white">
                        {record.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[9.5px] text-slate-600">
                        <Clock className="size-2.5" />
                        {formatDate(record.createdAt)}
                        <StatusPill status={record.status} />
                      </div>
                    </div>
                    <CheckCircle2 className="size-3.5 shrink-0 text-mint/60" />
                  </Link>
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/60 bg-white/[0.015] px-4 py-3 text-[10.5px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <UserRound className="size-3 text-mint/70" />
          Attestation records are public and permanent. Revocation does not delete history.
        </span>
        <span className="font-mono">
          <Copy className="mr-1 inline size-3" />
          {attestation.id}
        </span>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Revoke this attestation?"
        description="This action is written to the realm and cannot be undone."
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-line/70 bg-[#080f17] p-3.5">
            <div className="text-[12px] font-medium text-white">{attestation.title}</div>
            <div className="mt-1 text-[11px] text-slate-500">
              {attestation.id} · {meta.points} points will be removed from the recipient score.
            </div>
          </div>
          <InlineNotice tone="warning">
            The record will remain publicly visible with revoked status. Reputation will update as
            soon as the transaction is included.
          </InlineNotice>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => void revoke()}
              loading={status === "pending"}
            >
              Confirm revocation
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
}

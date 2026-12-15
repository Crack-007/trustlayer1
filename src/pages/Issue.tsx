import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  FileCheck2,
  Fingerprint,
  Link2,
  Plus,
  ShieldCheck,
  ShieldX,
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
  Field,
  InlineNotice,
  Input,
  Textarea,
  TxFeedback,
} from "../components/ui";
import { callRealm } from "../lib/gno";
import {
  CATEGORIES,
  CATEGORY_ORDER,
  isValidAddress,
  reputationOf,
  shortAddress,
} from "../lib/reputation";
import type { CategoryId } from "../types";
import { cn } from "../utils/cn";

export default function Issue() {
  const { dataset, wallet, realm, isIssuer, refresh, pushToast } = useApp();
  const connected = wallet.status === "connected" && wallet.account !== null;
  const chainReady = realm.state === "available";
  const authorized = isIssuer;

  const [recipient, setRecipient] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<CategoryId>("project");
  const [evidence, setEvidence] = useState("");
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resolved = useMemo(() => {
    const needle = recipient.trim().replace(/^@/, "").toLowerCase();
    if (!needle) return undefined;
    return (
      dataset.profiles.find((p) => p.address.toLowerCase() === needle) ??
      dataset.profiles.find((p) => p.username.toLowerCase() === needle)
    );
  }, [recipient, dataset.profiles]);

  const recipientError = recipient.trim()
    ? resolved
      ? null
      : isValidAddress(recipient.trim())
        ? null
        : "Enter a valid g1… address or a registered username."
    : touched
      ? "A recipient is required."
      : null;

  const titleError = !title.trim()
    ? touched
      ? "A contribution title is required."
      : null
    : title.trim().length < 8
      ? "Use at least 8 characters to describe the work."
      : title.length > 120
        ? "Keep the title under 120 characters."
        : null;

  const descriptionError = !description.trim()
    ? touched
      ? "Describe what was verified."
      : null
    : description.trim().length < 30
      ? "Add at least 30 characters of verifiable context."
      : description.length > 1000
        ? "Keep the description under 1,000 characters."
        : null;

  const evidenceError = evidence.trim()
    ? /^https?:\/\/[^\s]+$/i.test(evidence.trim())
      ? null
      : "Use a full https:// URL for the evidence reference."
    : null;

  const isValid = !recipientError && !titleError && !descriptionError && !evidenceError;
  const points = CATEGORIES[category].points;
  const currentReputation = resolved
    ? reputationOf(dataset.attestations.filter((a) => a.recipient === resolved.address))
    : null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (!isValid) return;
    if (!connected) {
      pushToast({ kind: "error", title: "Wallet required", detail: "Connect an authorized issuer wallet." });
      return;
    }
    if (!authorized) {
      pushToast({
        kind: "error",
        title: "Not an authorized issuer",
        detail: "The realm will reject this call from an unauthorized wallet.",
      });
      return;
    }
    if (!chainReady) {
      pushToast({
        kind: "error",
        title: "Realm unavailable",
        detail: "Issuance requires the deployed Onyx realm.",
      });
      return;
    }

    setStatus("pending");
    setError(null);
    setTxHash(null);
    try {
      const result = await callRealm({
        func: "IssueAttestation",
        args: [
          resolved?.address ?? recipient.trim(),
          title.trim(),
          description.trim(),
          category,
          evidence.trim(),
        ],
        gasWanted: 3_000_000,
        gasFee: 4000,
      });
      setTxHash(result.hash ?? null);
      setStatus("success");
      pushToast({
        kind: "success",
        title: "Attestation submitted",
        detail: `${CATEGORIES[category].short} · +${points} points to @${resolved?.username ?? "recipient"}`,
      });
      await refresh();
      setTitle("");
      setDescription("");
      setEvidence("");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Transaction failed.";
      setError(message);
      setStatus("error");
      pushToast({ kind: "error", title: "Issuance failed", detail: message });
    }
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Issuer tools"
        title="Issue a verified attestation"
        description="Attest to a specific contribution with a category and optional evidence. The realm records the caller as the issuer."
        actions={<DataModeBadge />}
      />

      {!authorized ? (
        <InlineNotice
          tone={connected ? "warning" : "info"}
          title={
            connected
              ? "This wallet is not in the issuer registry"
              : "Connect an authorized issuer wallet"
          }
          action={
            connected ? (
              <Link to="/issuer">
                <Button size="sm" variant="secondary">
                  Issuer console
                </Button>
              </Link>
            ) : (
              <Link to="/connect">
                <Button size="sm" variant="secondary">
                  Connect wallet
                </Button>
              </Link>
            )
          }
        >
          {connected
            ? "Authorization is checked inside the realm against the administrator-controlled registry. A modified frontend cannot bypass it."
            : "In preview mode you can complete the form, but no transaction can be broadcast. Only registry-authorized issuers may create attestations."}
        </InlineNotice>
      ) : (
        <InlineNotice tone="success" title="Issuer authorization verified">
          Connected wallet {shortAddress(wallet.account?.address ?? "", 12, 8)} is an authorized
          issuer. The realm will attribute this attestation to the transaction caller.
        </InlineNotice>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.35fr_0.85fr]">
        <form onSubmit={submit} className="space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b border-line/70 pb-4">
              <span className="flex size-7 items-center justify-center rounded-lg border border-line bg-white/[0.03] text-slate-400">
                <FileCheck2 className="size-3.5" />
              </span>
              <div>
                <h2 className="text-[13px] font-medium text-white">Contribution record</h2>
                <p className="text-[11px] text-slate-500">
                  Fields marked required are validated before signing.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              <Field
                label="Recipient"
                required
                htmlFor="recipient"
                hint="Address or @username"
                error={touched ? recipientError : null}
              >
                <Input
                  id="recipient"
                  value={recipient}
                  onChange={(event) => setRecipient(event.target.value)}
                  placeholder="g1… or @username"
                  className="font-mono text-[12.5px]"
                  list="profile-usernames"
                />
                <datalist id="profile-usernames">
                  {dataset.profiles.map((profile) => (
                    <option key={profile.address} value={`@${profile.username}`}>
                      {profile.address}
                    </option>
                  ))}
                </datalist>
                {resolved ? (
                  <div className="mt-2 flex items-center gap-2.5 rounded-lg border border-mint/20 bg-mint/[0.035] p-2.5">
                    <Avatar address={resolved.address} username={resolved.username} size="xs" verified />
                    <div className="min-w-0">
                      <div className="truncate text-[11.5px] text-slate-200">@{resolved.username}</div>
                      <div className="truncate font-mono text-[9.5px] text-slate-500">
                        {resolved.address}
                      </div>
                    </div>
                    <CheckCircle2 className="ml-auto size-3.5 shrink-0 text-mint" />
                  </div>
                ) : recipient.trim() && isValidAddress(recipient.trim()) ? (
                  <div className="mt-2 flex items-center gap-2 rounded-lg border border-line/70 bg-white/[0.02] px-2.5 py-2 text-[10.5px] text-slate-500">
                    <Fingerprint className="size-3 text-slate-600" />
                    Valid address format. Profile will resolve on-chain at read time.
                  </div>
                ) : null}
              </Field>

              <Field
                label="Contribution title"
                required
                htmlFor="title"
                hint={`${title.length}/120`}
                error={touched ? titleError : null}
              >
                <Input
                  id="title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value.slice(0, 120))}
                  placeholder="e.g. Shipped the realm storage refactor"
                  maxLength={120}
                />
              </Field>

              <Field
                label="Description"
                required
                htmlFor="description"
                hint={`${description.length}/1000`}
                error={touched ? descriptionError : null}
              >
                <Textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value.slice(0, 1000))}
                  placeholder="What was delivered, how was it reviewed, and what makes it verifiable?"
                  maxLength={1000}
                  className="min-h-[130px]"
                />
              </Field>

              <Field
                label="Category"
                required
                hint="Fixed protocol weight"
                error={null}
              >
                <div className="grid gap-2 sm:grid-cols-2">
                  {CATEGORY_ORDER.map((id) => {
                    const meta = CATEGORIES[id];
                    const selected = category === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setCategory(id)}
                        className={cn(
                          "flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
                          selected
                            ? "border-mint/40 bg-mint/[0.06]"
                            : "border-line bg-[#080f17] hover:border-[#263a4b]",
                        )}
                      >
                        <span className="flex items-center gap-2 text-[11.5px] text-slate-200">
                          <span className="size-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                          {meta.short}
                        </span>
                        <span
                          className="font-mono text-[10.5px]"
                          style={{ color: selected ? "#3ee0a8" : "#64748b" }}
                        >
                          +{meta.points}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="pt-1 text-[10.5px] leading-relaxed text-slate-500">
                  {CATEGORIES[category].description}
                </p>
              </Field>

              <Field
                label="Evidence reference"
                htmlFor="evidence"
                hint="Optional · https://"
                error={touched ? evidenceError : null}
              >
                <div className="relative">
                  <Link2 className="pointer-events-none absolute left-3.5 top-1/2 size-3.5 -translate-y-1/2 text-slate-600" />
                  <Input
                    id="evidence"
                    value={evidence}
                    onChange={(event) => setEvidence(event.target.value)}
                    placeholder="https://gno.land/r/…"
                    className="pl-9 font-mono text-[11.5px]"
                    maxLength={512}
                  />
                </div>
              </Field>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-5">
              <div className="flex items-center gap-2 text-[10.5px] text-slate-500">
                <ShieldCheck className="size-3.5 text-mint/70" />
                Issuer is the transaction caller, never a UI field.
              </div>
              <Button
                type="submit"
                size="sm"
                disabled={!isValid || !connected || !authorized || !chainReady}
                loading={status === "pending"}
                icon={<Plus className="size-3.5" />}
              >
                {status === "pending"
                  ? "Waiting for signature…"
                  : !connected
                    ? "Connect wallet"
                    : !authorized
                      ? "Issuer not authorized"
                      : !chainReady
                        ? "Realm unavailable"
                        : "Sign & issue attestation"}
              </Button>
            </div>
          </Card>

          {status !== "idle" ? (
            <TxFeedback
              status={status}
              hash={txHash}
              error={error}
              successTitle="Attestation accepted"
              successDetail="The record is now readable on the recipient's public profile and contributing to their score."
              onRetry={() => {
                setStatus("idle");
                setError(null);
              }}
            />
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line/70 bg-[#080f17] p-4">
              <div className="flex items-center gap-2 text-[11.5px] font-medium text-slate-300">
                <BadgeCheck className="size-3.5 text-mint" /> Permissioned issuance
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                Only addresses in the administrator-controlled issuer registry may call{" "}
                <span className="font-mono text-slate-400">IssueAttestation</span>. Unauthorized
                callers are rejected by the realm.
              </p>
            </div>
            <div className="rounded-xl border border-line/70 bg-[#080f17] p-4">
              <div className="flex items-center gap-2 text-[11.5px] font-medium text-slate-300">
                <ShieldX className="size-3.5 text-slate-500" /> Revocation rules
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                Only the original issuer or the protocol administrator may revoke. Revoked records
                remain visible but stop contributing points.
              </p>
            </div>
          </div>
        </form>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-[13px] font-medium text-white">Record preview</div>
              <Badge tone="violet">Not yet signed</Badge>
            </div>
            <div className="mt-4 rounded-xl border border-line/80 bg-[#070d14] p-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <CategoryPill category={category} withPoints />
                <Badge tone="mint" dot>
                  Active
                </Badge>
              </div>
              <h3 className="mt-2.5 text-[13px] font-medium leading-snug text-slate-100">
                {title || "Your contribution title"}
              </h3>
              <p className="mt-1.5 line-clamp-4 text-[11px] leading-relaxed text-slate-500">
                {description || "A description of the verified work will appear here."}
              </p>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/60 pt-2.5 text-[10px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="flex size-5 items-center justify-center rounded bg-mint/10 text-mint">
                    <ShieldCheck className="size-2.5" />
                  </span>
                  {wallet.account ? shortAddress(wallet.account.address, 10, 6) : "Issuer wallet"}
                </span>
                <span className="font-mono text-slate-600">
                  {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[10px] text-slate-500">
              <Sparkles className="size-3 text-mint/70" />
              Unique attestation ID and timestamp are assigned by the realm.
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-[13px] font-medium text-white">Score impact</div>
              <span className="font-mono text-[10.5px] text-slate-500">+{points} pts</span>
            </div>
            {resolved && currentReputation ? (
              <div className="mt-3">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="text-slate-500">Current score</span>
                  <span className="font-mono text-slate-200">{currentReputation.total}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11.5px]">
                  <span className="text-slate-500">After issuance</span>
                  <span className="font-mono text-mint">
                    {currentReputation.total + points}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-1.5">
                  {CATEGORY_ORDER.map((id) => (
                    <div
                      key={id}
                      className="h-6 flex-1 rounded-sm"
                      style={{
                        backgroundColor:
                          id === category ? CATEGORIES[id].color : CATEGORIES[id].soft,
                      }}
                      title={`${CATEGORIES[id].short}: ${currentReputation.breakdown[id]} pts`}
                    />
                  ))}
                </div>
                <div className="mt-2 text-[10px] leading-relaxed text-slate-500">
                  Only valid records count. If this attestation is later revoked, the{" "}
                  {points} points are removed again.
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-lg border border-dashed border-line px-3 py-5 text-center text-[11px] text-slate-500">
                Resolve a recipient to preview the resulting score.
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="text-[13px] font-medium text-white">Transaction checklist</div>
            <div className="mt-3 space-y-2.5">
              {[
                { label: "Recipient resolved", ok: Boolean(resolved) || (isValidAddress(recipient) && Boolean(recipient)) },
                { label: "Title & description valid", ok: !titleError && !descriptionError },
                { label: "Category weight fixed", ok: true },
                { label: "Wallet connected", ok: connected },
                { label: "Issuer authorized", ok: authorized },
                { label: "Realm readable on Onyx", ok: chainReady },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 text-[11px]">
                  <span className="text-slate-500">{row.label}</span>
                  <span className={row.ok ? "text-mint" : "text-slate-600"}>
                    {row.ok ? <CheckCircle2 className="size-3.5" /> : <Wallet className="size-3.5" />}
                  </span>
                </div>
              ))}
            </div>
            {!chainReady ? (
              <div className="mt-3">
                <Link to="/docs#deployment" className="inline-flex items-center gap-1 text-[10.5px] text-mint">
                  Deploy the realm to enable signing <ArrowUpRight className="size-3" />
                </Link>
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Compass,
  Fingerprint,
  Globe2,
  KeyRound,
  PlayCircle,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wallet,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AppShell, PageHeader } from "../components/layout";
import {
  Badge,
  Button,
  Card,
  DataModeBadge,
  InlineNotice,
  Input,
  SectionLabel,
} from "../components/ui";
import { Avatar } from "../components/ui";
import { resolveQuery } from "../data/preview";
import { ONYX_CHAIN_ID, ONYX_GNOWEB, ONYX_RPC, REALM_PATH } from "../lib/gno";
import { formatDate, shortAddress } from "../lib/reputation";

const commands = {
  deploy: `# Deploy the realm (run once, as the admin key)
gnokey maketx addpkg \\
  -pkgdir ./gno/trustlayer \\
  -pkgpath "${REALM_PATH}" \\
  -gas-fee 1000000ugnot \\
  -gas-wanted 60000000 \\
  -chainid ${ONYX_CHAIN_ID} \\
  -remote ${ONYX_RPC} \\
  admin`,
  register: `# Register the recipient profile (signer becomes the owner)
gnokey maketx call \\
  -pkgpath "${REALM_PATH}" \\
  -func "RegisterProfile" \\
  -args "mira" \\
  -args "Protocol engineer building verifiable reputation infrastructure." \\
  -args "Gno, React, Developer education" \\
  -args "Berlin, DE" \\
  -gas-fee 4000ugnot -gas-wanted 3000000 \\
  -chainid ${ONYX_CHAIN_ID} -remote ${ONYX_RPC} \\
  recipient`,
  authorize: `# Authorize an issuer (administrator only)
gnokey maketx call \\
  -pkgpath "${REALM_PATH}" \\
  -func "AuthorizeIssuer" \\
  -args "g1<issuer-address>" \\
  -gas-fee 4000ugnot -gas-wanted 2000000 \\
  -chainid ${ONYX_CHAIN_ID} -remote ${ONYX_RPC} \\
  admin`,
  issue: `# Issue an attestation (authorized issuer only)
gnokey maketx call \\
  -pkgpath "${REALM_PATH}" \\
  -func "IssueAttestation" \\
  -args "g1<recipient-address>" \\
  -args "Shipped the TrustLayer explorer" \\
  -args "Designed and delivered the public explorer, including verification views." \\
  -args "project" \\
  -args "https://gno.land" \\
  -gas-fee 4000ugnot -gas-wanted 3000000 \\
  -chainid ${ONYX_CHAIN_ID} -remote ${ONYX_RPC} \\
  issuer`,
  revoke: `# Revoke an attestation (original issuer or administrator)
gnokey maketx call \\
  -pkgpath "${REALM_PATH}" \\
  -func "RevokeAttestation" \\
  -args "att_<attestation-id>" \\
  -gas-fee 4000ugnot -gas-wanted 2000000 \\
  -chainid ${ONYX_CHAIN_ID} -remote ${ONYX_RPC} \\
  issuer`,
};

type CommandKey = keyof typeof commands;

export default function Demo() {
  const { dataset, mode, network, realm, wallet, detectWallet, refresh, pushToast } = useApp();
  const [identity, setIdentity] = useState("");
  const [tab, setTab] = useState<CommandKey>("deploy");
  const [copied, setCopied] = useState<string | null>(null);
  const navigate = useNavigate();

  const resolved = useMemo(
    () => (identity.trim() ? resolveQuery(dataset.profiles, identity) : undefined),
    [identity, dataset.profiles],
  );

  const steps = [
    {
      title: "Realm deployed on Onyx",
      done: realm.state === "available",
      detail:
        realm.state === "available"
          ? `Readable at ${REALM_PATH}`
          : "The realm is not deployed at the configured path yet.",
    },
    {
      title: "Live data is being read",
      done: mode === "chain",
      detail:
        mode === "chain"
          ? "The explorer and profiles are reading the deployed realm."
          : "Currently showing the clearly-labelled preview dataset.",
    },
    {
      title: "Profiles indexed",
      done: dataset.profiles.length > 0,
      detail: `${dataset.profiles.length} profile(s) available in the current dataset.`,
    },
    {
      title: "Issuer registry readable",
      done: dataset.issuers.length > 0,
      detail: `${dataset.issuers.length} authorized issuer(s) indexed.`,
    },
    {
      title: "Wallet connected",
      done: wallet.status === "connected",
      detail:
        wallet.status === "connected"
          ? "Adena is connected and can sign TrustLayer calls."
          : "Optional for read-only verification. Required for in-app signing.",
    },
  ];

  const copy = (key: string, value: string) => {
    void navigator.clipboard.writeText(value);
    setCopied(key);
    window.setTimeout(() => setCopied(null), 1600);
  };

  return (
    <AppShell>
      <PageHeader
        eyebrow="Guided live demo"
        title="Run TrustLayer on Onyx"
        description="A no-wallet path to a real Onyx demo: deploy the realm with gnokey, then inspect profiles and attestations through the public RPC. Use Adena for in-app signing when it is available."
        actions={
          <>
            <DataModeBadge />
            <Link to="/explorer">
              <Button size="sm" variant="secondary" iconRight={<ArrowUpRight className="size-3.5" />}>
                Open explorer
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Onyx RPC",
            value: network.reachable ? "Online" : "Offline",
            hint: network.height ? `Block #${Number(network.height).toLocaleString()}` : "Public endpoint",
            ok: network.reachable,
            icon: Globe2,
          },
          {
            label: "Realm",
            value: realm.state === "available" ? "Readable" : "Not deployed",
            hint: REALM_PATH,
            ok: realm.state === "available",
            icon: Compass,
          },
          {
            label: "Data source",
            value: mode === "chain" ? "On-chain" : "Preview",
            hint: mode === "chain" ? "Live realm read" : "Sample dataset",
            ok: mode === "chain",
            icon: DatabaseIcon,
          },
          {
            label: "Wallet",
            value: wallet.status === "connected" ? "Connected" : "Not connected",
            hint: wallet.status === "connected" ? wallet.account?.chainId : "Optional for reads",
            ok: wallet.status === "connected",
            icon: Wallet,
          },
        ].map((item) => (
          <Card key={item.label} className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-[9.5px] uppercase tracking-[0.13em] text-slate-500">
                {item.label}
              </span>
              <item.icon className={`size-3.5 ${item.ok ? "text-mint" : "text-slate-600"}`} />
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[14px] font-medium text-white">
              <span className={`size-1.5 rounded-full ${item.ok ? "bg-mint" : "bg-amber"}`} />
              {item.value}
            </div>
            <div className="mt-1 truncate text-[10.5px] text-slate-500" title={item.hint}>
              {item.hint}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-mint/20 bg-mint/[0.06] text-mint">
                <Sparkles className="size-4" />
              </span>
              <div>
                <h2 className="text-[14px] font-medium text-white">Read-only demo identity</h2>
                <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
                  Paste a wallet address or username. This is a public lookup — no signature, no
                  seed phrase and no wallet connection required.
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Input
                value={identity}
                onChange={(event) => setIdentity(event.target.value)}
                placeholder="g1… or @username"
                className="font-mono text-[12px] sm:flex-1"
                onKeyDown={(event) => {
                  if (event.key === "Enter" && identity.trim()) {
                    navigate(
                      resolved
                        ? `/profile/${resolved.address}`
                        : `/explorer?q=${encodeURIComponent(identity.trim())}`,
                    );
                  }
                }}
              />
              <Button
                size="md"
                onClick={() => {
                  if (!identity.trim()) return;
                  navigate(
                    resolved
                      ? `/profile/${resolved.address}`
                      : `/explorer?q=${encodeURIComponent(identity.trim())}`,
                  );
                }}
                iconRight={<ArrowRight className="size-3.5" />}
              >
                Inspect identity
              </Button>
            </div>
            {identity.trim() ? (
              resolved ? (
                <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-mint/20 bg-mint/[0.035] p-2.5">
                  <Avatar address={resolved.address} username={resolved.username} size="xs" verified />
                  <div className="min-w-0">
                    <div className="truncate text-[11.5px] text-slate-200">@{resolved.username}</div>
                    <div className="truncate font-mono text-[9.5px] text-slate-500">
                      {resolved.address}
                    </div>
                  </div>
                  <Link to={`/profile/${resolved.address}`} className="ml-auto shrink-0 text-mint">
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="mt-3 rounded-lg border border-line/70 px-3 py-2 text-[10.5px] text-slate-500">
                  Not in the current dataset. The explorer will search the live registry if the
                  realm is deployed.
                </div>
              )
            ) : null}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {dataset.profiles.slice(0, 4).map((profile) => (
                <button
                  key={profile.address}
                  type="button"
                  onClick={() => setIdentity(`@${profile.username}`)}
                  className="rounded-md border border-line bg-white/[0.02] px-2 py-1 font-mono text-[9.5px] text-slate-400 hover:border-mint/30 hover:text-mint"
                >
                  @{profile.username}
                </button>
              ))}
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-[13px] font-medium text-white">
                  <Terminal className="size-4 text-slate-500" /> gnokey command path
                </div>
                <div className="mt-1 text-[10.5px] text-slate-500">
                  Use these commands when Adena is unavailable. Replace the placeholder addresses.
                </div>
              </div>
              <Badge tone="violet">No wallet needed</Badge>
            </div>
            <div className="flex flex-wrap gap-1 border-b border-line/70 px-4 pt-3">
              {(Object.keys(commands) as CommandKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`rounded-t-md border-b px-2.5 py-2 text-[10.5px] capitalize transition-colors ${
                    tab === key
                      ? "border-mint text-white"
                      : "border-transparent text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
            <div className="p-4">
              <div className="overflow-hidden rounded-xl border border-line bg-[#070d14]">
                <div className="flex items-center justify-between border-b border-line/70 px-3 py-2">
                  <span className="font-mono text-[10px] text-slate-500">{tab}</span>
                  <button
                    type="button"
                    onClick={() => copy(tab, commands[tab])}
                    className="inline-flex items-center gap-1 rounded border border-line px-1.5 py-1 text-[9.5px] text-slate-400 hover:text-white"
                  >
                    {copied === tab ? <Check className="size-2.5 text-mint" /> : <ClipboardCopy className="size-2.5" />}
                    {copied === tab ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="overflow-x-auto p-3.5 font-mono text-[10px] leading-relaxed text-slate-300">
                  <code>{commands[tab]}</code>
                </pre>
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
                The signer of each call is the caller identity inside the realm. Do not pass an
                address as a trusted identity.
              </p>
            </div>
          </Card>

          <Card className="p-5">
            <SectionLabel>Demo readiness</SectionLabel>
            <div className="mt-4 space-y-3">
              {steps.map((step) => (
                <div key={step.title} className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border ${
                      step.done
                        ? "border-mint/30 bg-mint/10 text-mint"
                        : "border-line bg-white/[0.02] text-slate-500"
                    }`}
                  >
                    {step.done ? <CheckCircle2 className="size-3" /> : <PlayCircle className="size-3" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-medium text-slate-200">{step.title}</span>
                      <span className={`text-[9.5px] ${step.done ? "text-mint" : "text-slate-500"}`}>
                        {step.done ? "Ready" : "Pending"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-slate-500">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <SectionLabel>Environment</SectionLabel>
              <button
                type="button"
                onClick={() => {
                  void refresh();
                  pushToast({ kind: "info", title: "Refreshing realm state" });
                }}
                className="inline-flex items-center gap-1 text-[10.5px] text-slate-500 hover:text-white"
              >
                <RefreshCw className="size-3" /> Refresh
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {[
                { label: "Chain", value: ONYX_CHAIN_ID },
                { label: "RPC", value: ONYX_RPC },
                { label: "Realm path", value: REALM_PATH },
                { label: "Data source", value: mode === "chain" ? "On-chain" : "Preview" },
                { label: "Admin address", value: realm.adminAddress ?? "Not exposed" },
                { label: "Profiles", value: String(dataset.profiles.length) },
                { label: "Attestations", value: String(dataset.stats.active) },
                { label: "Last read", value: realm.fetchedAt ? formatDate(realm.fetchedAt) : "—" },
              ].map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-3">
                  <span className="shrink-0 text-[10.5px] text-slate-500">{row.label}</span>
                  <span className="max-w-[62%] break-all text-right font-mono text-[9.5px] text-slate-300">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
            <a
              href={ONYX_GNOWEB}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[11px] text-slate-300 hover:border-mint/30 hover:text-mint"
            >
              Open Onyx gnoweb <ArrowUpRight className="size-3" />
            </a>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <KeyRound className="size-4 text-slate-500" />
              <div className="text-[13px] font-medium text-white">Wallet detection</div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              Adena can inject after the page loads. Recheck detection, then approve the site in the
              extension. In-app signing is optional for this demo path.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                icon={<RefreshCw className="size-3.5" />}
                onClick={() => {
                  const found = detectWallet();
                  pushToast(
                    found
                      ? { kind: "success", title: `${found} detected` }
                      : {
                          kind: "error",
                          title: "Wallet not detected",
                          detail: "Open in a top-level Chromium tab and allow Adena site access.",
                        },
                  );
                }}
              >
                Recheck wallet
              </Button>
              <Link to="/connect">
                <Button size="sm" variant="ghost">
                  Connection guide
                </Button>
              </Link>
            </div>
          </Card>

          {mode !== "chain" ? (
            <InlineNotice tone="warning" title="Preview dataset active">
              The Onyx RPC may be online, but the realm is not readable at the configured path.
              Deploy it with the gnokey command, set <span className="font-mono">VITE_TRUSTLAYER_REALM</span>,
              then rebuild. Until then, the app labels all data as preview.
            </InlineNotice>
          ) : (
            <InlineNotice tone="success" title="Live realm connected">
              Profiles, attestations and scores are being read from the deployed realm. Revoked
              records remain visible but are excluded from reputation.
            </InlineNotice>
          )}

          <Card className="p-5">
            <SectionLabel>Next actions</SectionLabel>
            <div className="mt-3 space-y-2">
              {[
                { label: "Inspect the public explorer", to: "/explorer", icon: Compass },
                { label: "Verify an attestation", to: "/verify", icon: ScanSearch },
                { label: "Issue from the console", to: "/issuer", icon: BadgeCheck },
                { label: "Read the protocol docs", to: "/docs", icon: ShieldCheck },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group flex items-center justify-between gap-3 rounded-lg border border-line/60 px-3 py-2.5 text-[11.5px] text-slate-300 transition-colors hover:border-mint/25 hover:text-white"
                >
                  <span className="inline-flex items-center gap-2">
                    <item.icon className="size-3.5 text-slate-500 group-hover:text-mint" />
                    {item.label}
                  </span>
                  <ArrowUpRight className="size-3 text-slate-600 group-hover:text-mint" />
                </Link>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-600">
              <Fingerprint className="size-3" />
              {wallet.account ? shortAddress(wallet.account.address, 10, 6) : "No wallet connected"}
            </div>
          </Card>

          <div className="flex items-start gap-2 rounded-xl border border-line/60 bg-white/[0.015] px-4 py-3 text-[10.5px] leading-relaxed text-slate-500">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-mint/70" />
            No transaction is simulated. The CLI path writes real transactions; the preview
            dataset is always labelled.
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function DatabaseIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
      <path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
    </svg>
  );
}

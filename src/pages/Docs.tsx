import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Check,
  Code2,
  Copy,
  Database,
  ExternalLink,
  Fingerprint,
  KeyRound,
  Layers3,
  LockKeyhole,
  Network,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wallet,
} from "lucide-react";
import { PublicLayout } from "../components/layout";
import { Badge, Button } from "../components/ui";
import { CATEGORIES, CATEGORY_ORDER } from "../lib/reputation";
import { ADENA_URL, FAUCET_URL, ONYX_GNOWEB, ONYX_RPC, REALM_PATH } from "../lib/gno";

const toc = [
  { id: "overview", label: "Overview" },
  { id: "how-it-works", label: "How it works" },
  { id: "reputation", label: "Reputation engine" },
  { id: "contract-api", label: "Realm API" },
  { id: "security", label: "Security model" },
  { id: "issuers", label: "Issuer lifecycle" },
  { id: "verification", label: "Verification" },
  { id: "deployment", label: "Deployment" },
  { id: "integration", label: "Frontend integration" },
  { id: "demo", label: "Demo flow" },
  { id: "faq", label: "FAQ" },
];

const apiRows = [
  {
    name: "RegisterProfile(username, bio, skills, location)",
    access: "Any wallet",
    description: "Creates a profile keyed to the transaction caller. Rejects duplicate usernames and an existing profile for that caller.",
  },
  {
    name: "UpdateProfile(username, bio, skills, location)",
    access: "Profile owner",
    description: "Updates metadata for the caller's profile. Caller identity comes from the realm, not a UI argument.",
  },
  {
    name: "AuthorizeIssuer(address)",
    access: "Administrator",
    description: "Adds an address to the issuer registry. Rejects invalid addresses, the zero address, and duplicates.",
  },
  {
    name: "RevokeIssuer(address)",
    access: "Administrator",
    description: "Removes an address from the registry. Future IssueAttestation and RevokeAttestation calls from it fail.",
  },
  {
    name: "IssueAttestation(recipient, title, description, category, evidence)",
    access: "Authorized issuer",
    description: "Writes an active attestation with a unique ID, timestamp, caller identity and computed category weight.",
  },
  {
    name: "RevokeAttestation(id)",
    access: "Original issuer or admin",
    description: "Marks a record revoked. The record remains readable but is excluded from all reputation totals.",
  },
  {
    name: "ProfileOf(address) / AttestationOf(id)",
    access: "Public read",
    description: "Read-only projections used by the frontend and by anyone verifying a record independently.",
  },
  {
    name: "ReputationOf(address) / CategoryPoints(category)",
    access: "Public read",
    description: "Reputation is computed from active attestations only, using fixed category weights.",
  },
];

const demoSteps = [
  {
    title: "Connect a wallet",
    body: "Install Adena, connect on Onyx (onyx-1), and approve the GnoConnect session. Your address is the identity anchor.",
    icon: Wallet,
  },
  {
    title: "Register a profile",
    body: "Choose a unique username and write a short biography. The realm binds the profile to the transaction caller.",
    icon: Fingerprint,
  },
  {
    title: "Authorize an issuer",
    body: "The administrator adds an issuer address. Authorization is a realm permission, not a frontend toggle.",
    icon: KeyRound,
  },
  {
    title: "Issue a contribution",
    body: "The issuer signs an attestation with recipient, title, category, description and optional evidence.",
    icon: BadgeCheck,
  },
  {
    title: "Verify the record",
    body: "Anyone resolves the attestation ID or profile, confirms the issuer and checks the revocation state.",
    icon: ScanSearch,
  },
  {
    title: "Revoke and recompute",
    body: "The original issuer or admin revokes the record. It stays public but stops contributing points.",
    icon: ShieldCheck,
  },
];

export default function Docs() {
  return (
    <PublicLayout>
      <div className="relative overflow-hidden border-b border-line">
        <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(62,224,168,0.10),transparent)] blur-2xl" />
        <div className="relative mx-auto max-w-[1240px] px-5 pb-12 pt-28 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="mint" dot>
              Documentation
            </Badge>
            <Badge tone="violet">v1.0.0</Badge>
            <Badge tone="neutral">Onyx · onyx-1</Badge>
          </div>
          <h1 className="mt-5 max-w-3xl text-[34px] leading-[1.05] font-medium tracking-[-0.04em] text-white sm:text-[46px]">
            TrustLayer protocol{" "}
            <span className="font-display italic text-gradient-mint">documentation.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-slate-400">
            A decentralized reputation and verified contribution protocol built natively in Gno.
            Profiles, issuers, attestations and reputation weights all live in a single realm on
            Gno.land.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/docs#deployment">
              <Button size="sm" icon={<Terminal className="size-3.5" />}>
                Deploy the realm
              </Button>
            </Link>
            <Link to="/docs#contract-api">
              <Button size="sm" variant="secondary" icon={<Code2 className="size-3.5" />}>
                Realm API
              </Button>
            </Link>
            <Link to="/verify">
              <Button size="sm" variant="ghost" iconRight={<ArrowUpRight className="size-3.5" />}>
                Verify a record
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14">
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <div className="text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500">
                On this page
              </div>
              <nav className="mt-3 space-y-0.5 border-l border-line">
                {toc.map((item) => (
                  <Link
                    key={item.id}
                    to={`/docs#${item.id}`}
                    className="block border-l border-transparent py-1.5 pl-3 text-[11.5px] text-slate-500 transition-colors hover:border-mint/40 hover:text-slate-200"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-6 rounded-xl border border-line/70 bg-[#080f17] p-3">
                <div className="text-[9.5px] uppercase tracking-[0.13em] text-slate-600">
                  Network
                </div>
                <div className="mt-1.5 font-mono text-[10px] text-slate-400">onyx-1</div>
                <div className="mt-1 break-all font-mono text-[9px] text-slate-600">{ONYX_RPC}</div>
                <a
                  href={ONYX_GNOWEB}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[10px] text-mint"
                >
                  gnoweb <ExternalLink className="size-2.5" />
                </a>
              </div>
            </div>
          </aside>

          <div className="min-w-0 space-y-14">
            <section id="overview" className="scroll-mt-24">
              <DocHeading
                eyebrow="01"
                title="Overview"
                icon={<Layers3 className="size-4" />}
              />
              <p className="mt-3 text-[13.5px] leading-relaxed text-slate-400">
                TrustLayer turns verified contributions into portable, publicly verifiable
                credentials. A wallet address is the canonical identity. Authorized issuers write
                attestations. The protocol derives reputation from valid records using transparent
                category weights. Anyone can inspect the result.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Fingerprint, title: "Wallet-native", body: "No accounts, passwords or custodial identity." },
                  { icon: BadgeCheck, title: "Permissioned writes", body: "Only registry issuers can create records." },
                  { icon: Database, title: "On-chain state", body: "Profiles, issuers and attestations live in realm storage." },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl border border-line bg-[#0a121b] p-4">
                    <item.icon className="size-4 text-mint" />
                    <div className="mt-2.5 text-[12.5px] font-medium text-white">{item.title}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{item.body}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-amber/20 bg-amber/[0.035] px-4 py-3 text-[11.5px] leading-relaxed text-slate-400">
                <span className="font-medium text-amber">Honest data states.</span> The hosted demo
                shows a clearly-labelled preview dataset when the realm is not deployed. It never
                presents a simulated transaction as a confirmed on-chain result.
              </div>
            </section>

            <section id="how-it-works" className="scroll-mt-24">
              <DocHeading eyebrow="02" title="How it works" icon={<Sparkles className="size-4" />} />
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {[
                  { title: "Identity", body: "A wallet registers a profile. The caller address becomes the owner; a supplied address cannot impersonate another wallet." },
                  { title: "Attestation", body: "An authorized issuer signs a record containing recipient, title, description, category, evidence and timestamp." },
                  { title: "Reputation", body: "The score is the sum of fixed weights for active attestations. Revoked records contribute zero." },
                  { title: "Verification", body: "Anyone reads the realm to confirm issuer authority, record status and the resulting score." },
                ].map((item, index) => (
                  <div key={item.title} className="flex items-start gap-3 rounded-xl border border-line bg-[#0a121b] p-4">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-mint/25 bg-mint/[0.07] font-mono text-[9px] text-mint">
                      {index + 1}
                    </span>
                    <div>
                      <div className="text-[12.5px] font-medium text-white">{item.title}</div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section id="reputation" className="scroll-mt-24">
              <DocHeading eyebrow="03" title="Reputation engine" icon={<Layers3 className="size-4" />} />
              <p className="mt-3 text-[13.5px] leading-relaxed text-slate-400">
                Reputation is a pure function of active attestations. There is no oracle, no
                off-chain score service and no frontend mutation path. The weights below are
                mirrored in the Gno realm.
              </p>
              <div className="mt-4 overflow-hidden rounded-xl border border-line">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-line bg-[#080f17] text-[9.5px] uppercase tracking-[0.13em] text-slate-500">
                      <th className="px-4 py-2.5 font-medium">Category</th>
                      <th className="px-4 py-2.5 font-medium">Weight</th>
                      <th className="px-4 py-2.5 font-medium">Definition</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CATEGORY_ORDER.map((id) => (
                      <tr key={id} className="border-b border-line/50 last:border-0">
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-2 text-[12px] text-slate-200">
                            <span className="size-1.5 rounded-full" style={{ backgroundColor: CATEGORIES[id].color }} />
                            {CATEGORIES[id].label}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-[12px] text-mint">
                          +{CATEGORIES[id].points}
                        </td>
                        <td className="px-4 py-3 text-[11px] leading-relaxed text-slate-500">
                          {CATEGORIES[id].description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 rounded-xl border border-line/60 bg-[#080f17] p-4">
                <div className="text-[10px] uppercase tracking-[0.13em] text-slate-500">
                  Score formula
                </div>
                <code className="mt-2 block overflow-x-auto font-mono text-[11px] text-mint">
                  reputation(address) = Σ categoryWeight(a.category) for all a where
                  a.recipient == address and a.status == active
                </code>
              </div>
            </section>

            <section id="contract-api" className="scroll-mt-24">
              <DocHeading eyebrow="04" title="Realm API" icon={<Code2 className="size-4" />} />
              <p className="mt-3 text-[13.5px] leading-relaxed text-slate-400">
                The realm is a single Gno package. Crossing functions enforce authority using the
                transaction caller. Read-only projections are exported for explorers and clients.
              </p>
              <div className="mt-4 overflow-hidden rounded-xl border border-line">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left">
                    <thead>
                      <tr className="border-b border-line bg-[#080f17] text-[9.5px] uppercase tracking-[0.13em] text-slate-500">
                        <th className="px-4 py-2.5 font-medium">Function</th>
                        <th className="px-4 py-2.5 font-medium">Access</th>
                        <th className="px-4 py-2.5 font-medium">Behaviour</th>
                      </tr>
                    </thead>
                    <tbody>
                      {apiRows.map((row) => (
                        <tr key={row.name} className="border-b border-line/50 last:border-0">
                          <td className="px-4 py-3 align-top">
                            <code className="font-mono text-[10.5px] leading-relaxed text-slate-200">
                              {row.name}
                            </code>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 align-top">
                            <span className="rounded border border-line bg-white/[0.03] px-1.5 py-0.5 text-[9.5px] text-slate-400">
                              {row.access}
                            </span>
                          </td>
                          <td className="px-4 py-3 align-top text-[11px] leading-relaxed text-slate-500">
                            {row.description}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <CodeBlock
                title="gno/trustlayer/trustlayer.gno"
                code={`func IssueAttestation(cur realm, recipient, title, description, category, evidence string) string {
    issuer := std.PreviousRealm().Address()
    if issuer.PkgPath() != "" {
        panic("cross-realm calls are not permitted")
    }
    if !isIssuer(issuer) {
        panic("caller is not an authorized issuer")
    }
    // validation, unique ID, timestamp, weight snapshot, storage...
}`}
              />
            </section>

            <section id="security" className="scroll-mt-24">
              <DocHeading eyebrow="05" title="Security model" icon={<ShieldCheck className="size-4" />} />
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {[
                  { title: "Caller identity", body: "Authorization uses the transaction caller from the realm, never an address supplied by the UI." },
                  { title: "Permissioned issuance", body: "IssueAttestation and RevokeAttestation check the registry and the original issuer." },
                  { title: "Input validation", body: "Lengths, categories, evidence URLs and duplicate usernames are validated on-chain." },
                  { title: "No score writes", body: "Reputation is derived from records. There is no function to set a score directly." },
                  { title: "Revocation semantics", body: "Revoked records remain public but are excluded from every calculation." },
                  { title: "Key hygiene", body: "Signing happens in the wallet. TrustLayer never requests or stores seed phrases or private keys." },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl border border-line bg-[#0a121b] p-4">
                    <div className="flex items-center gap-2 text-[12px] font-medium text-white">
                      <LockKeyhole className="size-3.5 text-mint/80" />
                      {item.title}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">{item.body}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-xl border border-line/60 bg-[#080f17] px-4 py-3 text-[11px] leading-relaxed text-slate-500">
                <span className="font-medium text-slate-300">Threat note:</span> the realm prevents
                unauthorized writes, but it cannot verify off-chain truth. Issuer reputation is a
                social and organizational trust decision. Verify issuer authority before relying on
                a record.
              </div>
            </section>

            <section id="issuers" className="scroll-mt-24">
              <DocHeading eyebrow="06" title="Issuer lifecycle" icon={<BadgeCheck className="size-4" />} />
              <div className="mt-4 space-y-2">
                {[
                  { step: "Nomination", body: "The administrator verifies an organization or individual off-chain and records their wallet address." },
                  { step: "Authorization", body: "AuthorizeIssuer adds the address to the registry. The change is a realm transaction with a timestamp." },
                  { step: "Issuance", body: "The issuer calls IssueAttestation. The realm records the caller, recipient, metadata and weight." },
                  { step: "Revocation", body: "The issuer or admin can revoke a record. The record stays readable and is excluded from scores." },
                  { step: "Deauthorization", body: "RevokeIssuer blocks future issuance. Existing records are unaffected unless individually revoked." },
                ].map((item, index) => (
                  <div key={item.step} className="flex gap-3 rounded-xl border border-line/60 bg-[#0a121b] p-3.5">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-line bg-white/[0.02] font-mono text-[9px] text-slate-500">
                      {index + 1}
                    </span>
                    <div>
                      <div className="text-[12px] font-medium text-slate-200">{item.step}</div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section id="verification" className="scroll-mt-24">
              <DocHeading eyebrow="07" title="Verification" icon={<ScanSearch className="size-4" />} />
              <p className="mt-3 text-[13.5px] leading-relaxed text-slate-400">
                Verification is permissionless. To verify without TrustLayer, query the realm on
                gnoweb or through the public RPC, resolve the attestation ID and inspect the issuer
                registry. A record is valid only when its status is active and its issuer is
                authorized.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                {[
                  { title: "1 · Resolve", body: "Find the attestation by unique ID." },
                  { title: "2 · Check authority", body: "Confirm the issuer is in the registry." },
                  { title: "3 · Recompute", body: "Apply the published weights to active records." },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl border border-line bg-[#0a121b] p-4">
                    <div className="text-[11px] font-medium text-mint">{item.title}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{item.body}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="deployment" className="scroll-mt-24">
              <DocHeading eyebrow="08" title="Deployment" icon={<Terminal className="size-4" />} />
              <p className="mt-3 text-[13.5px] leading-relaxed text-slate-400">
                The realm is namespaced by the deploying wallet on Onyx. Set the admin address in
                the contract before deployment, then configure the frontend with the deployed path.
              </p>
              <div className="mt-4 space-y-3">
                <CodeBlock
                  title="1 · Configure the admin"
                  code={`// gno/trustlayer/trustlayer.gno
var admin = "g1<your-admin-wallet-address>"`}
                />
                <CodeBlock
                  title="2 · Build and add the package"
                  code={`gnokey maketx addpkg \\
  -pkgdir ./gno/trustlayer \\
  -pkgpath "gno.land/r/<your-address>/trustlayer" \\
  -gas-fee 1000000ugnot -gas-wanted 60000000 \\
  -chainid onyx-1 -remote ${ONYX_RPC} <keyname>`}
                />
                <CodeBlock
                  title="3 · Configure the frontend"
                  code={`# .env
VITE_TRUSTLAYER_REALM=gno.land/r/<your-address>/trustlayer`}
                />
                <CodeBlock
                  title="4 · Build and serve"
                  code={`npm install
npm run build
npm run preview`}
                />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <a href={FAUCET_URL} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="secondary" iconRight={<ExternalLink className="size-3.5" />}>
                    Get test GNOT
                  </Button>
                </a>
                <a href={ADENA_URL} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="secondary" iconRight={<ExternalLink className="size-3.5" />}>
                    Install Adena
                  </Button>
                </a>
                <a href={ONYX_GNOWEB} target="_blank" rel="noreferrer">
                  <Button size="sm" variant="ghost" iconRight={<ExternalLink className="size-3.5" />}>
                    Open gnoweb
                  </Button>
                </a>
              </div>
              <div className="mt-3 rounded-xl border border-line/60 bg-[#080f17] px-4 py-3 text-[11px] leading-relaxed text-slate-500">
                Current frontend realm path:{" "}
                <code className="font-mono text-slate-300">{REALM_PATH}</code>. If this realm is not
                deployed, the app shows a preview dataset and disables transaction signing.
              </div>
            </section>

            <section id="integration" className="scroll-mt-24">
              <DocHeading eyebrow="09" title="Frontend integration" icon={<Network className="size-4" />} />
              <p className="mt-3 text-[13.5px] leading-relaxed text-slate-400">
                The application uses GnoConnect-compatible wallets. GnoConnect metadata is declared
                in the document head so wallets can resolve the RPC, chain and transaction domains.
              </p>
              <CodeBlock
                title="index.html"
                code={`<meta name="gnoconnect:rpc" content="rpc.onyx.testnets.gno.land:443" />
<meta name="gnoconnect:chainid" content="onyx-1" />
<meta name="gnoconnect:txdomains" content="auto" />`}
              />
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {[
                  { title: "Read-only", body: "Public RPC queries via vm/qeval_json with a legacy vm/qeval fallback. No wallet required." },
                  { title: "Signed writes", body: "Adena.DoContract with /vm.m_call messages, gas limits and a confirmation poll against the RPC." },
                  { title: "Honest states", body: "Pending, success and failure are distinct. Network or realm failure never resolves as success." },
                  { title: "No private data", body: "Only the public account address and chain ID are read from the wallet." },
                ].map((item) => (
                  <div key={item.title} className="rounded-xl border border-line bg-[#0a121b] p-4">
                    <div className="text-[12px] font-medium text-white">{item.title}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{item.body}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="demo" className="scroll-mt-24">
              <DocHeading eyebrow="10" title="Demonstration flow" icon={<Wallet className="size-4" />} />
              <p className="mt-3 text-[13.5px] leading-relaxed text-slate-400">
                The end-to-end flow is available in the application. Writes require a deployed realm
                and an authorized wallet; the UI reflects the real transaction state.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {demoSteps.map((step, index) => (
                  <div key={step.title} className="rounded-xl border border-line bg-[#0a121b] p-4">
                    <div className="flex items-center gap-2">
                      <span className="flex size-6 items-center justify-center rounded-md border border-mint/20 bg-mint/[0.06] text-mint">
                        <step.icon className="size-3" />
                      </span>
                      <span className="text-[12px] font-medium text-white">
                        {String(index + 1).padStart(2, "0")} · {step.title}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{step.body}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/connect">
                  <Button size="sm" icon={<Wallet className="size-3.5" />}>
                    Start with a wallet
                  </Button>
                </Link>
                <Link to="/explorer">
                  <Button size="sm" variant="secondary">
                    Inspect the explorer
                  </Button>
                </Link>
              </div>
            </section>

            <section id="faq" className="scroll-mt-24">
              <DocHeading eyebrow="11" title="FAQ" icon={<BookOpen className="size-4" />} />
              <div className="mt-4 space-y-2">
                {[
                  {
                    q: "Why Gno.land instead of Solidity?",
                    a: "TrustLayer is built natively in Gno. Realms provide deterministic, composable on-chain logic with a readable data model, and the protocol uses Gno's caller identity for authorization.",
                  },
                  {
                    q: "Can a user set their own reputation?",
                    a: "No. Reputation is derived from valid attestations. There is no write path to a score, and the frontend never mutates reputation state.",
                  },
                  {
                    q: "What happens when an attestation is revoked?",
                    a: "The record remains public for auditability, but it is excluded from reputation totals. The issuer or protocol admin can revoke; no other party can.",
                  },
                  {
                    q: "Can an issuer authorize itself?",
                    a: "No. Only the administrator can add or remove issuers. The realm checks the transaction caller, so a modified frontend cannot self-authorize.",
                  },
                  {
                    q: "Is this financial advice or a token?",
                    a: "No. TrustLayer is reputation infrastructure. It has no token, no staking and no financial instrument.",
                  },
                  {
                    q: "What does the preview dataset mean?",
                    a: "It is sample data shown when no live realm is available. It is labelled everywhere it appears and is never used to claim a confirmed transaction.",
                  },
                ].map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-xl border border-line bg-[#0a121b] px-4 py-3.5"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[12.5px] font-medium text-slate-200">
                      {item.q}
                      <span className="text-slate-600 transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-2 text-[11.5px] leading-relaxed text-slate-500">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>

            <div className="flex flex-col gap-3 rounded-2xl border border-mint/20 bg-[linear-gradient(120deg,rgba(62,224,168,0.06),rgba(167,139,250,0.04))] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="text-[13.5px] font-medium text-white">Ready to inspect a record?</div>
                <p className="mt-1 text-[11.5px] text-slate-400">
                  Use the public verification page — no wallet required.
                </p>
              </div>
              <div className="flex gap-2">
                <Link to="/verify">
                  <Button size="sm" icon={<ScanSearch className="size-3.5" />}>
                    Verify
                  </Button>
                </Link>
                <Link to="/explorer">
                  <Button size="sm" variant="secondary">
                    Explorer
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

function DocHeading({ eyebrow, title, icon }: { eyebrow: string; title: string; icon: ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b border-line pb-3">
      <span className="flex size-8 items-center justify-center rounded-lg border border-line bg-[#0c141e] text-mint">
        {icon}
      </span>
      <div>
        <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-600">
          Section {eyebrow}
        </div>
        <h2 className="text-[18px] font-medium tracking-tight text-white">{title}</h2>
      </div>
    </div>
  );
}

function CodeBlock({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-[#070d14]">
      <div className="flex items-center justify-between gap-3 border-b border-line/70 px-3.5 py-2">
        <div className="flex items-center gap-2 font-mono text-[10px] text-slate-500">
          <Terminal className="size-3 text-mint/70" />
          {title}
        </div>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard.writeText(code);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          }}
          className="inline-flex items-center gap-1 rounded border border-line px-1.5 py-1 text-[9.5px] text-slate-500 transition-colors hover:text-white"
        >
          {copied ? <Check className="size-2.5 text-mint" /> : <Copy className="size-2.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-[10.5px] leading-relaxed text-slate-300">
        <code>{code}</code>
      </pre>
    </div>
  );
}

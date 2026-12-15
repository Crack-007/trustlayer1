import type {
  Attestation,
  Issuer,
  Profile,
  ProtocolStats,
  RealmDataset,
} from "../types";
import { reputationOf } from "../lib/reputation";

/* -------------------------------------------------------------------------- */
/*  Deterministic preview dataset                                             */
/*  This is an explicitly-labelled offline preview. It is never presented as   */
/*  on-chain state and never replaces a live realm read.                      */
/* -------------------------------------------------------------------------- */

const B32 = "023456789acdefghjklmnpqrstuvwxyz";

function seeded(seed: string, length: number) {
  let h = 2166136261;
  let out = "";
  for (let i = 0; i < length; i += 1) {
    h ^= seed.charCodeAt(i % seed.length) + i * 31 + 7;
    h = Math.imul(h, 16777619) >>> 0;
    out += B32[(h >>> (i % 24)) % B32.length];
  }
  return out;
}

/** Produces a 40-character bech32-shaped g1 address for preview records. */
export function previewAddress(seed: string) {
  return `g1${seeded(seed, 38)}`;
}

function previewId(seed: string) {
  return `att_${seeded(`id-${seed}`, 12)}`;
}

function previewHash(seed: string) {
  return seeded(`hash-${seed}`, 40).replace(/[bB]/g, "c");
}

function ago(days: number, hours = 0) {
  return new Date(Date.now() - days * 86400000 - hours * 3600000).toISOString();
}

const addrs = {
  mira: previewAddress("mira-okonkwo-trustlayer"),
  dario: previewAddress("dario-voss-trustlayer"),
  lena: previewAddress("lena-park-trustlayer"),
  tomas: previewAddress("tomas-rivera-trustlayer"),
  ada: previewAddress("ada-mensah-trustlayer"),
  sora: previewAddress("sora-tanaka-trustlayer"),
  niko: previewAddress("niko-haas-trustlayer"),
  zuri: previewAddress("zuri-bello-trustlayer"),
};

const issuerAddrs = {
  foundation: previewAddress("gno-foundation-issuer"),
  onbloc: previewAddress("onbloc-issuer"),
  guild: previewAddress("gno-guild-issuer"),
  adena: previewAddress("adena-labs-issuer"),
};

export const PREVIEW_PROFILES: Profile[] = [
  {
    address: addrs.mira,
    username: "mira",
    bio: "Protocol engineer working on realm storage, deterministic execution and the boring infrastructure that makes verifiable reputation possible. Gno.land contributor since the test3 era.",
    skills: ["Gno", "Realm design", "Go", "Distributed systems"],
    joinedAt: ago(468),
    location: "Berlin, DE",
    links: [
      { label: "gno.land", url: "https://gno.land" },
      { label: "GitHub", url: "https://github.com/gnolang/gno" },
    ],
  },
  {
    address: addrs.dario,
    username: "dario",
    bio: "Security researcher focused on signing flows, key custody and the human layer of wallet UX. I audit the things people trust before they sign.",
    skills: ["Security audits", "Cryptography", "Threat modelling", "Gno"],
    joinedAt: ago(392),
    location: "Lisbon, PT",
    links: [{ label: "Adena", url: "https://adena.app" }],
  },
  {
    address: addrs.lena,
    username: "lena",
    bio: "Community builder. I turn dense protocol docs into workshops people actually finish, and I keep a public log of every onboarding session.",
    skills: ["Developer education", "Community ops", "Workshops"],
    joinedAt: ago(341),
    location: "Seoul, KR",
    links: [{ label: "Gno.land", url: "https://gno.land" }],
  },
  {
    address: addrs.tomas,
    username: "tomas",
    bio: "Frontend engineer building readable, fast interfaces for chain data. Accessibility is a protocol property, not a nice-to-have.",
    skills: ["React", "TypeScript", "Accessibility", "Data visualisation"],
    joinedAt: ago(286),
    location: "Mexico City, MX",
    links: [{ label: "GitHub", url: "https://github.com" }],
  },
  {
    address: addrs.ada,
    username: "ada",
    bio: "Ecosystem DevRel. Documentation, developer journeys and the feedback loop between builders and the Gno core team.",
    skills: ["DevRel", "Technical writing", "Developer experience"],
    joinedAt: ago(253),
    location: "Accra, GH",
    links: [{ label: "Gno.land docs", url: "https://docs.gno.land" }],
  },
  {
    address: addrs.sora,
    username: "sora",
    bio: "Product designer. Credentials should be legible at a glance and verifiable in one click — that is the whole brief.",
    skills: ["Product design", "Design systems", "Information architecture"],
    joinedAt: ago(221),
    location: "Kyoto, JP",
    links: [{ label: "Portfolio", url: "https://gno.land" }],
  },
  {
    address: addrs.niko,
    username: "niko",
    bio: "Validator operations and node tooling. I care about uptime, reproducible setups and honest monitoring.",
    skills: ["Validator ops", "Observability", "Go", "Linux"],
    joinedAt: ago(198),
    location: "Vienna, AT",
    links: [{ label: "Gno.land", url: "https://gno.land" }],
  },
  {
    address: addrs.zuri,
    username: "zuri",
    bio: "Governance contributor and treasury analyst. Public reasoning, written down, beats private consensus every time.",
    skills: ["Governance", "Treasury analysis", "Research"],
    joinedAt: ago(164),
    location: "Lagos, NG",
    links: [{ label: "Forum", url: "https://gno.land" }],
  },
];

type SeedAttestation = {
  seed: string;
  recipient: string;
  title: string;
  description: string;
  category: Attestation["category"];
  issuer: string;
  createdAt: string;
  evidence?: string;
  status?: Attestation["status"];
  revokedAt?: string;
  revokedBy?: string;
};

const seeds: SeedAttestation[] = [
  {
    seed: "mira-storage",
    recipient: addrs.mira,
    title: "Realm storage refactor landed on mainnet",
    description:
      "Refactored profile and attestation storage into a migration-safe layout, with regression coverage for existing records. Reviewed by two realm maintainers.",
    category: "opensource",
    issuer: issuerAddrs.foundation,
    createdAt: ago(22, 4),
    evidence: "https://gno.land/r/gnoland/blog",
  },
  {
    seed: "mira-explorer",
    recipient: addrs.mira,
    title: "Shipped the TrustLayer public explorer",
    description:
      "Designed and delivered the read-only explorer: address resolution, attestation timeline and independent verification links.",
    category: "project",
    issuer: issuerAddrs.onbloc,
    createdAt: ago(51, 7),
    evidence: "https://github.com/gnolang/gno",
  },
  {
    seed: "mira-handbook",
    recipient: addrs.mira,
    title: "Authored the realm testing handbook",
    description:
      "A practical guide to testing crossing functions, permissions and storage invariants. Adopted in two ecosystem onboarding cohorts.",
    category: "opensource",
    issuer: issuerAddrs.guild,
    createdAt: ago(96, 2),
  },
  {
    seed: "mira-workshop",
    recipient: addrs.mira,
    title: "Onyx onboarding workshop series",
    description:
      "Ran four hands-on sessions on deploying a first realm to Onyx, including wallet setup and faucet-based test GNOT.",
    category: "community",
    issuer: issuerAddrs.foundation,
    createdAt: ago(130, 9),
    evidence: "https://docs.gno.land",
  },
  {
    seed: "mira-mentorship",
    recipient: addrs.mira,
    title: "Mentored four grant recipients",
    description:
      "Six months of architecture reviews for four teams building identity and reputation realms on Gno.",
    category: "mentorship",
    issuer: issuerAddrs.guild,
    createdAt: ago(160, 5),
  },
  {
    seed: "mira-duplicate",
    recipient: addrs.mira,
    title: "Interim grant reviewer",
    description:
      "Temporary review duty during a grant round. Superseded by a permanent committee record.",
    category: "achievement",
    issuer: issuerAddrs.foundation,
    createdAt: ago(188, 3),
    status: "revoked",
    revokedAt: ago(61, 1),
    revokedBy: issuerAddrs.foundation,
  },
  {
    seed: "dario-audit",
    recipient: addrs.dario,
    title: "Led the GnoConnect signer security review",
    description:
      "Threat model and code review of the signing surface used by Gno-compatible wallets. Four findings resolved before release.",
    category: "achievement",
    issuer: issuerAddrs.adena,
    createdAt: ago(9, 6),
    evidence: "https://adena.app",
  },
  {
    seed: "dario-threat",
    recipient: addrs.dario,
    title: "Published the GnoConnect threat model",
    description:
      "A public threat model covering caller identity, realm boundaries and transaction replay in the Gno VM.",
    category: "opensource",
    issuer: issuerAddrs.adena,
    createdAt: ago(44, 8),
    evidence: "https://docs.gno.land",
  },
  {
    seed: "dario-interrealm",
    recipient: addrs.dario,
    title: "Audited the inter-real call path",
    description:
      "Reviewed cross-realm callbacks and authority propagation. Findings contributed to safer realm composition.",
    category: "achievement",
    issuer: issuerAddrs.foundation,
    createdAt: ago(88, 11),
  },
  {
    seed: "dario-hours",
    recipient: addrs.dario,
    title: "Security office hours for builders",
    description:
      "Twelve open sessions reviewing realm permission models with early-stage teams.",
    category: "mentorship",
    issuer: issuerAddrs.guild,
    createdAt: ago(142, 2),
  },
  {
    seed: "lena-onboard",
    recipient: addrs.lena,
    title: "Onboarded 42 developers to Gno",
    description:
      "Structured onboarding track with wallet setup, first realm and first transaction. Attendance and completion verified by session logs.",
    category: "community",
    issuer: issuerAddrs.foundation,
    createdAt: ago(14, 3),
    evidence: "https://docs.gno.land",
  },
  {
    seed: "lena-meetup",
    recipient: addrs.lena,
    title: "Gno.land meetup series, three cities",
    description:
      "Organised and hosted three meetups with public recordings and speaker notes.",
    category: "community",
    issuer: issuerAddrs.guild,
    createdAt: ago(63, 6),
  },
  {
    seed: "lena-playbook",
    recipient: addrs.lena,
    title: "Delivered the community grants playbook",
    description:
      "A reusable operating manual for grant committees, now used by two ecosystem programs.",
    category: "project",
    issuer: issuerAddrs.onbloc,
    createdAt: ago(120, 4),
  },
  {
    seed: "lena-mentor",
    recipient: addrs.lena,
    title: "Mentored three workshop hosts",
    description:
      "Coaching on curriculum design and live delivery for first-time workshop hosts.",
    category: "mentorship",
    issuer: issuerAddrs.foundation,
    createdAt: ago(210, 8),
  },
  {
    seed: "tomas-ui",
    recipient: addrs.tomas,
    title: "Built the gnoweb explorer interface",
    description:
      "Shipped the profile, attestation and verification views with keyboard navigation and reduced-motion support.",
    category: "project",
    issuer: issuerAddrs.onbloc,
    createdAt: ago(18, 5),
    evidence: "https://gno.land",
  },
  {
    seed: "tomas-a11y",
    recipient: addrs.tomas,
    title: "Accessibility patch merged into gnoweb",
    description:
      "Fixed focus management, colour contrast and table semantics across the explorer. Merged upstream.",
    category: "opensource",
    issuer: issuerAddrs.foundation,
    createdAt: ago(70, 7),
    evidence: "https://github.com/gnolang/gno",
  },
  {
    seed: "tomas-group",
    recipient: addrs.tomas,
    title: "Frontend study group",
    description:
      "Bi-weekly reading group covering Gno client integration and wallet UX patterns.",
    category: "community",
    issuer: issuerAddrs.guild,
    createdAt: ago(154, 10),
  },
  {
    seed: "ada-workshops",
    recipient: addrs.ada,
    title: "Ran three ecosystem workshops",
    description:
      "Hands-on sessions on writing crossing functions and verifying caller authority in Gno realms.",
    category: "community",
    issuer: issuerAddrs.guild,
    createdAt: ago(6, 2),
  },
  {
    seed: "ada-fellowship",
    recipient: addrs.ada,
    title: "Completed the Gno.land DevRel fellowship",
    description:
      "Selected for a six-month fellowship; shipped documentation and onboarding improvements.",
    category: "achievement",
    issuer: issuerAddrs.foundation,
    createdAt: ago(35, 5),
  },
  {
    seed: "ada-docs",
    recipient: addrs.ada,
    title: "Documentation refresh for realm authors",
    description:
      "Rewrote the cross-realm call and permission sections with runnable examples.",
    category: "project",
    issuer: issuerAddrs.onbloc,
    createdAt: ago(112, 4),
    evidence: "https://docs.gno.land",
  },
  {
    seed: "ada-revoked",
    recipient: addrs.ada,
    title: "Reviewed ecosystem proposals",
    description:
      "Duplicate record issued during a migration; superseded by a consolidated committee attestation.",
    category: "achievement",
    issuer: issuerAddrs.foundation,
    createdAt: ago(46, 9),
    status: "revoked",
    revokedAt: ago(12, 2),
    revokedBy: issuerAddrs.foundation,
  },
  {
    seed: "sora-spec",
    recipient: addrs.sora,
    title: "Designed the reputation credential specification",
    description:
      "Defined the visual and data contract for portable contribution credentials, including revocation states.",
    category: "project",
    issuer: issuerAddrs.foundation,
    createdAt: ago(25, 8),
  },
  {
    seed: "sora-tokens",
    recipient: addrs.sora,
    title: "Contributed design tokens to gnoweb",
    description:
      "Built and documented a token set for chain explorers, merged and in active use.",
    category: "opensource",
    issuer: issuerAddrs.onbloc,
    createdAt: ago(76, 3),
    evidence: "https://gno.land",
  },
  {
    seed: "sora-circle",
    recipient: addrs.sora,
    title: "Design critique circle",
    description:
      "Eight sessions reviewing protocol interfaces with a rotating group of designers.",
    category: "community",
    issuer: issuerAddrs.guild,
    createdAt: ago(188, 6),
  },
  {
    seed: "sora-revoked",
    recipient: addrs.sora,
    title: "Mentored two product designers",
    description:
      "Short mentorship cycle. Attestation revoked after the programme changed its format.",
    category: "mentorship",
    issuer: issuerAddrs.guild,
    createdAt: ago(104, 5),
    status: "revoked",
    revokedAt: ago(33, 4),
    revokedBy: issuerAddrs.guild,
  },
  {
    seed: "niko-playbook",
    recipient: addrs.niko,
    title: "Validator operations playbook",
    description:
      "A public, reproducible runbook for node setup, monitoring and incident response on Gno testnets.",
    category: "achievement",
    issuer: issuerAddrs.foundation,
    createdAt: ago(31, 6),
    evidence: "https://gno.land",
  },
  {
    seed: "niko-toolkit",
    recipient: addrs.niko,
    title: "Node monitoring toolkit",
    description:
      "Open-source dashboards and alerting rules for validators. Used by five independent operators.",
    category: "opensource",
    issuer: issuerAddrs.guild,
    createdAt: ago(99, 9),
  },
  {
    seed: "niko-onyx",
    recipient: addrs.niko,
    title: "Onyx validator onboarding",
    description:
      "Paired with four new validators through genesis setup and first block signing.",
    category: "project",
    issuer: issuerAddrs.foundation,
    createdAt: ago(175, 2),
  },
  {
    seed: "niko-revoked",
    recipient: addrs.niko,
    title: "Community AMA host",
    description:
      "Hosted an AMA; record revoked after a scheduling conflict and replaced by a workshop record.",
    category: "community",
    issuer: issuerAddrs.guild,
    createdAt: ago(84, 7),
    status: "revoked",
    revokedAt: ago(58, 3),
    revokedBy: issuerAddrs.guild,
  },
  {
    seed: "zuri-review",
    recipient: addrs.zuri,
    title: "Reviewed twelve governance proposals",
    description:
      "Published written analyses for twelve proposals, including treasury risk and delivery feasibility.",
    category: "achievement",
    issuer: issuerAddrs.foundation,
    createdAt: ago(40, 5),
    evidence: "https://gno.land",
  },
  {
    seed: "zuri-reading",
    recipient: addrs.zuri,
    title: "Governance reading group",
    description:
      "Started and facilitated a monthly reading group on on-chain governance design.",
    category: "community",
    issuer: issuerAddrs.guild,
    createdAt: ago(81, 8),
  },
  {
    seed: "zuri-treasury",
    recipient: addrs.zuri,
    title: "Treasury transparency report",
    description:
      "A public quarterly report on ecosystem treasury flows, adopted by the grants committee.",
    category: "project",
    issuer: issuerAddrs.onbloc,
    createdAt: ago(140, 3),
  },
  {
    seed: "zuri-clinic",
    recipient: addrs.zuri,
    title: "First-time proposal clinic",
    description:
      "Helped six first-time authors take a proposal from idea to published draft.",
    category: "mentorship",
    issuer: issuerAddrs.foundation,
    createdAt: ago(230, 9),
  },
];

export const PREVIEW_ATTESTATIONS: Attestation[] = seeds.map((seed) => ({
  id: previewId(seed.seed),
  recipient: seed.recipient,
  title: seed.title,
  description: seed.description,
  category: seed.category,
  issuer: seed.issuer,
  createdAt: seed.createdAt,
  evidence: seed.evidence,
  status: seed.status ?? "active",
  revokedAt: seed.revokedAt,
  revokedBy: seed.revokedBy,
  hash: previewHash(seed.seed),
}));

const issuerSeeds = [
  {
    key: "foundation" as const,
    name: "Gno.land Foundation",
    handle: "gnofoundation",
    description: "Protocol stewardship, ecosystem grants and core research.",
    authorizedAt: ago(410),
  },
  {
    key: "onbloc" as const,
    name: "Onbloc",
    handle: "onbloc",
    description: "Wallet and developer infrastructure for Gno.land.",
    authorizedAt: ago(352),
  },
  {
    key: "guild" as const,
    name: "Gno Guild",
    handle: "gno guild",
    description: "Developer education, workshops and community programmes.",
    authorizedAt: ago(298),
  },
  {
    key: "adena" as const,
    name: "Adena Labs",
    handle: "adena labs",
    description: "Security research and the Adena wallet for Gno.land.",
    authorizedAt: ago(214),
  },
];

export const PREVIEW_ISSUERS: Issuer[] = issuerSeeds.map((issuer) => {
  const records = PREVIEW_ATTESTATIONS.filter((a) => a.issuer === issuerAddrs[issuer.key]);
  return {
    address: issuerAddrs[issuer.key],
    name: issuer.name,
    handle: issuer.handle,
    description: issuer.description,
    authorizedAt: issuer.authorizedAt,
    issued: records.filter((a) => a.status === "active").length,
    revoked: records.filter((a) => a.status === "revoked").length,
    verified: true,
  };
});

function buildStats(
  profiles: Profile[],
  attestations: Attestation[],
  issuers: Issuer[],
): ProtocolStats {
  const reputation = reputationOf(attestations);
  return {
    profiles: profiles.length,
    attestations: attestations.length,
    issuers: issuers.length,
    active: reputation.active,
    revoked: reputation.revoked,
    points: reputation.total,
  };
}

export function buildPreviewDataset(): RealmDataset {
  const stats = buildStats(PREVIEW_PROFILES, PREVIEW_ATTESTATIONS, PREVIEW_ISSUERS);
  return {
    profiles: PREVIEW_PROFILES,
    attestations: PREVIEW_ATTESTATIONS,
    issuers: PREVIEW_ISSUERS,
    stats,
    source: "preview",
    fetchedAt: new Date().toISOString(),
  };
}

export const PREVIEW_DATASET = buildPreviewDataset();

export const PREVIEW_ISSUER_ADDRESSES = issuerAddrs;

export function leaderboard(profiles: Profile[], attestations: Attestation[]) {
  return profiles
    .map((profile) => ({
      profile,
      reputation: reputationOf(attestations.filter((a) => a.recipient === profile.address)),
    }))
    .sort((a, b) => b.reputation.total - a.reputation.total);
}

export function findProfileByAddress(profiles: Profile[], address: string) {
  return profiles.find((p) => p.address.toLowerCase() === address.toLowerCase());
}

export function findProfileByUsername(profiles: Profile[], username: string) {
  const needle = username.replace(/^@/, "").toLowerCase();
  return profiles.find((p) => p.username.toLowerCase() === needle);
}

export function resolveQuery(
  profiles: Profile[],
  query: string,
): Profile | undefined {
  const needle = query.trim().replace(/^@/, "");
  if (!needle) return undefined;
  return (
    findProfileByAddress(profiles, needle) ??
    findProfileByUsername(profiles, needle) ??
    profiles.find((p) => p.username.toLowerCase().includes(needle.toLowerCase()))
  );
}

export function resolveAttestation(attestations: Attestation[], query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return undefined;
  return (
    attestations.find((a) => a.id.toLowerCase() === needle) ??
    attestations.find((a) => a.hash.toLowerCase() === needle)
  );
}

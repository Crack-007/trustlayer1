import type {
  Attestation,
  CategoryId,
  ReputationResult,
} from "../types";

export const CATEGORY_ORDER: CategoryId[] = [
  "project",
  "opensource",
  "community",
  "achievement",
  "mentorship",
];

/**
 * Transparent, protocol-level weights.
 * These values are mirrored in the Gno realm (CategoryPoints) and must never
 * be mutated by the frontend. Reputation is always derived from valid records.
 */
export const CATEGORY_WEIGHTS: Record<CategoryId, number> = {
  project: 10,
  opensource: 15,
  community: 8,
  achievement: 12,
  mentorship: 5,
};

export const CATEGORIES: Record<
  CategoryId,
  {
    id: CategoryId;
    label: string;
    short: string;
    points: number;
    color: string;
    soft: string;
    description: string;
  }
> = {
  project: {
    id: "project",
    label: "Completed project",
    short: "Project",
    points: 10,
    color: "#3ee0a8",
    soft: "rgba(62,224,168,0.12)",
    description: "Shipped work with a verifiable deliverable and a named owner.",
  },
  opensource: {
    id: "opensource",
    label: "Open-source contribution",
    short: "Open source",
    points: 15,
    color: "#22d3ee",
    soft: "rgba(34,211,238,0.12)",
    description: "Merged code, reviews or documentation in a public repository.",
  },
  community: {
    id: "community",
    label: "Community contribution",
    short: "Community",
    points: 8,
    color: "#a78bfa",
    soft: "rgba(167,139,250,0.13)",
    description: "Events, education, translation and ecosystem support.",
  },
  achievement: {
    id: "achievement",
    label: "Professional achievement",
    short: "Achievement",
    points: 12,
    color: "#fbbf24",
    soft: "rgba(251,191,36,0.12)",
    description: "Audits, certifications, talks and recognised milestones.",
  },
  mentorship: {
    id: "mentorship",
    label: "Mentorship",
    short: "Mentorship",
    points: 5,
    color: "#fb7185",
    soft: "rgba(251,113,133,0.12)",
    description: "Sustained guidance that measurably unblocks another builder.",
  },
};

export const TIERS = [
  { min: 0, label: "Unranked", color: "#7c8ea3" },
  { min: 10, label: "Emerging", color: "#22d3ee" },
  { min: 25, label: "Established", color: "#a78bfa" },
  { min: 50, label: "Distinguished", color: "#3ee0a8" },
  { min: 80, label: "Exemplary", color: "#fbbf24" },
  { min: 120, label: "Legend", color: "#fb7185" },
];

export function tierFor(points: number) {
  let tier = TIERS[0];
  for (const candidate of TIERS) if (points >= candidate.min) tier = candidate;
  return tier;
}

export function categoryLabel(id: CategoryId) {
  return CATEGORIES[id]?.label ?? id;
}

export function reputationOf(attestations: Attestation[]): ReputationResult {
  const breakdown = {
    project: 0,
    opensource: 0,
    community: 0,
    achievement: 0,
    mentorship: 0,
  } as Record<CategoryId, number>;
  const count = {
    project: 0,
    opensource: 0,
    community: 0,
    achievement: 0,
    mentorship: 0,
  } as Record<CategoryId, number>;
  const issuers = new Set<string>();
  let active = 0;
  let revoked = 0;
  let lastActivity: string | null = null;

  for (const att of attestations) {
    if (att.status === "revoked") {
      revoked += 1;
      continue;
    }
    active += 1;
    issuers.add(att.issuer);
    breakdown[att.category] += CATEGORY_WEIGHTS[att.category];
    count[att.category] += 1;
    if (!lastActivity || att.createdAt > lastActivity) lastActivity = att.createdAt;
  }

  const total = Object.values(breakdown).reduce((sum, n) => sum + n, 0);
  return { total, breakdown, count, active, revoked, issuers: issuers.size, lastActivity };
}

export function reputationForAddress(attestations: Attestation[], address: string) {
  return reputationOf(attestations.filter((a) => a.recipient === address));
}

export function shortAddress(address: string, head = 6, tail = 4) {
  if (!address) return "—";
  if (address.length <= head + tail + 1) return address;
  return `${address.slice(0, head)}…${address.slice(-tail)}`;
}

export function displayName(username?: string, address?: string) {
  if (username) return username;
  return address ? shortAddress(address, 8, 4) : "Unidentified";
}

export function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(date);
}

export function relativeTime(value?: string | null) {
  if (!value) return "—";
  const then = new Date(value).getTime();
  if (Number.isNaN(then)) return "—";
  const diff = Date.now() - then;
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.round(months / 12)}y ago`;
}

export function monthlySeries(attestations: Attestation[], months = 12) {
  const now = new Date();
  const buckets: { key: string; label: string; points: number; records: number }[] = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: new Intl.DateTimeFormat("en-US", { month: "short" }).format(d),
      points: 0,
      records: 0,
    });
  }
  const index = new Map(buckets.map((b) => [b.key, b]));
  for (const att of attestations) {
    if (att.status === "revoked") continue;
    const d = new Date(att.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = index.get(key);
    if (bucket) {
      bucket.points += CATEGORY_WEIGHTS[att.category];
      bucket.records += 1;
    }
  }
  let running = 0;
  return buckets.map((b) => {
    running += b.points;
    return { ...b, cumulative: running };
  });
}

export function percentileFor(score: number, allScores: number[]) {
  if (allScores.length === 0) return 0;
  const below = allScores.filter((s) => s < score).length;
  return Math.max(1, Math.min(99, Math.round((below / allScores.length) * 100)));
}

export function isValidAddress(address: string) {
  return /^g1[023456789acdefghjklmnpqrstuvwxyz]{38}$/i.test(address.trim());
}

export function validateUsername(username: string) {
  if (username.length < 3) return "Use at least 3 characters.";
  if (username.length > 24) return "Keep it under 24 characters.";
  if (!/^[a-z0-9](?:[a-z0-9._-]*[a-z0-9])?$/i.test(username)) {
    return "Letters, numbers, dots, dashes and underscores only.";
  }
  return null;
}

export function scoreImpactLabel(points: number) {
  return `+${points} reputation`;
}

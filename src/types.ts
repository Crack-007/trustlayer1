export type CategoryId =
  | "project"
  | "opensource"
  | "community"
  | "achievement"
  | "mentorship";

export type AttestationStatus = "active" | "revoked";

export interface Profile {
  address: string;
  username: string;
  bio: string;
  skills: string[];
  joinedAt: string;
  location?: string;
  links?: { label: string; url: string }[];
}

export interface Attestation {
  id: string;
  recipient: string;
  title: string;
  description: string;
  category: CategoryId;
  issuer: string;
  createdAt: string;
  evidence?: string;
  status: AttestationStatus;
  revokedAt?: string;
  revokedBy?: string;
  hash: string;
}

export interface Issuer {
  address: string;
  name: string;
  handle: string;
  description: string;
  authorizedAt: string;
  issued: number;
  revoked: number;
  verified: boolean;
}

export interface ProtocolStats {
  profiles: number;
  attestations: number;
  issuers: number;
  active: number;
  revoked: number;
  points: number;
}

export interface ReputationResult {
  total: number;
  breakdown: Record<CategoryId, number>;
  count: Record<CategoryId, number>;
  active: number;
  revoked: number;
  issuers: number;
  lastActivity: string | null;
}

export type TxStatus = "idle" | "pending" | "success" | "error";

export interface WalletAccount {
  address: string;
  chainId: string;
  publicKey?: string;
}

export interface ToastMessage {
  id: string;
  kind: "success" | "error" | "info" | "pending";
  title: string;
  detail?: string;
}

export interface RealmDataset {
  profiles: Profile[];
  attestations: Attestation[];
  issuers: Issuer[];
  stats: ProtocolStats;
  source: "chain" | "preview";
  fetchedAt: string;
}

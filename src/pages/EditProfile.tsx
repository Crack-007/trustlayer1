import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Fingerprint,
  LockKeyhole,
  PencilLine,
  Save,
  ShieldCheck,
  UserRound,
  Wallet,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AppShell, PageHeader } from "../components/layout";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Field,
  InlineNotice,
  Input,
  Textarea,
  TxFeedback,
} from "../components/ui";
import { callRealm } from "../lib/gno";
import {
  formatDate,
  shortAddress,
  tierFor,
  validateUsername,
} from "../lib/reputation";

const MAX_BIO = 500;
const MAX_SKILLS = 8;

export default function EditProfile() {
  const { wallet, dataset, realm, refresh, pushToast } = useApp();
  const ownProfile = wallet.account
    ? dataset.profiles.find(
        (profile) => profile.address.toLowerCase() === wallet.account?.address.toLowerCase(),
      )
    : undefined;
  const connected = wallet.status === "connected" && wallet.account !== null;
  const chainReady = realm.state === "available";
  const template = useMemo(() => {
    if (ownProfile) return ownProfile;
    if (connected) {
      return {
        address: wallet.account?.address ?? "",
        username: "",
        bio: "",
        skills: [] as string[],
        joinedAt: new Date().toISOString(),
        location: "",
      };
    }
    return (
      dataset.profiles[0] ?? {
        address: "",
        username: "",
        bio: "",
        skills: [] as string[],
        joinedAt: new Date().toISOString(),
        location: "",
      }
    );
  }, [ownProfile, connected, wallet.account?.address, dataset.profiles]);

  const [username, setUsername] = useState(template.username);
  const [bio, setBio] = useState(template.bio);
  const [skills, setSkills] = useState(template.skills.join(", "));
  const [location, setLocation] = useState(template.location ?? "");
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setUsername(template.username);
    setBio(template.bio);
    setSkills(template.skills.join(", "));
    setLocation(template.location ?? "");
  }, [template]);

  const skillList = useMemo(
    () =>
      skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean)
        .slice(0, MAX_SKILLS),
    [skills],
  );

  const usernameError = validateUsername(username);
  const bioError =
    bio.trim().length < 20
      ? "Add at least 20 characters so readers understand your work."
      : bio.length > MAX_BIO
        ? `Keep the biography under ${MAX_BIO} characters.`
        : null;
  const skillsError =
    skillList.length === 0
      ? "List at least one skill."
      : skills.split(",").filter((s) => s.trim()).length > MAX_SKILLS
        ? `Use up to ${MAX_SKILLS} skills.`
        : null;
  const duplicate = dataset.profiles.find(
    (profile) =>
      profile.username.toLowerCase() === username.trim().toLowerCase() &&
      profile.address.toLowerCase() !== (wallet.account?.address ?? "").toLowerCase(),
  );
  const isValid = !usernameError && !bioError && !skillsError && !duplicate;
  const isNew = !ownProfile;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    if (!isValid) return;
    if (!connected) {
      pushToast({
        kind: "error",
        title: "Wallet required",
        detail: "Connect a Gno wallet to register or update a profile.",
      });
      return;
    }
    if (!chainReady) {
      pushToast({
        kind: "error",
        title: "Realm not available",
        detail: "Profile updates must be signed against the deployed Onyx realm.",
      });
      return;
    }

    setStatus("pending");
    setTxHash(null);
    setError(null);
    try {
      const result = await callRealm({
        func: isNew ? "RegisterProfile" : "UpdateProfile",
        args: [username.trim(), bio.trim(), skillList.join(","), location.trim()],
        gasWanted: 2_500_000,
        gasFee: 4000,
      });
      setTxHash(result.hash ?? null);
      setStatus("success");
      pushToast({
        kind: "success",
        title: isNew ? "Profile registered" : "Profile updated",
        detail: result.hash ? `Transaction ${result.hash.slice(0, 16)}… submitted.` : "Submitted to Onyx.",
      });
      await refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Transaction failed.";
      setError(message);
      setStatus("error");
      pushToast({ kind: "error", title: "Profile update failed", detail: message });
    }
  };

  const tier = tierFor(ownProfile ? 40 : 0);

  return (
    <AppShell>
      <PageHeader
        eyebrow={isNew ? "Register identity" : "Public identity"}
        title={isNew ? "Create your profile" : "Edit your profile"}
        description="Your wallet is the underlying identity. Profile metadata is public and only the owner can update it."
        actions={
          ownProfile ? (
            <Link to={`/profile/${ownProfile.address}`}>
              <Button variant="secondary" size="sm" iconRight={<ArrowRight className="size-3.5" />}>
                View public profile
              </Button>
            </Link>
          ) : undefined
        }
      />

      {!connected ? (
        <InlineNotice
          tone="info"
          title="Connect a wallet to sign profile changes"
          action={
            <Link to="/connect">
              <Button size="sm" variant="secondary">
                Connect wallet
              </Button>
            </Link>
          }
        >
          You can explore the form, but the realm requires a transaction caller. No address supplied
          by the interface is trusted as proof of ownership.
        </InlineNotice>
      ) : !chainReady ? (
        <InlineNotice tone="warning" title="Realm not deployed on Onyx">
          The form is valid, but profile updates cannot be broadcast until the TrustLayer realm is
          deployed at the configured path. Read the{" "}
          <Link to="/docs#deployment" className="text-mint underline decoration-mint/30 underline-offset-2">
            deployment guide
          </Link>{" "}
          to publish the realm.
        </InlineNotice>
      ) : (
        <InlineNotice tone="success" title="Wallet and realm ready">
          Changes are signed in {wallet.provider ?? "your wallet"} and written by{" "}
          <span className="font-mono text-mint">{isNew ? "RegisterProfile" : "UpdateProfile"}</span>.
        </InlineNotice>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_0.85fr]">
        <form onSubmit={submit} className="space-y-5">
          <Card className="p-5 sm:p-6">
            <div className="flex items-center gap-2 border-b border-line/70 pb-4">
              <span className="flex size-7 items-center justify-center rounded-lg border border-line bg-white/[0.03] text-slate-400">
                <UserRound className="size-3.5" />
              </span>
              <div>
                <h2 className="text-[13px] font-medium text-white">
                  {isNew ? "Register a public profile" : "Profile metadata"}
                </h2>
                <p className="text-[11px] text-slate-500">
                  Public fields only. Private keys never leave your wallet.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              <Field
                label="Username"
                required
                htmlFor="username"
                hint="3–24 characters"
                error={touched ? usernameError : null}
              >
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-mono text-[13px] text-slate-600">
                    @
                  </span>
                  <Input
                    id="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    onBlur={() => setTouched(true)}
                    placeholder="yourname"
                    className="pl-8 font-mono"
                    maxLength={24}
                    disabled={!connected}
                  />
                </div>
                {duplicate ? (
                  <p className="text-[12px] text-rose">
                    That username is already registered to another wallet.
                  </p>
                ) : null}
              </Field>

              <Field
                label="Biography"
                required
                htmlFor="bio"
                hint={`${bio.length}/${MAX_BIO}`}
                error={touched ? bioError : null}
              >
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(event) => setBio(event.target.value.slice(0, MAX_BIO))}
                  placeholder="What do you build? Which protocols, communities or problems?"
                  maxLength={MAX_BIO}
                  disabled={!connected}
                />
              </Field>

              <Field
                label="Skills"
                required
                htmlFor="skills"
                hint={`${skillList.length}/${MAX_SKILLS}`}
                error={touched ? skillsError : null}
              >
                <Input
                  id="skills"
                  value={skills}
                  onChange={(event) => setSkills(event.target.value)}
                  placeholder="Gno, smart contracts, developer education"
                  disabled={!connected}
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {skillList.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-line bg-white/[0.02] px-2 py-1 text-[10px] text-slate-400"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </Field>

              <Field label="Location" htmlFor="location" hint="Optional">
                <Input
                  id="location"
                  value={location}
                  onChange={(event) => setLocation(event.target.value.slice(0, 60))}
                  placeholder="City, country"
                  maxLength={60}
                  disabled={!connected}
                />
              </Field>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-5">
              <div className="flex items-center gap-2 text-[10.5px] text-slate-500">
                <LockKeyhole className="size-3.5 text-mint/70" />
                {connected
                  ? `Signed by ${shortAddress(wallet.account?.address ?? "", 10, 6)}`
                  : "Read-only preview"}
              </div>
              <div className="flex items-center gap-2">
                <Link to="/dashboard">
                  <Button variant="ghost" size="sm">
                    Cancel
                  </Button>
                </Link>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!connected || !chainReady || !isValid}
                  loading={status === "pending"}
                  icon={<Save className="size-3.5" />}
                >
                  {status === "pending"
                    ? "Waiting for signature…"
                    : !connected
                      ? "Connect wallet to save"
                      : !chainReady
                        ? "Realm unavailable"
                        : isNew
                          ? "Register profile"
                          : "Save changes"}
                </Button>
              </div>
            </div>
          </Card>

          {status !== "idle" ? (
            <TxFeedback
              status={status}
              hash={txHash}
              error={error}
              successTitle={isNew ? "Profile registered on-chain" : "Profile updated on-chain"}
              successDetail={
                isNew
                  ? "Your wallet is now the canonical profile identity."
                  : "Your public profile now reflects the new metadata."
              }
              onRetry={() => {
                setStatus("idle");
                setError(null);
              }}
            />
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line/70 bg-[#080f17] p-4">
              <div className="flex items-center gap-2 text-[11.5px] font-medium text-slate-300">
                <ShieldCheck className="size-3.5 text-mint" /> Impersonation protection
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                The realm uses the transaction caller as the profile owner. Supplying another
                address in the UI has no effect.
              </p>
            </div>
            <div className="rounded-xl border border-line/70 bg-[#080f17] p-4">
              <div className="flex items-center gap-2 text-[11.5px] font-medium text-slate-300">
                <Fingerprint className="size-3.5 text-mint" /> Wallet is the identity
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                Usernames are display names. Reputation and attestation authority are always bound
                to the underlying wallet address.
              </p>
            </div>
          </div>
        </form>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-[13px] font-medium text-white">Live preview</div>
              <Badge tone="violet">Public</Badge>
            </div>
            <div className="mt-4 rounded-xl border border-line/80 bg-[#070d14] p-4">
              <div className="flex items-center gap-3">
                <Avatar address={wallet.account?.address ?? template.address} username={username || "you"} size="lg" verified />
                <div className="min-w-0">
                  <div className="truncate text-[15px] font-medium text-white">
                    @{username || "yourname"}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
                    {wallet.account
                      ? shortAddress(wallet.account.address, 12, 8)
                      : "Connect a wallet to bind this profile"}
                  </div>
                  <div className="mt-1.5">
                    <span
                      className="rounded-full border px-2 py-0.5 text-[9.5px]"
                      style={{
                        color: tier.color,
                        borderColor: `${tier.color}30`,
                        backgroundColor: `${tier.color}12`,
                      }}
                    >
                      {tier.label}
                    </span>
                  </div>
                </div>
              </div>
              <p className="mt-3 line-clamp-4 text-[11.5px] leading-relaxed text-slate-400">
                {bio || "Your biography will appear here."}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(skillList.length ? skillList : ["Your skills"]).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-line bg-white/[0.02] px-2 py-1 text-[10px] text-slate-400"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              <div className="mt-3 border-t border-line/60 pt-2.5 text-[10px] text-slate-600">
                {location || "Location"} · Joined {formatDate(ownProfile?.joinedAt ?? new Date().toISOString())}
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[10.5px] text-slate-500">
              <PencilLine className="size-3" />
              Preview updates as you type. Nothing is written until you sign.
            </div>
          </Card>

          <Card className="p-5">
            <div className="text-[13px] font-medium text-white">What gets written</div>
            <div className="mt-3 space-y-2.5">
              {[
                { label: "Function", value: isNew ? "RegisterProfile" : "UpdateProfile" },
                { label: "Caller", value: wallet.account ? shortAddress(wallet.account.address, 10, 8) : "—" },
                { label: "Network", value: wallet.account?.chainId ?? "onyx-1" },
                { label: "Fields", value: "username, bio, skills, location" },
                { label: "Visibility", value: "Public on Gno.land" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 text-[11px]">
                  <span className="text-slate-500">{row.label}</span>
                  <span className="truncate font-mono text-[10.5px] text-slate-300">{row.value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-[13px] font-medium text-white">
              <Wallet className="size-4 text-slate-500" /> Identity anchor
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-slate-500">
              Profiles are keyed to wallet addresses. If you change wallets, register a new profile
              and ask issuers to re-attest — reputation is intentionally not transferable.
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-mint/20 bg-mint/[0.04] px-3 py-2 text-[10.5px] text-mint">
              <CheckCircle2 className="size-3.5" /> Scores are derived from valid attestations only.
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

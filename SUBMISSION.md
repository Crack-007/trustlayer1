# TrustLayer — DoraHacks submission sheet

> Copy the sections below into the hackathon form. Replace every remaining `<placeholder>`.
> Do **not** add private keys, seed phrases, deploy keys, or private contact details to any public repo.

## Project name

**TrustLayer**

## Tagline

**Proof of contribution. Reputation you can verify.**

## Short description

TrustLayer is a decentralized reputation and verified contribution protocol built natively on Gno.land. Authorized issuers write on-chain contribution attestations; transparent category weights derive verifiable reputation scores; revoked records remain auditable but contribute zero points.

## Detailed description

TrustLayer is a decentralized reputation and verified contribution protocol built natively in **Gno** on the **Gno.land Onyx testnet (`onyx-1`)**. Wallet addresses are the canonical identity. Authorized issuers create on-chain contribution attestations. Reputation is derived transparently from active records only—never stored as an arbitrary editable score—and anyone can independently verify a profile, an attestation, its issuer authority, and its revocation status without a wallet or centralized database.

### Verified On-Chain Deployment (`onyx-1`)
- **Realm path:** `gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer`
- **gnoweb URL:** https://onyx.testnets.gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer
- **RPC:** `https://rpc.onyx.testnets.gno.land:443`
- **Admin / issuer address:** `g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6`

| Step | Function | Transaction hash |
| --- | --- | --- |
| Deploy realm | `addpkg` | `gYHlWZwEaAgOoISXiJchs8j/pN0st1D8J3szJmfXYwQ=` |
| Register profile (`@trustlayer.admin`) | `RegisterProfile` | `NS08ooZ1J0UWadY/fVu9fR7VCs45wi5OWUYQEqHSOBc=` |
| Authorize issuer | `AuthorizeIssuer` | `VVy4k5ajPvGUSNzSGebhlJHvLqw3BEmDngdp/bEEGZ0=` |
| Issue attestation #1 (`achievement`, +12 pts, active) | `IssueAttestation` | `uklJdzIvIdV3Zl+S8Htfd9ArxL0zSsNmJH3Ajx3ARY4=` |
| Issue attestation #2 (`community`, +8 pts, later revoked) | `IssueAttestation` | `In1qw4J31IdUI9CGcO63qC3opNw59ibJwYv3FOwP+og=` |
| Revoke attestation #2 (`att_44c1feb26efa0efc8d26ff63`, verified on-chain `2026-12-15T21:59:40Z`) | `RevokeAttestation` | *verified on-chain; tx hash not captured* |

Live verified records:
- **Active (`+12` pts):** `att_13c7e09b7d7378fe8597688a` (*Deployed TrustLayer on Onyx*)
- **Revoked (`0` pts counted):** `att_44c1feb26efa0efc8d26ff63` (*Onyx RPC Verification Test*)
- **Live score:** **12 points** (dropped cleanly from 20 → 12 after revocation)

### Architecture & Key Features
- **Gno Realm (`gno/trustlayer/`):** Zero-dependency realm with `gnomod.toml`, caller-based authorization (`cur realm`, `cur.IsCurrent()`, `cur.Previous().IsUserCall()`), duplicate protection, fixed category weights (`opensource` 15, `achievement` 12, `project` 10, `community` 8, `mentorship` 5), non-destructive revocation, JSON exports (`ProfilesJSON`, `AttestationsJSON`, `IssuersJSON`), and `Render(path)` for gnoweb. Verified with `gno v1.8.1` (`gno test`: 5/5 passing, `gno lint`: clean).
- **Frontend (React 19 + TypeScript + Vite + Tailwind CSS v4 + Recharts + HashRouter):** Landing, Connect, Dashboard, Public Profile, Edit Profile, Attestations, Attestation Detail, Issue Composer, Public Explorer, Independent Verification (`/verify`), Issuer Console, Admin Registry, Docs, and guided `/demo` page with copyable `gnokey` commands.
- **Onyx RPC & Adena / GnoConnect (`src/lib/gno.ts`):** Live `abci_query` (`vm/qeval_json` with `vm/qeval` fallback), base64 payload encoding, Onyx `ResponseBase.Data` decoding, wallet detection polling, recheck control, and embedded-iframe detection.
- **Honest Data States:** Displays clearly labelled `On-chain data` vs `Preview data`; never fakes transaction confirmations.

## Tags

`Gno.land` · `Onyx Testnet` · `Identity` · `Reputation` · `Verifiable Credentials` · `Web3` · `Infrastructure` · `Developer Tools` · `Open Source` · `Decentralized Identity` · `Adena` · `Gno`

## Links

| Field | Value |
| --- | --- |
| GitHub repository | `https://github.com/Crack-007/trustlayer1` *(ensure visibility is set to Public before submitting — currently returns HTTP 404)* |
| Demo video | `https://youtu.be/5wiaoosj_SU` |
| Website | `https://trustlayer2.netlify.app/` |
| X / Twitter | `<https://x.com/<handle>>` (optional) |
| LinkedIn | `<https://linkedin.com/in/<handle>>` (optional) |
| Gno.land testnet deployment (gnoweb) | `https://onyx.testnets.gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer` |
| Realm path | `gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer` |

## Team info

| Role | Name | DoraHacks username | Responsibilities |
| --- | --- | --- | --- |
| Solo builder / Protocol, Frontend & Design | `<name>` | `<@username>` | Gno realm, caller-based authorization, reputation engine, React app, Onyx RPC & Adena integration, deployment & docs |

## Contact info (private to organizers — do NOT commit to GitHub)

- Email: `<your-email>`
- Telegram: `<@handle>`
- Discord: `<handle>`
- Country / timezone: `<country, UTC offset>`

## Logo

- `public/trustlayer-logo.png` (512 × 512)
- `public/trustlayer-logo.svg` (vector source)
- Fallback default letter: **T**

## Pre-submission checklist

- [x] Realm deployed live on Onyx (`onyx-1`) and verified at `gnoweb HTTP 200`
- [x] Full live demo cycle executed (`RegisterProfile` → `AuthorizeIssuer` → `IssueAttestation` ×2 → `RevokeAttestation`, score 20 → 12)
- [x] Demo video uploaded and verified accessible (`https://youtu.be/5wiaoosj_SU`)
- [x] Live Netlify website deployed (`https://trustlayer2.netlify.app/`, confirmed serving patched `ResponseBase` build targeting `gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer`, Onyx RPC CORS enabled)
- [ ] Confirm GitHub repository `https://github.com/Crack-007/trustlayer1` is **Public** (currently returns HTTP 404 — or submit `https://github.com/Crack-007/trustlayer` after pushing the latest commit)
- [ ] Optional: add `RevokeAttestation` transaction hash if recovered from terminal history (state is already verified on-chain as `revoked` at `2026-12-15T21:59:40Z`)
- [ ] Fill in team name and DoraHacks username; keep email/Telegram in the private organizer field only

## Security note for judges

TrustLayer never requests or stores seed phrases or private keys. All signing happens inside Adena or the user's local `gnokey`. Writes are authorized by the live transaction caller inside the Gno realm (`cur realm` + `cur.IsCurrent()` + `cur.Previous().IsUserCall()`), never by an address supplied by the frontend.

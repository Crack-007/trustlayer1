# TrustLayer — DoraHacks submission sheet

> Copy the sections below into the hackathon form. Replace every `<placeholder>`.
> Do **not** add private keys, seed phrases, or private contact details to the public repo.

## Project name

**TrustLayer**

## Tagline

**Proof of contribution. Reputation you can verify.**

## Short description

TrustLayer is a decentralized reputation and verified contribution protocol on Gno.land. Authorized issuers sign contribution attestations; the protocol derives transparent reputation scores; anyone can independently verify a profile, an attestation, and its revocation state.

## Detailed description

TrustLayer turns verified work into portable, on-chain credentials. A wallet address is the canonical identity. Authorized issuers write attestations containing the recipient, contribution title, description, category, evidence reference, timestamp, and status. The realm calculates reputation from active records using fixed, published category weights. Revoked records remain publicly auditable but stop contributing points.

The application includes a premium landing page, wallet connection interface, dashboard, public profile, profile editor, attestation history, attestation verification, issuance composer, public explorer, issuer console, administrator registry, and protocol documentation. It integrates with Adena / GnoConnect and reads live state from the Gno.land Onyx testnet. The Gno realm enforces issuer permissions, revocation rules, input validation, duplicate protection, and caller-identity-based authorization. The frontend never trusts a wallet address supplied by the interface as proof of transaction ownership.

The hosted build displays a clearly-labelled preview dataset when the realm is not deployed; it never fakes transaction confirmations. Deploy the realm to Onyx to switch to live on-chain data.

## Tags

`Gno.land` · `Onyx Testnet` · `Identity` · `Reputation` · `Verifiable Credentials` · `Web3` · `Infrastructure` · `Developer Tools` · `Open Source` · `Decentralized Identity` · `Adena` · `Gno`

## Links

| Field | Value |
| --- | --- |
| GitHub repository | `https://github.com/<your-username>/trustlayer` |
| Demo video | `<YouTube / Loom / Vimeo / direct .mp4 link>` |
| Website | `<deployed frontend URL>` |
| X / Twitter | `<https://x.com/<handle>>` (optional) |
| LinkedIn | `<https://linkedin.com/in/<handle>>` (optional) |
| Other | `https://onyx.testnets.gno.land/r/<admin-address>/trustlayer` (deployed realm) |

## Team info

| Role | Name | DoraHacks username | Responsibilities |
| --- | --- | --- | --- |
| Protocol / smart contracts | `<name>` | `<@username>` | Gno realm, permissions, reputation engine |
| Frontend / full-stack | `<name>` | `<@username>` | React app, Gno RPC, wallet integration |
| Product / design | `<name>` | `<@username>` | UX, design system, demo narrative |
| Growth / documentation | `<name>` | `<@username>` | Docs, submission, community |

## Contact info (private to organizers)

- Email: `<your-email>`
- Telegram: `<@handle>`
- Discord: `<handle>`
- Country / timezone: `<country, UTC offset>`

## Logo

Use the uploaded square logo:

- `public/trustlayer-logo.png` (512 × 512)
- `public/trustlayer-logo.svg` (vector source)

If the form does not accept SVG, upload the PNG. If upload fails, choose the default letter **T**.

## Demo video outline (3–5 minutes)

1. **0:00–0:30** — Landing page and the trust gap: self-reported work vs. verifiable contribution.
2. **0:30–1:15** — Connect Adena on Onyx (`onyx-1`), register a profile, show the public profile.
3. **1:15–2:15** — Administrator authorizes an issuer; issuer signs an attestation; show the transaction hash on gnoweb.
4. **2:15–3:00** — Recipient profile shows the new record and updated reputation score.
5. **3:00–3:45** — Public explorer and `/verify` resolve the record independently.
6. **3:45–4:15** — Revoke the attestation; show the record remains visible but no longer contributes.
7. **4:15–5:00** — Admin registry, category weights, security model, and why Gno.land is the foundation.

## Required before submitting

- [ ] Public GitHub repository with source, README, and license
- [ ] Demo video link (YouTube, Vimeo, Loom, or direct `.mp4`)
- [ ] Deployed website link (or at minimum a local demo link for organizers)
- [ ] Realm path on Onyx + transaction hashes
- [ ] Team member DoraHacks usernames
- [ ] Private contact email / Telegram

## Security note for judges

TrustLayer never requests or stores seed phrases or private keys. All signing happens inside the wallet. Writes are authorized by the transaction caller inside the Gno realm, not by an address supplied by the frontend.

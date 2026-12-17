# TrustLayer

**Proof of contribution. Reputation you can verify.**

TrustLayer is a decentralized reputation and verified contribution protocol built
natively in **Gno** for **Gno.land**. Wallet addresses are the canonical identity.
Authorized issuers sign contribution attestations. Reputation is derived from valid
records using transparent category weights. Anyone can inspect and independently
verify a profile, an attestation, an issuer and a revocation state.

> This is not an EVM/Solidity application. The smart contract is a Gno realm.
> Wallet integration is GnoConnect (Adena). No centralized database is used for
> protocol state.

---

## Live deployment (Onyx testnet)

| Item | Value |
| --- | --- |
| Network | Gno.land Onyx testnet (`onyx-1`) |
| RPC | `https://rpc.onyx.testnets.gno.land:443` |
| Realm path | `gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer` |
| gnoweb URL | <https://onyx.testnets.gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer> |
| Admin address | `g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6` |
| Demo video | <https://youtu.be/5wiaoosj_SU> |
| Live website | <https://trustlayer2.netlify.app/> |

### Verified on-chain demo transactions

| Step | Function | Transaction hash |
| --- | --- | --- |
| Deploy realm | `addpkg` | `gYHlWZwEaAgOoISXiJchs8j/pN0st1D8J3szJmfXYwQ=` |
| Register profile (`@trustlayer.admin`) | `RegisterProfile` | `NS08ooZ1J0UWadY/fVu9fR7VCs45wi5OWUYQEqHSOBc=` |
| Authorize issuer | `AuthorizeIssuer` | `VVy4k5ajPvGUSNzSGebhlJHvLqw3BEmDngdp/bEEGZ0=` |
| Issue attestation #1 (`achievement`, +12 pts, active) | `IssueAttestation` | `uklJdzIvIdV3Zl+S8Htfd9ArxL0zSsNmJH3Ajx3ARY4=` |
| Issue attestation #2 (`community`, +8 pts, later revoked) | `IssueAttestation` | `In1qw4J31IdUI9CGcO63qC3opNw59ibJwYv3FOwP+og=` |
| Revoke attestation #2 (`att_44c1feb26efa0efc8d26ff63`, verified on-chain `2026-12-15T21:59:40Z`) | `RevokeAttestation` | *verified on-chain; tx hash not captured* |

Live verified attestation IDs:
- Active (`+12` pts): `att_13c7e09b7d7378fe8597688a` (*Deployed TrustLayer on Onyx*)
- Revoked (`0` pts counted): `att_44c1feb26efa0efc8d26ff63` (*Onyx RPC Verification Test*)

---

## What is included

| Area | Location |
| --- | --- |
| React + TypeScript frontend | `src/` |
| Gno realm (smart contract) | `gno/trustlayer/trustlayer.gno` |
| Gno realm tests | `gno/trustlayer/trustlayer_test.gno` |
| Wallet / RPC integration | `src/lib/gno.ts` |
| Reputation engine (client projection) | `src/lib/reputation.ts` |
| Application state & transaction feedback | `src/context/AppContext.tsx` |

### Product surfaces

- Premium landing page with live protocol metrics and an interactive reputation simulator
- Wallet connection and network setup (`/connect`)
- Reputation dashboard (`/dashboard`)
- Public profile and profile editing (`/profile`, `/profile/edit`)
- Attestation history and detail/verification (`/attestations`, `/attestations/:id`)
- Issuance composer (`/issue`)
- Public explorer (`/explorer`) and independent verification (`/verify`)
- Issuer console (`/issuer`) and administrator registry (`/admin`)
- Protocol documentation and deployment guide (`/docs`)

---

## Data honesty

If the configured realm is unreachable or not deployed at the configured path,
the application shows a **clearly-labelled preview dataset** for inspection.
Preview data is never presented as on-chain state, and the app never resolves a
failed or missing transaction as successful.

When the realm is readable on Onyx, the app switches to **live on-chain data**
automatically (`On-chain data` vs `Preview data`). Write transactions require a
connected Gno wallet on `onyx-1` (or signing directly via `gnokey`).

---

## Quick start

```bash
npm install
cp .env.example .env
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

### Environment

```dotenv
VITE_TRUSTLAYER_REALM=gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer
```

If unset, the app defaults to `gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer`.

---

## Wallet setup (Adena / GnoConnect)

1. Install Adena from <https://adena.app>.
2. Create or import an account. **Never share your seed phrase.**
3. Add or switch to the Onyx testnet: chain ID `onyx-1`.
4. Fund the account with test GNOT from <https://faucet.gno.land>.
5. Open TrustLayer and approve the GnoConnect session.

The document head includes GnoConnect metadata:

```html
<meta name="gnoconnect:rpc" content="rpc.onyx.testnets.gno.land:443" />
<meta name="gnoconnect:chainid" content="onyx-1" />
<meta name="gnoconnect:txdomains" content="auto" />
```

The app detects `window.adena` (and a `window.gnoConnect` fallback), reads the
account with `GetAccount`, switches networks when needed, and signs writes with
`DoContract` `/vm.m_call` messages. Signing never leaves the wallet.

---

## Deploying the Gno realm

Requirements: `gnokey` and a funded Onyx account.

1. **Set the administrator** in `gno/trustlayer/trustlayer.gno`:

   ```go
   var admin = "g1<your-admin-wallet-address>"
   ```

   The shipped placeholder is intentionally invalid, so an unconfigured realm
   cannot silently grant administrator authority.

2. **Add the package** (namespaced by the deploying wallet on Onyx):

   ```bash
   gnokey maketx addpkg \
     -pkgdir ./gno/trustlayer \
     -pkgpath "gno.land/r/<your-address>/trustlayer" \
     -gas-fee 1000000ugnot \
     -gas-wanted 60000000 \
     -chainid onyx-1 \
     -remote https://rpc.onyx.testnets.gno.land:443 \
     <keyname>
   ```

3. **Configure the frontend** with the deployed path in `.env`:

   ```dotenv
   VITE_TRUSTLAYER_REALM=gno.land/r/<your-address>/trustlayer
   ```

4. **Authorize an issuer** from the admin console (or `gnokey maketx call`).
5. **Issue an attestation** from the issuer console.
6. **Verify** the record in the public explorer or directly on gnoweb.

### Network

| Setting | Value |
| --- | --- |
| Network | Gno.land Onyx testnet |
| Chain ID | `onyx-1` |
| RPC | `https://rpc.onyx.testnets.gno.land:443` |
| gnoweb | `https://onyx.testnets.gno.land` |
| Faucet | `https://faucet.gno.land` |

### Running the demo without a wallet (gnokey)

The frontend reads live realm state through the public Onyx RPC, so you can demonstrate a real
deployment even before Adena detection is working. Sign the write transactions with `gnokey`
using the same keys you funded.

```bash
# Register a recipient profile (the key becomes the profile owner)
gnokey maketx call \
  -pkgpath "gno.land/r/<admin-address>/trustlayer" \
  -func "RegisterProfile" \
  -args "mira" \
  -args "Protocol engineer building verifiable reputation infrastructure." \
  -args "Gno, React, Developer education" \
  -args "Berlin, DE" \
  -gas-fee 4000ugnot -gas-wanted 3000000 \
  -chainid onyx-1 \
  -remote https://rpc.onyx.testnets.gno.land:443 \
  recipient

# Authorize an issuer (administrator only)
gnokey maketx call \
  -pkgpath "gno.land/r/<admin-address>/trustlayer" \
  -func "AuthorizeIssuer" \
  -args "g1<issuer-address>" \
  -gas-fee 4000ugnot -gas-wanted 2000000 \
  -chainid onyx-1 \
  -remote https://rpc.onyx.testnets.gno.land:443 \
  admin

# Issue an attestation (authorized issuer only)
gnokey maketx call \
  -pkgpath "gno.land/r/<admin-address>/trustlayer" \
  -func "IssueAttestation" \
  -args "g1<recipient-address>" \
  -args "Shipped the TrustLayer explorer" \
  -args "Designed and delivered the public explorer, including verification views." \
  -args "project" \
  -args "https://gno.land" \
  -gas-fee 4000ugnot -gas-wanted 3000000 \
  -chainid onyx-1 \
  -remote https://rpc.onyx.testnets.gno.land:443 \
  issuer

# Revoke an attestation (original issuer or administrator)
gnokey maketx call \
  -pkgpath "gno.land/r/<admin-address>/trustlayer" \
  -func "RevokeAttestation" \
  -args "att_<attestation-id>" \
  -gas-fee 4000ugnot -gas-wanted 2000000 \
  -chainid onyx-1 \
  -remote https://rpc.onyx.testnets.gno.land:443 \
  issuer
```

The guided `/demo` page contains the same commands with copy buttons. After each transaction,
open `/explorer`, `/profile/<recipient-address>` and `/verify` to inspect the live result.

---

## Reputation engine

Reputation is a pure function of **active** attestations. Revoked records remain
readable but contribute zero points. The frontend cannot write a score.

| Category | Weight |
| --- | --- |
| Completed project | 10 |
| Open-source contribution | 15 |
| Community contribution | 8 |
| Professional achievement | 12 |
| Mentorship | 5 |

```text
reputation(address) = Σ categoryWeight(a.category)
                      for all a where a.recipient == address
                      and a.status == "active"
```

The client projection lives in `src/lib/reputation.ts`; the authoritative logic
is `ReputationOf` / `CategoryPoints` in the realm.

---

## Security model

- **Caller identity:** writes use the transaction caller from the realm. Frontend
  addresses are never trusted as proof of ownership.
- **Permissioned issuance:** `IssueAttestation` requires an authorized issuer.
- **Restricted revocation:** `RevokeAttestation` requires the original issuer or
  the administrator. Records are never deleted.
- **Registry control:** only the administrator may call `AuthorizeIssuer` /
  `RevokeIssuer`.
- **Input validation:** username policy, biography/title/description lengths,
  category membership, evidence URL format and duplicate records.
- **Impersonation resistance:** profiles are keyed to caller addresses; usernames
  are display metadata.
- **Key hygiene:** no seed phrases or private keys are requested, stored or
  transmitted. All signing happens inside the wallet.

### Duplicate attestations

An identical active record (same issuer, recipient and title) is rejected. A
revoked record does not block a future, corrected issuance.

### Revocation semantics

Revocation does not delete history. The record remains public for auditability,
with `status = revoked`, a revocation timestamp and the revoking address.

---

## Realm API

| Function | Access |
| --- | --- |
| `RegisterProfile(username, bio, skills, location)` | Any wallet |
| `UpdateProfile(username, bio, skills, location)` | Profile owner |
| `AuthorizeIssuer(address)` | Administrator |
| `RevokeIssuer(address)` | Administrator |
| `IssueAttestation(recipient, title, description, category, evidence)` | Authorized issuer |
| `RevokeAttestation(id)` | Original issuer or administrator |
| `ProfileOf`, `ProfileByUsername`, `AttestationOf` | Public read |
| `ReputationOf`, `BreakdownOf`, `CategoryPoints` | Public read |
| `ProfilesJSON`, `AttestationsJSON`, `IssuersJSON` | Public read (client projections) |
| `Render(path)` | gnoweb view |

The realm emits no tokens and holds no funds.

---

## Testing

Pure realm helpers can be tested with the Gno toolchain:

```bash
gno test ./gno/trustlayer
```

`gno/trustlayer/trustlayer_test.gno` covers category weights, username policy,
attestation ID uniqueness, and the rule that revoked records do not contribute to
reputation.

Frontend build check:

```bash
npm run build
```

---

## Project structure

```text
gno/trustlayer/          Gno realm + tests
src/
  components/            Design system, layout, wallet, cards, charts
  context/               Wallet, RPC, dataset and toast state
  data/                  Clearly-labelled preview dataset
  lib/                   Reputation engine, Gno RPC/wallet client
  pages/                 Landing, Connect, Dashboard, Profile, EditProfile,
                         Attestations, AttestationDetail, Issue, Explorer,
                         Verify, IssuerConsole, Admin, Docs
```

---

## Demonstration flow

1. Connect a wallet on Onyx.
2. Register a profile.
3. Have the administrator authorize an issuer.
4. Issue a verified contribution attestation.
5. Inspect the transaction confirmation and the recipient profile.
6. Open the public verification page.
7. Revoke the attestation and confirm the updated score.

Writes require the deployed realm and an authorized wallet. The interface always
reflects the actual pending, successful or failed transaction state.

---

Built with React, TypeScript, Tailwind CSS, Gno, and GnoConnect.
Testnet software — not financial advice.

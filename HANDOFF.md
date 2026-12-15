# TrustLayer — Build Handoff

> Hand this file to a coding agent to continue the build. It contains public addresses,
> repository links, deployment status, known issues, and next steps. It does **not**
> contain private keys or seed phrases.

## Project

- **Name:** TrustLayer
- **Tagline:** Proof of contribution. Reputation you can verify.
- **Stack:** React 19 + TypeScript + Vite + Tailwind CSS v4, Recharts, React Router (HashRouter), Gno realm on Gno.land Onyx testnet, Adena / GnoConnect wallet.
- **Local workspace:** `/home/user/sandbox`
- **GitHub:**
  - Original repo: https://github.com/Crack-007/trustlayer
  - Production repo: https://github.com/Crack-007/trustlayer1 (latest build)
- **Netlify:** frontend deployed from `trustlayer1` (config in `netlify.toml`)
- **Latest pushed commit on `trustlayer1`:** `b5681ad` (Onyx RPC fix)

## Current status

| Area | Status |
| --- | --- |
| Frontend | Built and deployed to Netlify |
| GitHub | Both repos pushed; `trustlayer1` has the latest RPC fix |
| Onyx RPC client | Fixed and validated |
| Gno realm | Written, not yet deployed |
| Realm path | `gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer` |
| Gnoweb URL | https://onyx.testnets.gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer |
| Admin address | `g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6` (valid bech32) |
| Data mode | Preview dataset (realm not deployed) |
| Adena detection | Polling + recheck implemented; may fail in preview iframes |
| Demo guide | `/demo` implemented |
| Submission sheet | `SUBMISSION.md` |
| Logo | `public/trustlayer-logo.png` (512×512), `public/trustlayer-logo.svg` |

## What is implemented

### Application pages
- `/` landing page
- `/connect` wallet + network setup
- `/dashboard` reputation dashboard
- `/profile` and `/profile/:address` public profile
- `/profile/edit` profile registration/editing
- `/attestations` history with search/filter/sort
- `/attestations/:id` detail + independent verification + revocation
- `/issue` attestation composer
- `/explorer` public explorer (profiles/attestations/issuers)
- `/verify` public verification lookup
- `/issuer` issuer console
- `/admin` administrator issuer registry
- `/docs` protocol documentation
- `/demo` guided live-demo page with copyable gnokey commands
- `*` 404

### Core libraries
- `src/lib/gno.ts`
  - Adena/GnoConnect detection, connect, network switch, `DoContract` calls
  - Onyx RPC: `status` uses `["0"]`; `abci_query` data is base64-encoded
  - TypedValue JSON extraction from `{"results":[{"V":{"value":"..."}}]}`
  - `evalRealm`, `loadRealmSnapshot`, `fetchNetworkStatus`, `waitForTransaction`
  - `REALM_PATH` from `VITE_TRUSTLAYER_REALM` or fallback `gno.land/r/trustlayer/v1`
- `src/lib/reputation.ts`
  - Category weights: project 10, open-source 15, community 8, achievement 12, mentorship 5
  - Reputation calculation, tiers, percentile, formatting, validation
- `src/data/preview.ts`
  - Clearly-labelled preview dataset (8 profiles, 4 issuers, 32 attestations)
  - Never presented as live on-chain state
- `src/context/AppContext.tsx`
  - Wallet state, network state, realm probing, dataset, toasts
  - Wallet detection polling for late Adena injection
  - `detectWallet()` exposed for recheck
- `src/components/ui.tsx`, `charts.tsx`, `layout.tsx`, `cards.tsx`, `wallet.tsx`, `WalletModal.tsx`, `brand.tsx`
- `src/pages/*` all product surfaces

### Gno realm
- `gno/trustlayer/trustlayer.gno`
- Crossing functions:
  - `RegisterProfile`
  - `UpdateProfile`
  - `AuthorizeIssuer`
  - `RevokeIssuer`
  - `IssueAttestation`
  - `RevokeAttestation`
  - `TransferAdmin`
- Read projections: `ProfileOf`, `ProfileByUsername`, `AttestationOf`, `ReputationOf`, `BreakdownOf`, `AttestationsOf`, `Issuers`, `TotalPoints`, `CategoryPoints`, `AdminAddress`
- JSON exports: `ProfilesJSON`, `AttestationsJSON`, `IssuersJSON`
- `Render` for gnoweb
- Tests: `gno/trustlayer/trustlayer_test.gno`

## Deployment state

### Frontend
- Netlify deployment connected to `trustlayer1`
- Build command: `npm run build`
- Publish directory: `dist/`
- Config: `netlify.toml`
- HashRouter used so static hosting works without server rewrites
- Netlify env var: `VITE_TRUSTLAYER_REALM=gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer`
- If the env var is added after a deploy, trigger **Deploys → Trigger deploy → Deploy site**

### Gno realm — not deployed yet
1. Set admin in `gno/trustlayer/trustlayer.gno`:
   ```go
   var admin = "g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6"
   ```
2. Deploy with a funded key that controls that address:
   ```bash
   gnokey maketx addpkg \
     -pkgdir ./gno/trustlayer \
     -pkgpath "gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer" \
     -gas-fee 1000000ugnot \
     -gas-wanted 60000000 \
     -chainid onyx-1 \
     -remote https://rpc.onyx.testnets.gno.land:443 \
     <keyname>
   ```
3. Set Netlify env:
   ```dotenv
   VITE_TRUSTLAYER_REALM=gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer
   ```
4. Redeploy Netlify.

### Onyx network
- RPC: `https://rpc.onyx.testnets.gno.land:443`
- Chain ID: `onyx-1`
- gnoweb: `https://onyx.testnets.gno.land`
- Faucet: `https://faucet.gno.land`
- RPC was validated live (block height ~1,877,665 at test time)
- `status` must be called with `["0"]`
- `abci_query` data must be base64-encoded

## Credentials / access

- Deploy keys are stored in the workspace under `.deploy/` and are ignored by Git:
  - `.deploy/id_ed25519` → `Crack-007/trustlayer`
  - `.deploy/id_ed25519_vercel` → `Crack-007/trustlayer1` (Netlify-connected repo; filename is legacy)
- Public keys were added as GitHub deploy keys with write access.
- **Never commit `.deploy/` or any key material.**
- Delete the deploy keys after the final push if no longer needed.
- No seed phrases or private keys are stored in the app.

## Known issues

1. **Realm not deployed** → app shows preview dataset. This is intentional and clearly labelled.
2. **Adena detection** → works when injected; preview iframes block extensions. Open the app in a top-level Chromium tab and allow Adena site access. `/connect` has a Recheck button.
3. **Admin placeholder** → must be changed to `g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6` before deploying, or admin actions will fail.
4. **Git state resets** → the workspace may lose `.git` between agent turns. Reinitialize, commit, and push again when needed.
5. **Two GitHub repos** → `trustlayer` and `trustlayer1`; `trustlayer1` has the latest fix. Netlify is connected to `trustlayer1`.

## Commands

```bash
# develop
npm run dev

# typecheck + build
npx tsc --noEmit
npm run build

# push to the Netlify-connected repo (remote name "vercel" is a legacy label)
chmod 600 .deploy/id_ed25519_vercel
GIT_SSH_COMMAND="ssh -i $PWD/.deploy/id_ed25519_vercel -o IdentitiesOnly=yes -o BatchMode=yes" \
  git push vercel main:main
```

## Next steps

1. Set the admin address in the realm.
2. Deploy the realm to Onyx with `gnokey`.
3. Set `VITE_TRUSTLAYER_REALM` in Netlify and redeploy.
4. Confirm the app shows **On-chain data**.
5. Run the live demo cycle: register profile → authorize issuer → issue attestation → verify → revoke.
6. Record the demo video.
7. Complete the DoraHacks form using `SUBMISSION.md`.
8. Update `README.md` with the live realm path and tx hashes.
9. Delete the deploy keys after the final push.

## Form field answers

**Realm or package path**
```
gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer
```

**Gno.land testnet deployment link**
```
https://onyx.testnets.gno.land/r/g1czau33640l6rukkncsn2j3qx6yja6pw7agqsw6/trustlayer
```

Use these only after the realm is deployed. Before deployment, use the Netlify app URL and state that the realm deployment is pending.

## Honesty / security principles

- Never present preview records as on-chain results.
- Never fake a transaction confirmation.
- Never request seed phrases or private keys.
- All signing happens in the wallet or with the user's own `gnokey` key.
- Reputation is derived from valid attestations; the frontend cannot write scores.

# Push TrustLayer to GitHub

The repository is already committed locally on `main`.

## 1. Create an empty GitHub repository

1. Go to <https://github.com/new>.
2. Name it `trustlayer`.
3. Choose **Public**.
4. Do **not** add a README, `.gitignore`, or license (the project already has files).
5. Click **Create repository**.

## 2. Authenticate

### Option A — HTTPS with a Personal Access Token (recommended)

1. GitHub → Settings → Developer settings → Personal access tokens → **Tokens (classic)**.
2. Generate a token with `repo` scope.
3. When `git push` asks for a password, paste the token (not your GitHub password).

### Option B — SSH

```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
cat ~/.ssh/id_ed25519.pub
```

Add the public key to GitHub → Settings → SSH and GPG keys.

Test:

```bash
ssh -T git@github.com
```

## 3. Push

From the project root:

```bash
./scripts/push-to-github.sh git@github.com:<your-username>/trustlayer.git
```

or HTTPS:

```bash
./scripts/push-to-github.sh https://github.com/<your-username>/trustlayer.git
```

## 4. Update the commit author (optional)

The local commit uses a neutral placeholder author. To use your own name:

```bash
git commit --amend --author="Your Name <you@example.com>" --no-edit
git push --force-with-lease
```

## 5. Verify

Open `https://github.com/<your-username>/trustlayer` and confirm:

- `README.md` is visible
- `gno/trustlayer/trustlayer.gno` is present
- `public/trustlayer-logo.png` is present
- `.env` is **not** present
- `node_modules/` is **not** present

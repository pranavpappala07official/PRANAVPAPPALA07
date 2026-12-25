# Harshitha's Birthday Surprise — Cloudflare Pages

## What's included
- Mobile-first birthday page with a locked opening screen.
- Her four supplied photos in `public/photos/`.
- Passcode entry is checked by a Pages Function on the server.
- A signed, 12-hour, HttpOnly + Secure + SameSite=Strict session cookie.
- No passcode is embedded in the public HTML or JavaScript.

## Important security note
The current passcode `1704` is only four digits and is easy to guess. For a genuinely private surprise, use a longer secret (ideally 8–12+ random characters) instead. The server-side check prevents visitors from reading the passcode from page source, but a short passcode is not strong authentication.

This starter does not implement durable per-IP rate limiting. Before sharing publicly, create a Cloudflare WAF rate-limiting rule for `POST /api/unlock` (for example, challenge or block repeated requests from the same IP over a short window). Cloudflare's dashboard options and plan availability can vary.

## Deploy using the Cloudflare dashboard
1. Create a GitHub repository and upload the contents of this folder.
2. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the repository.
4. Set the build command to empty / none and the build output directory to `public`.
5. Deploy.
6. Open the Pages project → **Settings → Variables and Secrets** (or Functions/Environment settings, depending on the dashboard layout).
7. Add these as **secrets**, not plain public variables:
   - `PASSCODE` = `1704` (or replace it with a stronger passphrase)
   - `SESSION_SECRET` = a long random secret (at least 32 random bytes, represented as hex)
8. Redeploy after adding secrets.

## Generate a SESSION_SECRET
PowerShell:
```powershell
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
-join ($bytes | ForEach-Object { $_.ToString("x2") })
```
Copy the output into the `SESSION_SECRET` secret in Cloudflare.

## Deploy using Wrangler (optional)
Install Node.js, then:
```bash
npm install -g wrangler
wrangler login
wrangler pages project create harshitha-birthday
wrangler pages secret put PASSCODE --project-name harshitha-birthday
wrangler pages secret put SESSION_SECRET --project-name harshitha-birthday
wrangler pages deploy public --project-name harshitha-birthday
```
When prompted, enter the secret values. Keep them private.

## Test locally
From the project folder:
```bash
npx wrangler pages dev public
```
For local testing, create a `.dev.vars` file in the project root:
```text
PASSCODE=1704
SESSION_SECRET=replace-with-a-long-random-secret
```
Do not upload `.dev.vars` to GitHub. It is excluded by `.gitignore`.

## Change photos or message
Replace files in `public/photos/` while keeping the same filenames, or update the image paths in `public/index.html`. Edit the birthday wish directly in `public/index.html`.

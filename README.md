# Cloutfolio deployment

This folder is the standalone Git repository. Keep the original hosted site online during migration. Use Node 24 and npm. Run commands from this folder.

## 1. Account and staging

Run `npm ci`, `npm test`, `npm run db:local` and `npm run dev` for local development. Local data stays under .wrangler. Stop the dev server with Ctrl+C.

1. Run `npx wrangler login` and approve the browser prompt. Run `npx wrangler whoami` to verify the account. If multiple accounts appear, choose the intended one with CLOUDFLARE_ACCOUNT_ID.
2. Run `npx wrangler d1 list`. If cloutfolio is absent, run `npx wrangler d1 create cloutfolio`. If it exists, verify its contents and ownership before using it.
3. Replace only the all-zero database_id in wrangler.jsonc with the actual D1 UUID. Keep binding DB and migrations_dir drizzle.
4. Review `npm run db:remote` and apply the two pending migrations. Run `npx wrangler deploy --dry-run`, then `npm run deploy`. Complete workers.dev subdomain setup if prompted.
5. Check the returned URL, /creator/, /brand/, post links, scroll motion and waitlist form. Anonymous /admin/waitlist.csv?role=all must return 403 before Access setup. No email is sent unless RESEND_API_KEY and WELCOME_FROM are set. Leave these unset for now.

## 2. GitHub

Create an empty private repository named cloutfolio under your chosen GitHub account. Do not initialize with a README. Confirm git status lists no secrets or subscriber data. Run `git remote add origin https://github.com/OWNER/cloutfolio.git` replacing OWNER, then `git push -u origin main`. Authenticate with GitHub's browser flow or GitHub Desktop. Do not commit tokens.

In Cloudflare Workers & Pages open cloutfolio → Settings → Builds → connect the existing GitHub repository. Grant the GitHub app access only to this repository. Use main, repository root, Node 24, build command `npm test`, deploy command `npx wrangler deploy`. Disable nonproduction deploys that would use production D1. Keep migrations as a separate reviewed step before changes that require new columns. Push a small change and check the deployment log.

## 3. Domain and mailbox

1. Confirm cloutfolio.xyz is active in GoDaddy. Add the existing domain to the intended Cloudflare account. Preserve a copy of the current DNS records and nameservers.
2. Compare Cloudflare's imported records against GoDaddy, including MX, SPF, DKIM, DMARC, email verification and mail hostnames. Keep email hosts DNS-only. If DNSSEC is active, coordinate removing the old DS before switching nameservers.
3. In GoDaddy set the domain's nameservers to the exact pair assigned by Cloudflare. Wait for the zone to become active. Re-enable DNSSEC with Cloudflare's new DS when ready. Test incoming and outgoing mail.
4. Add cloutfolio.xyz under the Worker's Settings → Domains & Routes → Custom Domain. Review conflicting records before changing them. Verify HTTPS and both passport paths. Set PUBLIC_ORIGIN to https://cloutfolio.xyz.

## 4. Restrict subscriber access

In Cloudflare Zero Trust configure an identity provider, then Access → Applications → Add → Self-hosted. Protect cloutfolio.xyz/admin/* only. Allow the designated owner's exact email only. In Worker settings configure ACCESS_ISSUER as https://TEAM.cloudflareaccess.com without a trailing slash, ACCESS_AUD as the application's audience tag, and WAITLIST_OWNER as the approved email secret. Keep the latter out of Git. Persist nonsecret configuration in wrangler.jsonc vars before the next deploy. The Worker rejects missing or invalid signed Access tokens even through workers.dev.

Verify the owner's dashboard and all three downloads. Test signed-out access and confirm anonymous visitors can still join. Test a signup using an address you control and check that duplicate submissions count once per role.

## 5. Data and QR continuity

The previous Sites database is independent. Export the current subscriptions privately and reconcile both lists before announcing the switch. Preserve original role, timestamps and consent, and preserve any unsubscribe tokens via a secure database transfer if previously used. Do not resend welcomes during import. Never upload subscriber lists to GitHub. Repeat the reconciliation for late signups, then point old forms to the new homepage. Keep the original QR destinations accessible. Existing PDF QR codes still use the original host. Regenerate the PDFs after the custom domain works. Roll back by restoring the previous routing if checks fail. Keep both databases until counts and access have been verified.

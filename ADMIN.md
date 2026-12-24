# Waitlist dashboard release

## Preview

Use Node 24. Run `npm ci`, `npm test` and `node preview-admin.mjs`. Open http://127.0.0.1:8779/admin/waitlist. The local preview is entirely synthetic and resets on restart. It does not authenticate, access production D1 or send mail. Do not expose this preview server publicly.

## Resend email OTP and manual release

Use the standalone cloutfolio folder with Node 24. No Google client, new email provider, webhook or Zero Trust subscription is required for admin login.

1. Run `npm test`, `npx wrangler whoami`, `npx wrangler secret list` and `npx wrangler d1 migrations list DB --remote`. Verify the production account and RESEND_API_KEY. Keep WELCOME_FROM configured for your verified Resend domain. No new secret is needed. Keep these credentials out of Git.
2. Apply pending migrations before the push. For the existing dashboard expect 0003_admin_auth.sql (sessions) and 0004_admin_codes.sql (codes), or just 0004 if 0003 is already installed. Review any other pending migrations separately. Run `npm run db:remote` once if needed, then confirm no pending migrations remain. Do not recreate an existing table.
3. Review `git status --short`. Stage otp-auth.mjs, worker.mjs, dashboard.mjs, test.mjs, drizzle/0003_admin_auth.sql, drizzle/0004_admin_codes.sql, README.md and ADMIN.md. If google-auth.mjs was tracked, stage its deletion too. Commit and push main. Check the production commit in Workers Builds. Use `npm run deploy` only if automated deployment is disabled.
4. If a separate Access application already protects /admin/*, it may intercept requests before the Worker. Only remove the overlapping policy after the protected Worker is deployed and verified. Use https://cloutfolio.xyz/admin/waitlist directly.
5. Enter the exact owner email in otp-auth.mjs and use the six-digit email code in the same browser. Codes expire after five minutes, with five attempts per code, one request per minute and at most five per rolling hour. A repeated request from the same browser replaces the old challenge. Check Resend logs if delivery fails. Never share codes or screenshots of active codes. The sender is shared with welcome emails, but sign-in messages are independent of waitlist subscriptions.
6. Verify dashboard data and CSV export. Sign out and confirm /admin/data and /admin/waitlist.csv?role=all reject anonymous access. Sessions expire after eight hours. Emergency revocation in D1 uses DELETE FROM admin_auth WHERE kind='session'. Keep the admin mailbox secured with MFA.

## Email analytics (separate setup)

1. In Resend → Webhooks add https://cloutfolio.xyz/api/resend. Select email.delivered, email.bounced, email.failed, email.delivery_delayed, email.complained, email.suppressed, email.opened and email.clicked where available. Scope to the sending domain where supported. Add the endpoint's signing secret as RESEND_WEBHOOK_SECRET in the production Worker's runtime Secrets. This is separate from the sending API key. Verify endpoint status in Resend. Open and click events depend on tracking settings. Review privacy disclosures before enabling tracking.
2. Sign in at https://cloutfolio.xyz/admin/waitlist and verify role totals against D1. Check anonymous access to /admin/data and /admin/waitlist.csv?role=all returns a sign-in challenge or denial. Test both roles with new aliases under your control. Confirm Delivered in Resend, refresh the dashboard and check the filtered CSV. A repeat signup for the same role does not send again.

## Interpretation

Periods use signup dates in UTC. All-time signups include active rows and anonymous departure counts collected since this migration. Previously deleted signups are unavailable. A subscriber joining both lists counts once in each. The growth chart counts signups, not net active users. Email totals reflect active subscriptions in the selected cohort. Accepted and Delivered overlap. Delivery means acceptance by the recipient server. Past records without message IDs cannot be matched. Repeated events of one type count once per message. Opens and clicks can be caused by automated processes. The table filters affect the filtered CSV and subscriber list only. CSV files contain personal data and should be stored privately.

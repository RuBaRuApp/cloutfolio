# Waitlist dashboard release

## Preview

Use Node 24. Run `npm ci`, `npm test` and `node preview-admin.mjs`. Open http://127.0.0.1:8779/admin/waitlist. The local preview is entirely synthetic and resets on restart. It does not authenticate, access production D1 or send mail. Do not expose this preview server publicly.

## Release manually

1. Check `npx wrangler whoami` and `npx wrangler d1 migrations list DB --remote`. Confirm the intended account and database cloutfolio. For the existing site only 0002_delivery.sql should be pending. Keep your existing RESEND_API_KEY in the Worker.
2. Before pushing to an auto-deploy branch, run `npm run db:remote` and confirm success. The migration adds the message ID column, event storage and aggregate unsubscribe history. Previous send outcomes are retained.
3. Review the files. Stage admin.mjs, dashboard.mjs, worker.mjs, welcome.mjs, test.mjs, preview-admin.mjs, drizzle/0002_delivery.sql, package.json, package-lock.json and ADMIN.md. Commit and push manually. If using Workers Builds check that it deployed the same commit. Otherwise run `npm run deploy`.
4. In Cloudflare Zero Trust create a self-hosted Access app covering cloutfolio.xyz/admin/* with an Allow policy for your exact admin email only. In Worker runtime settings set ACCESS_ISSUER to https://TEAM.cloudflareaccess.com without a trailing slash, ACCESS_AUD to the Access application's audience tag, and WAITLIST_OWNER to the allowed email. Use Secret for WAITLIST_OWNER. The app verifies the signed token on the page, data and CSV routes. Do not apply Access to /api/resend or public signup routes.
5. In Resend → Webhooks add https://cloutfolio.xyz/api/resend. Select email.delivered, email.bounced, email.failed, email.delivery_delayed, email.complained, email.suppressed, email.opened and email.clicked where available. Scope to the sending domain where supported. Add the endpoint's signing secret as RESEND_WEBHOOK_SECRET in the production Worker's runtime Secrets. This is separate from the sending API key. Verify endpoint status in Resend. Open and click events depend on tracking settings. Review privacy disclosures before enabling tracking.
6. Sign in at https://cloutfolio.xyz/admin/waitlist and verify role totals against D1. Check anonymous access to /admin/data and /admin/waitlist.csv?role=all returns a sign-in challenge or denial. Test both roles with new aliases under your control. Confirm Delivered in Resend, refresh the dashboard and check the filtered CSV. A repeat signup for the same role does not send again.

## Interpretation

Periods use signup dates in UTC. All-time signups include active rows and anonymous departure counts collected since this migration. Previously deleted signups are unavailable. A subscriber joining both lists counts once in each. The growth chart counts signups, not net active users. Email totals reflect active subscriptions in the selected cohort. Accepted and Delivered overlap. Delivery means acceptance by the recipient server. Past records without message IDs cannot be matched. Repeated events of one type count once per message. Opens and clicks can be caused by automated processes. The table filters affect the filtered CSV and subscriber list only. CSV files contain personal data and should be stored privately.

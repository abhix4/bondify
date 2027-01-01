# Template payments

Bondify uses one Razorpay payment per purchase. The catalog contains 33 wedding themes, 99 invitation videos and 32 biodata designs. Everything starts free. **Do not use real payment keys in development or preview deployments.** Use separate Supabase projects for test and live transactions.

## Enable a test store

1. Follow the wedding publishing instructions in the [README](../README.md) for Supabase Auth, email OTP, SMTP, photo storage and both wedding migrations. Apply [the store migration](../supabase/migrations/202612310001_store.sql) once, before enabling the store. It retains access to existing wedding themes and seeds every price at zero. New free sites also keep their first free theme.
2. Sign in at `/purchases` with your administrator email. In Supabase Auth, find the verified user's UUID. Configure the environment below and redeploy. Only the URL and publishable key for Supabase and the site URL are public.
3. In Razorpay, enable automatic capture. Register the HTTPS endpoint `/api/store/webhook` for `payment.captured`, `payment.failed`, `order.paid`, `payment.refunded` and `refund.processed`. Use a separate webhook secret and ensure the provider can reach it through any preview deployment protection.
4. In `/admin`, select a collection, search or select all eligible results, enter whole rupees and confirm. Use zero for free. Check the gallery and editor after the update. Price changes apply to new orders. The buyer must confirm a changed total before checkout.
5. Test each product using a provider test payment. Close checkout, resume, test after clearing the guest cookie in a separate browser, and refund a test purchase. Verify a receipt arrives, an expired site rejects guests and RSVPs, and a fully refunded purchase loses access.

| Setting | Purpose |
| --- | --- |
| `STORE_MODE` | Leave all store settings unset for an entirely free installation. Set to `test`, `live` or `paused`. Once pricing is enabled, **use paused to halt sales**. Removing all store settings restores unrestricted public artwork. |
| `STORE_ADMIN_IDS` | Comma-separated allowlist of verified Supabase Auth user UUIDs. |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Matching credentials from the selected mode. Only the public key ID is passed to the checkout widget. |
| `RAZORPAY_WEBHOOK_SECRET` | Validates the exact incoming webhook bytes. |
| `RESEND_API_KEY`, `STORE_FROM` | Resend API token and a verified sender address. Required for live sales. Without them the test store skips receipt email. |
| `NEXT_PUBLIC_SITE_URL` | The canonical HTTPS origin for the purchase recovery link. |
| `CRON_SECRET` | Long random secret for the Vercel reconciliation job. Keep it private. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` | Same configuration as publishing. Keep the secret key server-only. |

## Customer access

- **Biodata and video.** The buyer enters a receipt email at checkout. Access on that browser uses a random HttpOnly cookie for up to 30 days. Entering another person’s email cannot retrieve their order. A verified email code on `/purchases` restores access elsewhere. Editing the same design and exporting again is included. A new device must supply the draft content again.
- **Websites.** Email verification is required before publication. The owner, site ID and theme identify a purchase. The database enforces access even on direct publish requests. Hosting lasts 12 months from the first successful paid publication with no automatic renewal. Unpublishing does not reset the term. The site owner can still retrieve RSVP data after expiry. Full refunds unpublish the corresponding active site.
- **Artwork.** The server returns a reduced, marked proof for a paid original. Access checks precede delivery of clean files to the browser. Local video encoding and PDF generation keep personal details, imported PDFs, custom audio and photos off the payment API. The video format depends on browser support. Watermarked sample downloads remain available.
- **Limitations.** The official export is protected. This cannot prevent screenshots, redistribution, use of previously public files or access by someone with source repository access. This repository is public. Use the private upload option for exclusive customer artwork. Remove old public mirrors and purge old CDN and image-optimizer caches before pricing previously free artwork. Use new exclusive originals for strong separation.

## Private originals

Every website is eligible for pricing. The video and PDF editors can sell designs with dedicated bundled artwork. The original files in this repository have already been public. To offer exclusive artwork, open **Templates** in `/admin` and choose **Upload image** on a free design. The other 45 videos and the Pichwai PDF share artwork and require this step before a price can be set.

- Upload a WebP, PNG or JPEG under 2 MB matching the current illustration’s composition. For biodata use a full print border, for community films use a transparent couple cutout, and for standard videos use the original cover’s aspect ratio. Post Delivered, Pranam, Varmala and Mangal Kalash use the dedicated layer specified by `cardArt` in the catalog. Preserve transparency where applicable.
- The server validates and re-encodes the image as WebP in the private `template-editions` bucket. It replaces one primary layer. Other layers retain their existing artwork. The public preview route serves a marked, reduced proof. The original is delivered through the verified purchase endpoint. Never grant public read access to this bucket.
- Use **View proof** before setting a price. Each slot accepts one upload to avoid accidentally overwriting purchased artwork. Test in a staging project first. Returning a design to free restores its bundled artwork for new users. Existing buyers retain their private download.
- No artwork is sent to Razorpay or the email provider. Do not commit customer images, paid originals or merchant secrets to Git.

## Add a design

Register it in its existing template collection, add a `store_prices` row keyed by `website:<theme>`, `biodata:<name>` or `video:<id>` in a new migration, and maintain [the catalog](../lib/store/catalog.ts). Keep bundled, non-exclusive artwork in `vault/` at the path formerly under `public/`. The preview endpoint accepts only registered paths. Keep alternate source copies outside public folders. The initial catalog supports pricing 32 community designs, 22 other videos, 31 biodata designs and 33 websites without extra uploads.

Keep the combined base64 delivery for each product below the host's response limit. Test with `npm run test:store` and the editor, video and wedding suites. Validate `tests/weddings.sql` and `tests/store.sql` in a disposable migrated database before altering purchase or site policies.

## Operate and reconcile

The signed checkout callback and webhook both fetch provider state. They require captured INR funds, the expected amount and matching gateway order. The captured order itself grants access. Repeated events converge on one payment ID and the greatest refunded amount. A price edit never changes the recorded amount of an existing order.

Use **Orders** to look up the full receipt email, Razorpay payment ID or provider order ID. **Sync** checks the provider, restores a missed capture and retries an unsent receipt. **Refund** requests the full amount and ends access when the provider confirms it. Review partial or failed refunds in Razorpay. Use **Revenue** to compare gross sales and refunds per design. Net sales here exclude refunds and do not deduct taxes or processor fees. An export acknowledgement indicates file generation, not a confirmed save to disk.

Webhooks are the primary recovery mechanism. The daily Vercel job checks up to ten recent pending orders and ten receipts. For higher volume, schedule more frequent authenticated GET requests to `/api/store/reconcile` with the cron secret as bearer token. Monitor failed jobs, webhook delivery, pending payments and paid orders awaiting delivery. Resolve launch-specific tax and invoice requirements with the merchant, set support and refund terms, and test live configuration separately before switching to live sales.

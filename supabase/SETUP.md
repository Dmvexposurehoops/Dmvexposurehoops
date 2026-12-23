# DMVExposureHoops database setup

This folder contains the first Supabase database schema for player accounts and reviewed submissions.

## What it creates
- Public player profiles with approval status.
- Profile claims that require admin review.
- Player submissions for new profiles, edits, highlights, articles, and exposure requests.
- Mentions for approved profiles.
- A private admin allow-list and row-level security policies.

## Setup
1. Create a Supabase project with help from a parent or guardian.
2. Open **SQL Editor → New query**.
3. Paste and run the contents of `schema.sql`.
4. Create the owner/admin login using Supabase Authentication.
5. Do not add admin access through the public website. The owner user ID must be added from the SQL editor by a trusted project owner.
6. Keep the service-role key private. The website will only use the publishable/anon key after row-level security is enabled.

## Important
This schema is the database foundation, not a finished account system. The public GitHub Pages site does not yet connect to Supabase, and no account, claim, upload, email, or payment workflow is active until project credentials and approved email/payment providers are configured. Never place private player contact information or sensitive documents in public profile fields.


## Stripe Checkout setup (parent/guardian required)

The Stripe source code is in:
- `functions/create-checkout-session/index.ts`
- `functions/stripe-webhook/index.ts`
- `config.toml`

Do not enable the cart until a parent/guardian has completed and tested every step below. Never put Stripe private keys in GitHub, website JavaScript, or chat.

1. In the Supabase project, open **SQL Editor** and run the full contents of `payment-orders.sql`.
2. A parent/guardian should deploy both Edge Functions from this repository using the Supabase CLI, or copy the matching source files into the Supabase Dashboard Edge Function editor and deploy them. The project config sets both functions to `verify_jwt = false`; the webhook validates Stripe's signature itself.
3. In **Supabase → Edge Functions → Secrets**, confirm that `STRIPE_SECRET_KEY` is set to the Stripe secret key for the same Stripe mode as the ten Price IDs. Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions by default; if the latter is not present in this project, the project owner must add it as a secret. Never expose either secret to the browser.
4. In Stripe, create a webhook endpoint pointing to:
   `https://ebbrnobtykevkmuoijfq.supabase.co/functions/v1/stripe-webhook`
   Subscribe it to `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Copy the endpoint's signing secret into Supabase Edge Function Secrets as `STRIPE_WEBHOOK_SECRET`.
5. Use Stripe test mode first. Confirm the webhook records a successful test order in the private `payment_orders` table. Do not switch to live payments until the parent/guardian has verified the Stripe account, business details, payout settings, and applicable age/ownership requirements.
6. After both functions are deployed, secrets are set, the SQL has run, and a successful test checkout plus webhook are verified, the website cart can be connected and enabled.

The checkout function accepts only the ten allowlisted Price IDs, retrieves prices from Stripe server-side, and calculates all charges from Stripe's Price objects. When a cart contains Premium Athlete with one-time items, it creates a subscription Checkout Session; the one-time items are charged at the first checkout, while Premium Athlete renews monthly. No website order should be treated as paid until Stripe's signed webhook confirms it.

The current website cart remains disabled until the server-side setup and test are complete.

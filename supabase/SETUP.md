# DMVExposureHoops database setup

This folder contains the Supabase schema and optional storage setup for player accounts, profile claims, reviewed submissions, and exposure order requests.

## Initial database setup
1. A parent or guardian who owns or administers the Supabase project should open **SQL Editor → New query**.
2. Paste and run the full contents of `schema.sql`.
3. Create the owner/admin login using Supabase Authentication.
4. Add the verified owner user ID to `public.admin_users` from the SQL editor. Do not add admin access through the public website.
5. The website uses only the Supabase publishable key. Keep service-role keys and other private secrets out of GitHub, website JavaScript, and chat.

## Player social links
To enable Instagram, TikTok, YouTube, and X links on approved player profiles, the project owner should run `player-social-links.sql` in Supabase SQL Editor. Player submissions and profile edits include these fields; they appear publicly only after admin approval.

## Private player video uploads
To enable optional video uploads in the exposure request form:
1. The project owner should run `player-media-setup.sql` in Supabase SQL Editor.
2. This creates a private `player-media` storage bucket, limits files to 100 MB, and allows signed-in users to upload/read only files in their own user-ID folder. Admins can review submissions.
3. The upload is referenced from the pending exposure request. Do not make this bucket public.

If this storage setup has not been run, order requests without a video can still be submitted; video uploads will show a setup error until the bucket and policies exist.

## Exposure orders and payments
- Exposure orders are submitted as pending records in `public.submissions` with type `exposure_request`.
- The private Admin Review page can review and approve or reject requests.
- The site does **not** collect payments or store card details. After reviewing an order, the owner/admin contacts the customer with the approved total and payment instructions.
- Payment methods shown are Venmo, Cash App, Apple Pay, and Other. A parent or guardian must own/manage any payment accounts and handle payment arrangements in accordance with each provider's rules.
- Do not mark work complete until the payment has been independently confirmed by the account owner/guardian. Never ask customers to send passwords, verification codes, or full card details.

## Important limitations
GitHub Pages is a static host. Supabase account, profile claim, player submission, order request, and admin-review features require the Supabase project to have the schema above installed and correctly configured. This repository cannot execute SQL in the user's Supabase project. The website does not promise recruiting attention, offers, or scholarships.

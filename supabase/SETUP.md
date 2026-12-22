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

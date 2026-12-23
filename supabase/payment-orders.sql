-- Private record of completed Stripe Checkout sessions.
-- Run this in Supabase SQL Editor before enabling checkout.

create table if not exists public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  checkout_session_id text not null unique,
  stripe_event_id text not null,
  stripe_customer_id text,
  stripe_subscription_id text,
  payment_status text not null,
  currency text,
  amount_total bigint,
  items jsonb not null default '[]'::jsonb,
  processed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.payment_orders enable row level security;
revoke all on public.payment_orders from anon, authenticated;
grant all on public.payment_orders to service_role;

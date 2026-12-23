-- Background push notifications for DMVExposureHoops admin submissions.
create extension if not exists pg_net with schema extensions;

create table if not exists public.admin_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.admin_push_subscriptions enable row level security;
revoke all on public.admin_push_subscriptions from anon, authenticated;
grant all on public.admin_push_subscriptions to service_role;

do $$
begin
  if not exists (select 1 from vault.decrypted_secrets where name = 'dmv_admin_push_hook_token') then
    perform vault.create_secret(encode(gen_random_bytes(32), 'hex'), 'dmv_admin_push_hook_token', 'Internal authentication token for DMVExposureHoops submission push trigger');
  end if;
end $$;

create or replace function public.get_dmv_admin_push_hook_token()
returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(auth.jwt()->>'role','') <> 'service_role' then
    raise exception 'not authorized';
  end if;
  return (select decrypted_secret from vault.decrypted_secrets where name = 'dmv_admin_push_hook_token' limit 1);
end;
$$;
revoke all on function public.get_dmv_admin_push_hook_token() from public, anon, authenticated;
grant execute on function public.get_dmv_admin_push_hook_token() to service_role;

create or replace function public.notify_dmv_admin_push()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  payload jsonb;
  hook_token text;
  function_url text := 'https://ebbrnobtykevkmuoijfq.supabase.co/functions/v1/admin-push';
begin
  if TG_OP = 'INSERT' then
    if NEW.status <> 'pending' then return NEW; end if;
  else
    if NEW.status <> 'pending' or OLD.status = 'pending' then return NEW; end if;
  end if;
  if NEW.submission_type not in ('new_profile','profile_edit','exposure_request','article','highlight') then
    return NEW;
  end if;
  select decrypted_secret into hook_token from vault.decrypted_secrets where name = 'dmv_admin_push_hook_token' limit 1;
  if hook_token is null then
    raise warning 'DMV admin push hook token is missing';
    return NEW;
  end if;
  payload := jsonb_build_object(
    'type', TG_OP,
    'table', TG_TABLE_NAME,
    'schema', TG_TABLE_SCHEMA,
    'record', to_jsonb(NEW),
    'old_record', case when TG_OP = 'UPDATE' then to_jsonb(OLD) else null end
  );
  perform net.http_post(
    url := function_url,
    headers := jsonb_build_object('Content-Type','application/json','x-dmv-push-token',hook_token),
    body := payload,
    timeout_milliseconds := 10000
  );
  return NEW;
end;
$$;
revoke execute on function public.notify_dmv_admin_push() from PUBLIC;\nrevoke execute on function public.notify_dmv_admin_push() from anon;\nrevoke execute on function public.notify_dmv_admin_push() from authenticated;
drop trigger if exists dmv_admin_push_on_insert on public.submissions;
drop trigger if exists dmv_admin_push_on_update on public.submissions;
create trigger dmv_admin_push_on_insert
after insert on public.submissions
for each row execute function public.notify_dmv_admin_push();
create trigger dmv_admin_push_on_update
after update of status on public.submissions
for each row execute function public.notify_dmv_admin_push();

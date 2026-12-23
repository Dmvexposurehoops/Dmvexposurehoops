-- Optional private video upload bucket for player submissions and exposure orders.
-- Run in Supabase SQL Editor after the project owner reviews this migration.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('player-media','player-media',false,104857600,array['video/mp4','video/quicktime','video/webm','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=104857600,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Users upload own player media" on storage.objects;
create policy "Users upload own player media" on storage.objects for insert to authenticated
with check (bucket_id='player-media' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Users read own player media" on storage.objects;
create policy "Users read own player media" on storage.objects for select to authenticated
using (bucket_id='player-media' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_dmv_admin()));
drop policy if exists "Admins manage player media" on storage.objects;
create policy "Admins manage player media" on storage.objects for all to authenticated
using (bucket_id='player-media' and public.is_dmv_admin())
with check (bucket_id='player-media' and public.is_dmv_admin());

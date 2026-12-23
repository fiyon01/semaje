-- SEMAJE Pings: short-form video publishing and discovery.
-- Run in Supabase SQL Editor after schema.sql and sema-feed.sql.

create table if not exists public.semaje_pings (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null constraint semaje_pings_author_id_fkey references public.profiles(id) on delete cascade,
  caption text not null default '' check (char_length(caption) <= 240),
  video_url text not null,
  created_at timestamptz not null default now()
);

create index if not exists semaje_pings_created_at_idx on public.semaje_pings(created_at desc);
create index if not exists semaje_pings_author_created_idx on public.semaje_pings(author_id, created_at desc);

create table if not exists public.semaje_ping_resonances (
  ping_id uuid not null constraint semaje_ping_resonances_ping_id_fkey references public.semaje_pings(id) on delete cascade,
  user_id uuid not null constraint semaje_ping_resonances_user_id_fkey references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (ping_id, user_id)
);

create index if not exists semaje_ping_resonances_user_idx on public.semaje_ping_resonances(user_id);

alter table public.semaje_pings enable row level security;
alter table public.semaje_ping_resonances enable row level security;

drop policy if exists "Signed-in members can watch Pings" on public.semaje_pings;
create policy "Signed-in members can watch Pings" on public.semaje_pings for select to authenticated using (true);
drop policy if exists "Members can publish their own Pings" on public.semaje_pings;
create policy "Members can publish their own Pings" on public.semaje_pings for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "Members can delete their own Pings" on public.semaje_pings;
create policy "Members can delete their own Pings" on public.semaje_pings for delete to authenticated using (auth.uid() = author_id);

drop policy if exists "Members can see Ping resonances" on public.semaje_ping_resonances;
create policy "Members can see Ping resonances" on public.semaje_ping_resonances for select to authenticated using (true);
drop policy if exists "Members can resonate on their own account" on public.semaje_ping_resonances;
create policy "Members can resonate on their own account" on public.semaje_ping_resonances for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Members can remove their Ping resonance" on public.semaje_ping_resonances;
create policy "Members can remove their Ping resonance" on public.semaje_ping_resonances for delete to authenticated using (auth.uid() = user_id);

grant select, insert, delete on public.semaje_pings to authenticated;
grant select, insert, delete on public.semaje_ping_resonances to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('semaje-ping-media','semaje-ping-media',true,52428800,array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public=true,file_size_limit=52428800,allowed_mime_types=array['video/mp4','video/webm','video/quicktime'];

drop policy if exists "Pings are publicly streamable" on storage.objects;
create policy "Pings are publicly streamable" on storage.objects for select using (bucket_id='semaje-ping-media');
drop policy if exists "Members upload videos to their own Ping folder" on storage.objects;
create policy "Members upload videos to their own Ping folder" on storage.objects for insert to authenticated with check (bucket_id='semaje-ping-media' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Members delete videos in their own Ping folder" on storage.objects;
create policy "Members delete videos in their own Ping folder" on storage.objects for delete to authenticated using (bucket_id='semaje-ping-media' and (storage.foldername(name))[1]=auth.uid()::text);

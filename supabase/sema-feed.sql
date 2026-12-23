-- SEMAJE Sema Feed: original text + image conversation layer.
-- Run in Supabase SQL Editor after schema.sql and profile-growth.sql.

create table if not exists public.semaje_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null constraint semaje_posts_author_id_fkey references public.profiles(id) on delete cascade,
  kind text not null default 'thought' check (kind in ('thought','question','lesson','progress')),
  body text not null check (char_length(trim(body)) between 1 and 1800),
  media_url text,
  media_alt text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists semaje_posts_created_at_idx on public.semaje_posts(created_at desc);
create index if not exists semaje_posts_kind_created_idx on public.semaje_posts(kind, created_at desc);
create index if not exists semaje_posts_author_created_idx on public.semaje_posts(author_id, created_at desc);

create table if not exists public.semaje_replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null constraint semaje_replies_post_id_fkey references public.semaje_posts(id) on delete cascade,
  author_id uuid not null constraint semaje_replies_author_id_fkey references public.profiles(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 700),
  created_at timestamptz not null default now()
);
create index if not exists semaje_replies_post_created_idx on public.semaje_replies(post_id, created_at asc);

create table if not exists public.semaje_resonances (
  post_id uuid not null constraint semaje_resonances_post_id_fkey references public.semaje_posts(id) on delete cascade,
  user_id uuid not null constraint semaje_resonances_user_id_fkey references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.semaje_keeps (
  post_id uuid not null constraint semaje_keeps_post_id_fkey references public.semaje_posts(id) on delete cascade,
  user_id uuid not null constraint semaje_keeps_user_id_fkey references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

alter table public.semaje_posts enable row level security;
alter table public.semaje_replies enable row level security;
alter table public.semaje_resonances enable row level security;
alter table public.semaje_keeps enable row level security;

drop policy if exists "Signed-in members can read semaje posts" on public.semaje_posts;
create policy "Signed-in members can read semaje posts" on public.semaje_posts for select to authenticated using (true);
drop policy if exists "Members can publish their own sema" on public.semaje_posts;
create policy "Members can publish their own sema" on public.semaje_posts for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "Members can edit their own sema" on public.semaje_posts;
create policy "Members can edit their own sema" on public.semaje_posts for update to authenticated using (auth.uid() = author_id) with check (auth.uid() = author_id);
drop policy if exists "Members can delete their own sema" on public.semaje_posts;
create policy "Members can delete their own sema" on public.semaje_posts for delete to authenticated using (auth.uid() = author_id);

drop policy if exists "Signed-in members can read sema replies" on public.semaje_replies;
create policy "Signed-in members can read sema replies" on public.semaje_replies for select to authenticated using (true);
drop policy if exists "Members can reply as themselves" on public.semaje_replies;
create policy "Members can reply as themselves" on public.semaje_replies for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "Members can delete their own replies" on public.semaje_replies;
create policy "Members can delete their own replies" on public.semaje_replies for delete to authenticated using (auth.uid() = author_id);

drop policy if exists "Members can see sema resonances" on public.semaje_resonances;
create policy "Members can see sema resonances" on public.semaje_resonances for select to authenticated using (true);
drop policy if exists "Members can resonate as themselves" on public.semaje_resonances;
create policy "Members can resonate as themselves" on public.semaje_resonances for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Members can remove their resonance" on public.semaje_resonances;
create policy "Members can remove their resonance" on public.semaje_resonances for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Members can see their keeps" on public.semaje_keeps;
create policy "Members can see their keeps" on public.semaje_keeps for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Members can keep their own selections" on public.semaje_keeps;
create policy "Members can keep their own selections" on public.semaje_keeps for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Members can remove their keeps" on public.semaje_keeps;
create policy "Members can remove their keeps" on public.semaje_keeps for delete to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.semaje_posts to authenticated;
grant select, insert, delete on public.semaje_replies to authenticated;
grant select, insert, delete on public.semaje_resonances to authenticated;
grant select, insert, delete on public.semaje_keeps to authenticated;

-- Image attachments are intentionally limited to common image formats in this first feed release.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('semaje-post-media','semaje-post-media',true,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=8388608,allowed_mime_types=array['image/jpeg','image/png','image/webp'];

drop policy if exists "Sema post images are public" on storage.objects;
create policy "Sema post images are public" on storage.objects for select using (bucket_id='semaje-post-media');
drop policy if exists "Members upload images to their own sema folder" on storage.objects;
create policy "Members upload images to their own sema folder" on storage.objects for insert to authenticated with check (bucket_id='semaje-post-media' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Members update images in their own sema folder" on storage.objects;
create policy "Members update images in their own sema folder" on storage.objects for update to authenticated using (bucket_id='semaje-post-media' and (storage.foldername(name))[1]=auth.uid()::text) with check (bucket_id='semaje-post-media' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Members delete images in their own sema folder" on storage.objects;
create policy "Members delete images in their own sema folder" on storage.objects for delete to authenticated using (bucket_id='semaje-post-media' and (storage.foldername(name))[1]=auth.uid()::text);

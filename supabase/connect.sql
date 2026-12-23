-- SEMAJE Connect: member-to-member following relationships.
-- Run once in Supabase Dashboard > SQL Editor after schema.sql and profile-growth.sql.

create table if not exists public.semaje_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  constraint semaje_follows_no_self_follow check (follower_id <> following_id)
);

create index if not exists semaje_follows_following_idx
  on public.semaje_follows (following_id, created_at desc);
create index if not exists semaje_follows_follower_idx
  on public.semaje_follows (follower_id, created_at desc);

alter table public.semaje_follows enable row level security;

drop policy if exists "Authenticated members can view follows" on public.semaje_follows;
create policy "Authenticated members can view follows"
  on public.semaje_follows for select to authenticated using (true);

drop policy if exists "Members can follow from their own account" on public.semaje_follows;
create policy "Members can follow from their own account"
  on public.semaje_follows for insert to authenticated
  with check (auth.uid() = follower_id and follower_id <> following_id);

drop policy if exists "Members can unfollow from their own account" on public.semaje_follows;
create policy "Members can unfollow from their own account"
  on public.semaje_follows for delete to authenticated
  using (auth.uid() = follower_id);

grant select, insert, delete on public.semaje_follows to authenticated;

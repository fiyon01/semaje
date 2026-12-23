-- SEMAJE Profile & Growth Identity module
-- Run once in Supabase Dashboard > SQL Editor after the initial schema.sql.
alter table public.profiles
  add column if not exists headline text not null default '',
  add column if not exists location text not null default '',
  add column if not exists languages text[] not null default '{}',
  add column if not exists avatar_preset text;

-- Growth answers are deliberately private and are never included in public profile reads.
create table if not exists public.profile_private (
  user_id uuid primary key references auth.users(id) on delete cascade,
  interests text[] not null default '{}',
  passions text[] not null default '{}',
  goals text not null default '',
  skills text[] not null default '{}',
  learning_preferences text not null default '',
  aspirations text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profile_private enable row level security;
drop policy if exists "Users can read their own growth profile" on public.profile_private;
create policy "Users can read their own growth profile" on public.profile_private for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can create their own growth profile" on public.profile_private;
create policy "Users can create their own growth profile" on public.profile_private for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can update their own growth profile" on public.profile_private;
create policy "Users can update their own growth profile" on public.profile_private for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.profile_private to authenticated;
drop trigger if exists profile_private_set_updated_at on public.profile_private;
create trigger profile_private_set_updated_at before update on public.profile_private for each row execute procedure public.set_profile_updated_at();

-- Public bucket for profile images; users can only upload/manage files in their own folder.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('profile-avatars','profile-avatars',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Avatar images are publicly viewable" on storage.objects;
create policy "Avatar images are publicly viewable" on storage.objects for select using (bucket_id='profile-avatars');
drop policy if exists "Users can upload their own avatar" on storage.objects;
create policy "Users can upload their own avatar" on storage.objects for insert to authenticated with check (bucket_id='profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Users can update their own avatar" on storage.objects;
create policy "Users can update their own avatar" on storage.objects for update to authenticated using (bucket_id='profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text) with check (bucket_id='profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "Users can delete their own avatar" on storage.objects;
create policy "Users can delete their own avatar" on storage.objects for delete to authenticated using (bucket_id='profile-avatars' and (storage.foldername(name))[1]=auth.uid()::text);


-- Explicit Story Yako completion state. Existing growth profiles completed the earlier flow.
alter table public.profile_private
  add column if not exists onboarding_completed boolean not null default false;
update public.profile_private
set onboarding_completed = true
where onboarding_completed = false;

-- Interests are intentionally public; goals, skills and aspirations remain private.
alter table public.profiles
  add column if not exists public_interests text[] not null default '{}';

-- Preserve existing members' selected interests when applying this migration.
update public.profiles as p
set public_interests = pp.interests
from public.profile_private as pp
where pp.user_id = p.id
  and cardinality(p.public_interests) = 0
  and cardinality(pp.interests) > 0;

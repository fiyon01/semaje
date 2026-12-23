-- SEMAJE Sema Cards: designed text-first visual posts.
-- Run once in Supabase SQL Editor after pings.sql.

create table if not exists public.semaje_sema_cards (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  theme text not null default 'midnight' check (theme in ('midnight','aurora','sunset','paper','ocean','citrus')),
  font_style text not null default 'modern' check (font_style in ('modern','serif','bold','mono')),
  motion text not null default 'float' check (motion in ('float','glow','none')),
  created_at timestamptz not null default now()
);

create index if not exists semaje_sema_cards_created_at_idx on public.semaje_sema_cards(created_at desc);
create index if not exists semaje_sema_cards_author_created_idx on public.semaje_sema_cards(author_id,created_at desc);

alter table public.semaje_sema_cards enable row level security;
drop policy if exists "Signed-in members can view Sema Cards" on public.semaje_sema_cards;
create policy "Signed-in members can view Sema Cards" on public.semaje_sema_cards for select to authenticated using (true);
drop policy if exists "Members can publish their own Sema Cards" on public.semaje_sema_cards;
create policy "Members can publish their own Sema Cards" on public.semaje_sema_cards for insert to authenticated with check (auth.uid()=author_id);
drop policy if exists "Members can delete their own Sema Cards" on public.semaje_sema_cards;
create policy "Members can delete their own Sema Cards" on public.semaje_sema_cards for delete to authenticated using (auth.uid()=author_id);
grant select,insert,delete on public.semaje_sema_cards to authenticated;

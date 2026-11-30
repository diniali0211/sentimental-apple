-- =========================================================
-- SENTIMENTAL APPLE — JOURNAL GUIDES + PINBOARD
-- * posts can be a "guide" (its own article page) or a scrapbook "spread"
-- * each guide has a pinboard: sticky notes and little drawings
-- * on guides, only logged-in customers can leave comments and notes
-- Run once in the SQL Editor, after 001–004. Safe to run again.
-- =========================================================
alter table public.posts add column if not exists kind text not null default 'spread';
alter table public.posts add column if not exists summary text not null default '';
alter table public.posts add column if not exists cover text;   -- big picture at the top of a guide (optional)
alter table public.posts drop constraint if exists posts_kind_check;
alter table public.posts add constraint posts_kind_check check (kind in ('spread', 'guide'));

-- the example guide in the starter content
update public.posts set kind = 'guide', summary = 'One page, two colours and room to breathe: an easy first spread.'
 where id = 'first-spread' and kind = 'spread';

-- comments on a guide need an account (scrapbook spreads stay open to everyone)
drop policy if exists "anyone can add a note" on public.comments;
create policy "anyone can add a note" on public.comments for insert to anon, authenticated with check (
  (user_id is null or user_id = auth.uid())
  and exists (select 1 from public.posts p where p.id = post_id and p.published
              and (p.kind = 'spread' or (auth.uid() is not null and user_id = auth.uid())))
);
drop policy if exists "people remove own notes" on public.comments;
create policy "people remove own notes" on public.comments for delete using (user_id = auth.uid());

-- ---------- Pinboard: sticky notes and drawings on a guide ----------
create table if not exists public.post_notes (
  id bigint generated always as identity primary key,
  post_id text not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 40),
  kind text not null default 'note' check (kind in ('note', 'drawing')),
  body text not null default '' check (char_length(body) <= 200),
  drawing text check (drawing is null or (drawing like 'data:image/png;base64,%' and char_length(drawing) <= 120000)),
  color text not null default 'butter' check (color in ('butter', 'blush', 'mint', 'teal', 'lilac')),
  x real not null default 50 check (x between 0 and 100),
  y real not null default 50 check (y between 0 and 100),
  rot real not null default 0 check (rot between -12 and 12),
  created_at timestamptz not null default now(),
  check (kind = 'drawing' or char_length(trim(body)) >= 1),
  check (kind = 'note' or drawing is not null)
);
create index if not exists post_notes_post_idx on public.post_notes (post_id, created_at);
alter table public.post_notes enable row level security;

drop policy if exists "anyone can see pinned notes" on public.post_notes;
create policy "anyone can see pinned notes" on public.post_notes for select using (
  exists (select 1 from public.posts p where p.id = post_id and (p.published or public.is_admin()))
);
drop policy if exists "members pin notes" on public.post_notes;
create policy "members pin notes" on public.post_notes for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.posts p where p.id = post_id and p.published and p.kind = 'guide')
);
drop policy if exists "move own notes" on public.post_notes;
create policy "move own notes" on public.post_notes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "remove own notes or admin" on public.post_notes;
create policy "remove own notes or admin" on public.post_notes for delete using (user_id = auth.uid() or public.is_admin());

grant select on public.post_notes to anon, authenticated;
grant insert, delete on public.post_notes to authenticated;
-- people can only move their note (not rewrite it) once it's pinned
revoke update on public.post_notes from anon, authenticated;
grant update (x, y, rot) on public.post_notes to authenticated;

-- Book recs shelf on the Fun page. Run this once in the Supabase SQL editor.
-- Visitors can read every rec and add new ones; nobody but you (from the Supabase dashboard) can edit or delete them.
-- To take a rec down: Table Editor → book_recs → select the row → Delete.

create table public.book_recs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  author text not null default '' check (char_length(author) <= 60),
  from_name text not null default '' check (char_length(from_name) <= 30),
  -- No links or emails, so the shelf can't be used for spam.
  constraint book_recs_no_links check (
    (title || ' ' || author || ' ' || from_name) !~* '(https?:|www\.|@|\.(com|net|org|io|xyz|ru|ly|co)\M)'
  ),
  -- Keep the worst words off the shelf (the site checks the same list before sending).
  constraint book_recs_clean check (
    lower(title || ' ' || author || ' ' || from_name) !~ '\m(fuck|fucking|fucker|shit|bitch|cunt|pussy|cock|cum|porn|porno|nude|nudes|slut|whore|nigg\w*|fag\w*|retard\w*|rape|rapist|nazi|kys)\M'
  )
);

-- One shelf spot per title.
create unique index book_recs_title_once on public.book_recs (lower(btrim(title)));

-- Slow down floods: at most 10 new recs a minute across the whole site.
create function public.book_recs_flood_guard() returns trigger language plpgsql as $$
begin
  if (select count(*) from public.book_recs where created_at > now() - interval '1 minute') >= 10 then
    raise exception 'too many recs right now';
  end if;
  return new;
end $$;

create trigger book_recs_flood_guard before insert on public.book_recs
  for each row execute function public.book_recs_flood_guard();

alter table public.book_recs enable row level security;
create policy "anyone can read recs" on public.book_recs for select to anon using (true);
create policy "anyone can add a rec" on public.book_recs for insert to anon with check (true);
grant select, insert on public.book_recs to anon;

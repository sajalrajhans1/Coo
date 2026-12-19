-- Coo database. Run once in the Supabase SQL Editor (safe to run again).
-- The tables are closed to browsers. The app only uses the coo_ functions,
-- and each one works only on the home of the person who is signed in.

create table if not exists public.homes (
  id uuid primary key default gen_random_uuid(),
  code text unique,                 -- set while a seat is empty, cleared when both are in
  meet bigint,                      -- next meeting, in milliseconds
  waiting_name text not null,       -- what the first person calls the partner until they join
  waiting_city text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.members (
  user_id uuid primary key references auth.users on delete cascade, -- one home per person
  home_id uuid not null references public.homes on delete cascade,
  side text not null check (side in ('a', 'b')),
  name text not null check (char_length(name) between 1 and 20),
  city text not null check (char_length(city) between 1 and 30),
  unique (home_id, side)            -- two seats per home
);
create table if not exists public.coos (
  id bigint generated always as identity primary key,
  home_id uuid not null references public.homes on delete cascade,
  sender uuid not null references auth.users on delete cascade,
  note text not null check (char_length(note) between 1 and 80),
  at timestamptz not null default now()
);
create index if not exists coos_home on public.coos (home_id, id desc);
create table if not exists public.letters (
  id bigint generated always as identity primary key,
  home_id uuid not null references public.homes on delete cascade,
  sender uuid not null references auth.users on delete cascade,
  kind text not null check (kind in ('sun', 'heart', 'moon', 'cloud')),
  body text not null check (char_length(body) between 1 and 400),
  at timestamptz not null default now()
);
create index if not exists letters_home on public.letters (home_id, id desc);
create table if not exists public.answers (
  home_id uuid not null references public.homes on delete cascade,
  sender uuid not null references auth.users on delete cascade,
  round int not null check (round between 0 and 99),
  question int not null check (question between 0 and 4),
  pick int not null check (pick between 0 and 2),
  primary key (home_id, sender, round, question)
);

alter table public.homes enable row level security;
alter table public.members enable row level security;
alter table public.coos enable row level security;
alter table public.letters enable row level security;
alter table public.answers enable row level security;
revoke all on public.homes, public.members, public.coos, public.letters, public.answers from public, anon, authenticated;

-- Helpers, not callable from the browser
create or replace function public.coo_new_code() returns text
language sql volatile set search_path = '' as $$
  select 'COO-' || substr(c, 1, 4) || '-' || substr(c, 5, 4) from (
    select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', get_byte(b, i) % 32 + 1, 1), '') as c
    from (select extensions.gen_random_bytes(8) as b offset 0) r, generate_series(0, 7) i
  ) s;
$$;
create or replace function public.coo_member() returns public.members
language plpgsql stable security definer set search_path = '' as $$
declare m public.members;
begin
  select * into m from public.members where user_id = auth.uid();
  if not found then raise exception 'no_home'; end if;
  return m;
end $$;

-- Everything one person may see. Returns null when nothing changed since p_rev.
create or replace function public.coo_home(p_rev text default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare m public.members; y public.members; h public.homes; j jsonb; r text;
begin
  select * into m from public.members where user_id = auth.uid();
  if not found then return '{"home": null}'; end if;
  select * into h from public.homes where id = m.home_id;
  select * into y from public.members where home_id = m.home_id and user_id <> m.user_id;
  j := jsonb_build_object(
    'side', m.side, 'room', h.id, -- the private name of the couple's live channel for Movie Night
    'code', h.code, 'meet', h.meet, 'joined', y.user_id is not null,
    'me', jsonb_build_object('n', m.name, 'c', m.city),
    'you', jsonb_build_object('n', coalesce(y.name, h.waiting_name), 'c', coalesce(y.city, h.waiting_city)),
    'coos', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'mine', c.sender = m.user_id, 'note', c.note, 'at', c.at) order by c.id)
      from (select * from public.coos where home_id = m.home_id order by id desc limit 20) c), '[]'),
    'letters', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'kind', l.kind, 'body', l.body, 'at', l.at) order by l.id desc)
      from public.letters l where l.home_id = m.home_id and l.sender <> m.user_id), '[]'),
    'written', (select count(*) from public.letters l where l.home_id = m.home_id and l.sender = m.user_id),
    'mine', coalesce((select jsonb_object_agg(a.round || '.' || a.question, a.pick)
      from public.answers a where a.home_id = m.home_id and a.sender = m.user_id), '{}'),
    -- your partner's answer stays hidden until you have answered the same question
    'theirs', coalesce((select jsonb_object_agg(a.round || '.' || a.question, case when me.pick is null then null else a.pick end)
      from public.answers a left join public.answers me
        on me.home_id = a.home_id and me.sender = m.user_id and me.round = a.round and me.question = a.question
      where a.home_id = m.home_id and a.sender <> m.user_id), '{}'));
  r := md5(j::text);
  if r = p_rev then return null; end if;
  return jsonb_build_object('home', j, 'rev', r);
end $$;

create or replace function public.coo_create(p_side text, p_name text, p_city text, p_partner text, p_partner_city text, p_meet bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'signed_out'; end if;
  if exists (select 1 from public.members where user_id = auth.uid()) then raise exception 'has_home'; end if;
  insert into public.homes (code, meet, waiting_name, waiting_city)
    values (public.coo_new_code(), p_meet, left(trim(p_partner), 20), left(p_partner_city, 30)) returning id into h;
  insert into public.members values (auth.uid(), h, p_side, trim(p_name), p_city);
end $$;

create or replace function public.coo_join(p_code text, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare h public.homes; taken text; c text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if auth.uid() is null then raise exception 'signed_out'; end if;
  if exists (select 1 from public.members where user_id = auth.uid()) then raise exception 'has_home'; end if;
  if c !~ '^COO' then c := 'COO' || c; end if;
  select * into h from public.homes where code = 'COO-' || substr(c, 4, 4) || '-' || substr(c, 8) for update;
  if not found then raise exception 'bad_code'; end if;
  select side into taken from public.members where home_id = h.id;
  insert into public.members values (auth.uid(), h.id, case when taken = 'a' then 'b' else 'a' end, trim(p_name), h.waiting_city);
  update public.homes set code = null where id = h.id;
end $$;

-- The partner's name and city can only be changed until they join. After that they are theirs.
create or replace function public.coo_save(p_name text, p_city text, p_partner text, p_partner_city text, p_meet bigint) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member();
begin
  update public.members set name = trim(p_name), city = p_city where user_id = m.user_id;
  update public.homes set meet = p_meet,
    waiting_name = case when code is null then waiting_name else left(trim(p_partner), 20) end,
    waiting_city = case when code is null then waiting_city else left(p_partner_city, 30) end
  where id = m.home_id;
end $$;

create or replace function public.coo_send(p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member();
begin
  if (select count(*) from public.coos where sender = m.user_id and at > now() - interval '1 day') >= 300 then raise exception 'slow_down'; end if;
  insert into public.coos (home_id, sender, note) values (m.home_id, m.user_id, trim(p_note));
end $$;

create or replace function public.coo_letter(p_kind text, p_body text) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member();
begin
  if (select count(*) from public.letters where sender = m.user_id) >= 100 then raise exception 'too_many'; end if;
  insert into public.letters (home_id, sender, kind, body) values (m.home_id, m.user_id, p_kind, trim(p_body));
end $$;

create or replace function public.coo_answer(p_round int, p_question int, p_pick int) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member();
begin
  insert into public.answers values (m.home_id, m.user_id, p_round, p_question, p_pick) on conflict do nothing;
end $$;

-- Deletes the account and everything that person wrote. The partner keeps the home and gets a new code.
create or replace function public.coo_delete_me() returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); m public.members;
begin
  if me is null then raise exception 'signed_out'; end if;
  select * into m from public.members where user_id = me;
  if found then
    perform 1 from public.homes where id = m.home_id for update;
    if exists (select 1 from public.members where home_id = m.home_id and user_id <> me)
      then update public.homes set code = public.coo_new_code(), waiting_name = m.name, waiting_city = m.city where id = m.home_id;
      else delete from public.homes where id = m.home_id;
    end if;
  end if;
  delete from auth.users where id = me;
end $$;

revoke execute on function public.coo_new_code(), public.coo_member(), public.coo_home(text),
  public.coo_create(text, text, text, text, text, bigint), public.coo_join(text, text),
  public.coo_save(text, text, text, text, bigint), public.coo_send(text), public.coo_letter(text, text),
  public.coo_answer(int, int, int), public.coo_delete_me() from public, anon, authenticated;
grant execute on function public.coo_home(text),
  public.coo_create(text, text, text, text, text, bigint), public.coo_join(text, text),
  public.coo_save(text, text, text, text, bigint), public.coo_send(text), public.coo_letter(text, text),
  public.coo_answer(int, int, int), public.coo_delete_me() to authenticated;
select 'Coo is ready' as result;

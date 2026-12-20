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


-- Everything else a couple shares. One row per thing: your profile, a vote, a wish, today's photo...
create table if not exists public.keeps (
  home_id uuid not null references public.homes on delete cascade,
  sender uuid not null references auth.users on delete cascade,
  kind text not null check (kind in ('me', 'mood', 'snap', 'wish', 'likely', 'pillow', 'momo', 'doodle', 'guess')),
  slot text not null check (slot ~ '^[0-9A-Za-z.-]{0,24}$'),
  data jsonb not null,
  at timestamptz not null default now(),
  primary key (home_id, sender, kind, slot)
);
create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes on delete cascade,
  sender uuid not null references auth.users on delete cascade,
  data text not null check (char_length(data) <= 400000 and data ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$'),
  at timestamptz not null default now()
);
create index if not exists photos_sender on public.photos (sender, at desc);
create table if not exists public.notes ( -- the notes hidden in Kabu's envelope, one each per trip
  home_id uuid not null references public.homes on delete cascade,
  sender uuid not null references auth.users on delete cascade,
  trip int not null,
  body text not null check (char_length(body) between 1 and 280),
  primary key (home_id, sender, trip)
);
create table if not exists public.boards ( -- Four in a Row. 42 places, row by row from the top
  home_id uuid primary key references public.homes on delete cascade,
  board text not null default repeat('.', 42) check (board ~ '^[.ab]{42}$'),
  turn text check (turn in ('a', 'b')),                 -- empty: whoever is here first
  over text check (over in ('a', 'b', 'draw')),
  wins_a int not null default 0,
  wins_b int not null default 0
);
alter table public.homes add column if not exists trip int not null default 1;   -- which flight Kabu is on
alter table public.homes add column if not exists steps int not null default 0;  -- how far along he is
alter table public.members add column if not exists landed int not null default 0; -- the last delivery this person opened
alter table public.members add column if not exists done jsonb not null default '{}';  -- what they did for Kabu today
alter table public.coos add column if not exists photos uuid[] not null default '{}';
alter table public.coos drop constraint if exists coos_note_check;
alter table public.coos add constraint coos_note_check check (char_length(note) <= 400 and (note <> '' or cardinality(photos) > 0));

alter table public.keeps enable row level security;
alter table public.photos enable row level security;
alter table public.notes enable row level security;
alter table public.boards enable row level security;
revoke all on public.keeps, public.photos, public.notes, public.boards from public, anon, authenticated;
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

-- What one side has kept, by kind. The other side's votes, answers and wishes stay sealed (null) until they may be read.
create or replace function public.coo_kept(p_home uuid, p_me uuid, p_mine boolean, p_met boolean) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(kind, slots), '{}') from (
    select k.kind, jsonb_object_agg(k.slot, case
      when p_mine then k.data
      when k.kind in ('likely', 'pillow') and not exists (select 1 from public.keeps o
        where o.home_id = p_home and o.sender = p_me and o.kind = k.kind and o.slot = k.slot) then null
      when k.kind = 'wish' and not p_met then null
      else k.data end) as slots
    from public.keeps k
    where k.home_id = p_home and (k.sender = p_me) = p_mine and (k.kind <> 'snap' or k.at > now() - interval '3 days')
    group by k.kind
  ) x;
$$;

-- Everything one person may see. Returns null when nothing changed since p_rev.
create or replace function public.coo_home(p_rev text default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare m public.members; y public.members; h public.homes; j jsonb; r text; met boolean;
begin
  select * into m from public.members where user_id = auth.uid();
  if not found then return '{"home": null}'; end if;
  select * into h from public.homes where id = m.home_id;
  select * into y from public.members where home_id = m.home_id and user_id <> m.user_id;
  met := h.meet is not null and h.meet <= extract(epoch from now()) * 1000;
  j := jsonb_build_object(
    'side', m.side, 'room', h.id, -- the private name of the couple's live channel for Movie Night
    'code', h.code, 'meet', h.meet, 'joined', y.user_id is not null,
    'me', jsonb_build_object('n', m.name, 'c', m.city),
    'you', jsonb_build_object('n', coalesce(y.name, h.waiting_name), 'c', coalesce(y.city, h.waiting_city)),
    'coos', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'mine', c.sender = m.user_id, 'note', c.note, 'photos', c.photos, 'at', c.at) order by c.id)
      from (select * from public.coos where home_id = m.home_id order by id desc limit 80) c), '[]'),
    'letters', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'kind', l.kind, 'body', l.body, 'at', l.at) order by l.id desc)
      from public.letters l where l.home_id = m.home_id and l.sender <> m.user_id), '[]'),
    'written', (select count(*) from public.letters l where l.home_id = m.home_id and l.sender = m.user_id),
    'mine', coalesce((select jsonb_object_agg(a.round || '.' || a.question, a.pick)
      from public.answers a where a.home_id = m.home_id and a.sender = m.user_id), '{}'),
    -- your partner's answer stays hidden until you have answered the same question
    'theirs', coalesce((select jsonb_object_agg(a.round || '.' || a.question, case when me.pick is null then null else a.pick end)
      from public.answers a left join public.answers me
        on me.home_id = a.home_id and me.sender = m.user_id and me.round = a.round and me.question = a.question
      where a.home_id = m.home_id and a.sender <> m.user_id), '{}'))
    || jsonb_build_object(
    'steps', h.steps, 'trip', h.trip, 'done', m.done,
    'envelope', (select n.body from public.notes n where n.home_id = m.home_id and n.sender = m.user_id and n.trip = h.trip),
    -- Kabu has landed and you have not opened the envelope yet
    'landing', case when m.landed < h.trip - 1 then jsonb_build_object('trip', h.trip - 1,
      'note', (select n.body from public.notes n where n.home_id = m.home_id and n.sender <> m.user_id and n.trip = h.trip - 1),
      'mine', exists (select 1 from public.notes n where n.home_id = m.home_id and n.sender = m.user_id and n.trip = h.trip - 1)) end,
    'four', (select jsonb_build_object('board', b.board, 'turn', b.turn, 'over', b.over, 'a', b.wins_a, 'b', b.wins_b) from public.boards b where b.home_id = m.home_id),
    'my', public.coo_kept(m.home_id, m.user_id, true, met),
    'their', public.coo_kept(m.home_id, m.user_id, false, met));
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

-- Keeps one thing. Votes, answers, wishes and drawings can't be changed afterwards.
create or replace function public.coo_keep(p_kind text, p_slot text, p_data jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member();
begin
  if p_data is null or char_length(p_data::text) > 2000 then raise exception 'too_long'; end if;
  if (select count(*) from public.keeps where sender = m.user_id and kind = p_kind) >= (case p_kind when 'wish' then 30 when 'me' then 1 when 'mood' then 1 when 'momo' then 1 else 400 end)
    and not exists (select 1 from public.keeps where sender = m.user_id and kind = p_kind and slot = p_slot) then raise exception 'too_many'; end if;
  if p_kind in ('me', 'mood', 'snap', 'momo') then
    insert into public.keeps values (m.home_id, m.user_id, p_kind, p_slot, p_data)
      on conflict (home_id, sender, kind, slot) do update set data = excluded.data, at = now();
  else
    insert into public.keeps values (m.home_id, m.user_id, p_kind, p_slot, p_data) on conflict do nothing;
  end if;
end $$;

-- Onboarding. The first person starts the home with their details; the second brings the code.
create or replace function public.coo_start(p_side text, p_name text, p_city text, p_partner text, p_partner_city text, p_meet bigint, p_about jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.coo_create(p_side, p_name, p_city, p_partner, p_partner_city, p_meet);
  perform public.coo_keep('me', '', p_about);
end $$;
create or replace function public.coo_accept(p_code text, p_name text, p_city text, p_about jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare mine uuid; c text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if auth.uid() is null then raise exception 'signed_out'; end if;
  if c !~ '^COO' then c := 'COO' || c; end if;
  -- You may have started a home of your own by mistake. An empty one makes way for your partner's.
  select home_id into mine from public.members where user_id = auth.uid();
  if mine is not null then
    perform 1 from public.homes where id = mine for update;
    if exists (select 1 from public.members where home_id = mine and user_id <> auth.uid()) then raise exception 'has_home'; end if;
    if exists (select 1 from public.homes where id = mine and code = 'COO-' || substr(c, 4, 4) || '-' || substr(c, 8)) then raise exception 'own_code'; end if;
    delete from public.homes where id = mine;
  end if;
  perform public.coo_join(p_code, p_name); -- a wrong code undoes everything above
  update public.members set city = left(p_city, 30), landed = (select trip - 1 from public.homes where id = home_id) where user_id = auth.uid();
  perform public.coo_keep('me', '', p_about);
end $$;
-- Who is behind this code? Codes can't be guessed, so only someone who was sent one gets an answer.
create or replace function public.coo_peek(p_code text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('n', m.name, 'c', m.city, 'you', h.waiting_name, 'yourcity', h.waiting_city, 'meet', h.meet, 'pic', k.data ->> 'pic')
  from (select upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g')) as raw) q,
    lateral (select case when raw ~ '^COO' then raw else 'COO' || raw end as c) t
    join public.homes h on h.code = 'COO-' || substr(t.c, 4, 4) || '-' || substr(t.c, 8)
    join public.members m on m.home_id = h.id
    left join public.keeps k on k.home_id = h.id and k.sender = m.user_id and k.kind = 'me'
  limit 1;
$$;

-- Photos live on their own, so the rest of the home stays quick to load.
create or replace function public.coo_photo_add(p_data text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member(); i uuid;
begin
  if (select count(*) from public.photos where sender = m.user_id and at > now() - interval '1 day') >= 60 then raise exception 'photos_today'; end if;
  if (select count(*) from public.photos where sender = m.user_id) >= 400 then raise exception 'photos_full'; end if;
  insert into public.photos (home_id, sender, data) values (m.home_id, m.user_id, p_data) returning id into i;
  return i;
end $$;
create or replace function public.coo_photos(p_ids uuid[]) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare m public.members := public.coo_member();
begin
  return coalesce((select jsonb_object_agg(id, data) from (select id, data from public.photos where home_id = m.home_id and id = any (p_ids) limit 12) x), '{}');
end $$;
create or replace function public.coo_say(p_note text, p_photos uuid[]) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member();
begin
  if (select count(*) from public.coos where sender = m.user_id and at > now() - interval '1 day') >= 500 then raise exception 'slow_down'; end if;
  if cardinality(p_photos) > 8 or exists (select 1 from unnest(p_photos) i where not exists (select 1 from public.photos p where p.id = i and p.sender = m.user_id)) then raise exception 'too_many'; end if;
  insert into public.coos (home_id, sender, note, photos) values (m.home_id, m.user_id, trim(p_note), coalesce(p_photos, '{}'));
end $$;

-- Kabu's journey. Each of you can move him a few times a day; 20 steps and he lands.
create or replace function public.coo_step(p_kind text) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member(); day text := (now() at time zone 'Asia/Kolkata')::date::text; d jsonb; n int;
begin
  if p_kind not in ('game', 'movie', 'photo', 'wish') then raise exception 'bad_step'; end if;
  perform 1 from public.homes where id = m.home_id for update;
  if (select count(*) from public.members where home_id = m.home_id) < 2 then return; end if; -- he sets off once you are both in
  select done into d from public.members where user_id = m.user_id;
  if d ->> 'day' is distinct from day then d := jsonb_build_object('day', day); end if;
  n := coalesce((d ->> p_kind)::int, 0);
  if n >= (case p_kind when 'game' then 5 when 'photo' then 1 else 2 end) then return; end if;
  update public.members set done = d || jsonb_build_object(p_kind, n + 1) where user_id = m.user_id;
  update public.homes set steps = case when steps >= 19 then 0 else steps + 1 end, trip = case when steps >= 19 then trip + 1 else trip end where id = m.home_id;
end $$;
create or replace function public.coo_hide(p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member();
begin
  insert into public.notes select m.home_id, m.user_id, trip, trim(p_note) from public.homes where id = m.home_id
    on conflict (home_id, sender, trip) do update set body = excluded.body;
end $$;
create or replace function public.coo_landed(p_trip int) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member();
begin
  update public.members set landed = greatest(landed, least(p_trip, (select trip - 1 from public.homes where id = m.home_id))) where user_id = m.user_id;
end $$;

-- Four in a Row. The database decides whose turn it is and who won.
create or replace function public.coo_drop(p_col int) returns void
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member(); g public.boards; at int; i int; k int; dr int; dc int; won boolean := false; dirs int[] := array[0, 1, 1, 0, 1, 1, 1, -1];
begin
  if p_col is null or p_col not between 0 and 6 then raise exception 'bad_move'; end if;
  insert into public.boards (home_id) values (m.home_id) on conflict do nothing;
  select * into g from public.boards where home_id = m.home_id for update;
  if g.over is not null or coalesce(g.turn, m.side) <> m.side then raise exception 'not_your_turn'; end if;
  for r in reverse 5..0 loop
    if substr(g.board, r * 7 + p_col + 1, 1) = '.' then at := r * 7 + p_col; exit; end if;
  end loop;
  if at is null then raise exception 'bad_move'; end if;
  g.board := overlay(g.board placing m.side from at + 1 for 1);
  for r in 0..5 loop for c in 0..6 loop for d in 0..3 loop
    dr := dirs[d * 2 + 1]; dc := dirs[d * 2 + 2];
    if r + 3 * dr > 5 or c + 3 * dc not between 0 and 6 then continue; end if;
    k := 0;
    for s in 0..3 loop i := (r + s * dr) * 7 + c + s * dc; if substr(g.board, i + 1, 1) = m.side then k := k + 1; end if; end loop;
    if k = 4 then won := true; end if;
  end loop; end loop; end loop;
  update public.boards set board = g.board, turn = case m.side when 'a' then 'b' else 'a' end,
    over = case when won then m.side when position('.' in g.board) = 0 then 'draw' end,
    wins_a = wins_a + (won and m.side = 'a')::int, wins_b = wins_b + (won and m.side = 'b')::int
  where home_id = m.home_id;
end $$;
create or replace function public.coo_rematch() returns void -- whoever lost goes first
language plpgsql security definer set search_path = '' as $$
declare m public.members := public.coo_member();
begin
  update public.boards set board = repeat('.', 42), over = null where home_id = m.home_id and over is not null;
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

-- Only these can be called from the browser, and only by someone who is signed in. coo_peek is for a person holding an invite.
do $$
declare f regprocedure;
begin
  for f in select p.oid::regprocedure from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'coo\_%' loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
  end loop;
end $$;
grant execute on function public.coo_peek(text) to anon, authenticated;
grant execute on function public.coo_home(text),
  public.coo_create(text, text, text, text, text, bigint), public.coo_join(text, text), -- these two and coo_send are for copies of Coo from before the update
  public.coo_start(text, text, text, text, text, bigint, jsonb), public.coo_accept(text, text, text, jsonb),
  public.coo_save(text, text, text, text, bigint), public.coo_send(text), public.coo_say(text, uuid[]), public.coo_letter(text, text),
  public.coo_keep(text, text, jsonb), public.coo_photo_add(text), public.coo_photos(uuid[]),
  public.coo_step(text), public.coo_hide(text), public.coo_landed(int), public.coo_drop(int), public.coo_rematch(),
  public.coo_answer(int, int, int), public.coo_delete_me() to authenticated;
select 'Coo is ready' as result;

-- Yiroplay Movie — démonstration (phase 3, lot 8) : Voix du pays (demandes de langues) et goûts des spectateurs.
-- À exécuter après 0001 à 0005. Peut être relancé sans risque. Aucune donnée existante n'est supprimée.
-- La version du site déjà en ligne continue de fonctionner avec cette version de la base.

-- ------------------------------------------------------------------ goûts choisis par le spectateur
create table if not exists public.tastes (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  languages  text[] not null default '{}' check (cardinality(languages) <= 20),   -- langues comprises ; vide : toutes
  picks      text[] not null default '{}' check (cardinality(picks) <= 3),        -- œuvres choisies pour démarrer
  less       text[] not null default '{}' check (cardinality(less) <= 20),        -- genres : « Moins de ce genre »
  reset_at   timestamptz,                                                         -- « Remettre à zéro » : ce qui précède est ignoré
  updated_at timestamptz not null default now()
);
alter table public.reactions add column if not exists reacted_at timestamptz not null default now();

-- ------------------------------------------------------------------ « Voix du pays » : une langue demandée pour une œuvre
create table if not exists public.language_votes (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  work_id    text not null check (char_length(work_id) between 1 and 80),
  language   text not null check (char_length(language) between 2 and 40),
  kind       text not null check (kind in ('audio', 'subtitles')),                -- doublage ou sous-titres
  country    text not null check (country ~ '^[A-Z]{2}$'),                        -- pays simulé au moment du vote
  created_at timestamptz not null default now(),
  primary key (user_id, work_id, language)
);
create index if not exists language_votes_work_idx on public.language_votes (work_id, language);

-- Trois langues au plus par œuvre et par personne, même en cas de demandes simultanées.
create or replace function public.vote_language(p_user uuid, p_work text, p_language text, p_kind text, p_country text)
returns text
language plpgsql security definer set search_path = public as $$
begin
  perform 1 from profiles where id = p_user for update;
  if not found then return 'missing'; end if;
  if (select count(*) from language_votes where user_id = p_user and work_id = p_work and language <> p_language) >= 3 then return 'full'; end if;
  insert into language_votes (user_id, work_id, language, kind, country) values (p_user, p_work, p_language, p_kind, p_country)
  on conflict (user_id, work_id, language) do update set kind = excluded.kind, country = excluded.country;
  return 'ok';
end $$;

-- Totaux uniquement : jamais l'identité des personnes.
create or replace view public.language_demand with (security_invoker = on) as
  select work_id, language, kind, country, count(*)::int as votes from public.language_votes group by work_id, language, kind, country;

-- ------------------------------------------------------------------ sécurité : mêmes règles que les autres tables
alter table public.tastes enable row level security;
alter table public.language_votes enable row level security;
revoke all on public.tastes, public.language_votes, public.language_demand from anon, authenticated;
grant all on public.tastes, public.language_votes, public.language_demand to service_role;

-- ------------------------------------------------------------------ réinitialisation
do $$
begin
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'reset_demo_lot6') then
    alter function public.reset_demo() rename to reset_demo_lot6;
  end if;
end $$;

create or replace function public.reset_demo()
returns jsonb
language plpgsql security definer set search_path = public as $$
declare result jsonb;
begin
  result := public.reset_demo_lot6();
  delete from public.tastes where true;
  delete from public.language_votes where true;
  return result;
end $$;

revoke all on function public.reset_demo(), public.reset_demo_lot6(), public.vote_language(uuid, text, text, text, text) from public, anon, authenticated;
grant execute on function public.reset_demo(), public.vote_language(uuid, text, text, text, text) to service_role;

notify pgrst, 'reload schema';

-- Yiroplay Movie — démonstration (phase 3, lot 3) : lecteur et publicité.
-- À exécuter après 0001 et 0002. Peut être relancé sans risque.
-- Rien d'existant n'est modifié : le code du lot 2 continue de fonctionner avec cette version de la base.

-- Position de lecture, à la seconde, par œuvre (episode_id vide) ou par épisode.
-- La table « progress » garde l'avancement global en %, affiché sur l'accueil.
create table if not exists public.playback (
  user_id      uuid not null references public.profiles(id) on delete cascade,
  work_id      text not null,
  episode_id   text not null default '',
  position_sec int not null check (position_sec >= 0),
  updated_at   timestamptz not null default now(),
  primary key (user_id, work_id, episode_id)
);

-- Journal des spots FICTIFS réellement affichés dans la démonstration.
create table if not exists public.ad_events (
  id         bigint generated always as identity primary key,
  spot_id    text not null,
  work_id    text not null,
  user_id    uuid references public.profiles(id) on delete set null,
  break_kind text not null check (break_kind in ('preroll', 'midroll')),
  kind       text not null check (kind in ('impression', 'complete', 'skip')),
  at         timestamptz not null default now()
);
create index if not exists ad_events_spot_idx on public.ad_events (spot_id, kind);

create or replace view public.ad_stats with (security_invoker = on) as
  select spot_id,
         count(*) filter (where kind = 'impression')::int as impressions,
         count(*) filter (where kind = 'complete')::int   as completes,
         count(*) filter (where kind = 'skip')::int       as skips
  from public.ad_events group by spot_id;

-- Même règle que les autres tables : aucun droit pour la clé publique.
alter table public.playback enable row level security;
alter table public.ad_events enable row level security;
revoke all on public.playback, public.ad_events, public.ad_stats from anon, authenticated;
grant all on public.playback, public.ad_events, public.ad_stats to service_role;

-- Réinitialisation : la fonction du lot 2 est conservée et complétée.
do $$
begin
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'reset_demo_lot2') then
    alter function public.reset_demo() rename to reset_demo_lot2;
  end if;
end $$;

create or replace function public.reset_demo()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.playback where true;
  delete from public.ad_events where true;
  return public.reset_demo_lot2();
end $$;

revoke all on function public.reset_demo(), public.reset_demo_lot2() from public, anon, authenticated;
grant execute on function public.reset_demo() to service_role;

notify pgrst, 'reload schema';

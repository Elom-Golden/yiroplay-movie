-- Yiroplay Movie — démonstration (phase 3, lot 6 bis) : pays et monnaies, tarifs, campagnes, diffusion, genres.
-- À exécuter après 0001 à 0004. Peut être relancé sans risque. Aucune donnée existante n'est supprimée.
-- La version du site déjà en ligne continue de fonctionner avec cette version de la base.
--
-- TOUJOURS AUCUN PAIEMENT RÉEL : les montants sont fictifs et aucun numéro n'est transmis à la base.

-- ------------------------------------------------------------------ pays et monnaie des paiements
alter table public.payments alter column amount type numeric(12, 2);       -- 6,99 €
alter table public.payments add column if not exists currency text not null default 'XOF' check (currency ~ '^[A-Z]{3}$');
alter table public.payments add column if not exists country  text not null default 'TG'  check (country ~ '^[A-Z]{2}$');
-- La liste des moyens de chaque pays est tenue par l'application (src/domain/markets.ts).
alter table public.payments drop constraint if exists payments_method_check;
alter table public.payments add constraint payments_method_check check (method ~ '^[a-z]{2,20}$');

alter table public.rentals alter column price_paid type numeric(12, 2);
alter table public.rentals add column if not exists currency text not null default 'XOF' check (currency ~ '^[A-Z]{3}$');

-- Même fonction que dans 0004, avec la monnaie de la location.
create or replace function public.settle_payment(p_id uuid, p_user uuid, p_accept boolean, p_gift_code text)
returns text
language plpgsql security definer set search_path = public as $$
declare p payments; why text;
begin
  perform 1 from profiles where id = p_user for update;
  select * into p from payments where id = p_id and user_id = p_user for update;
  if not found then return 'missing'; end if;
  if p.status <> 'pending' then return p.status; end if;
  if p.method is null or p.requested_at is null then return 'pending'; end if;

  why := case
    when not p_accept then 'refused'
    when p.requested_at < now() - interval '15 minutes' then 'timeout'
    when p.kind = 'rental' and has_active_rental(p_user, p.work_id) then 'already_rented'
  end;
  if why is not null then
    update payments set status = 'failed', reason = why, settled_at = now() where id = p.id;
    return 'failed';
  end if;

  if p.kind = 'subscription' then
    perform extend_premium(p_user, p.plan, p.plan_days);
  elsif p.kind = 'rental' then
    insert into rentals (user_id, work_id, price_paid, discount_pct, currency) values (p_user, p.work_id, p.amount, p.discount_pct, p.currency);
  else
    insert into gifts (code, payment_id, giver_id, kind, plan, plan_days, work_id, recipient, message, expires_at)
    values (p_gift_code, p.id, p_user, case p.kind when 'gift_pass' then 'pass' else 'rental' end, p.plan, p.plan_days, p.work_id, p.recipient, p.message, now() + interval '90 days');
  end if;
  update payments set status = 'succeeded', reason = null, settled_at = now() where id = p.id;
  return 'succeeded';
end $$;

-- ------------------------------------------------------------------ réglages de l'administration
-- Clés : « tariff:EUR »… (une grille par monnaie), « markets », « taxonomy ».
-- Une clé absente signifie « valeurs de départ de l'application ».
create table if not exists public.settings (
  key        text primary key check (char_length(key) <= 40),
  value      jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

-- Pays de diffusion d'une œuvre choisis par l'administration (null : ceux de la fiche).
alter table public.catalog_overrides add column if not exists territories text[] check (cardinality(territories) >= 1);

-- ------------------------------------------------------------------ campagnes publicitaires fictives
create table if not exists public.ad_campaigns (
  id              uuid primary key default gen_random_uuid(),
  name            text not null check (char_length(name) between 2 and 60),
  spot_id         text not null,
  countries       text[] not null default '{}',         -- vide : tous les pays
  starts_on       date,
  ends_on         date,
  weight          int not null default 1 check (weight between 1 and 3),
  active          boolean not null default true,
  max_impressions int check (max_impressions > 0),
  created_at      timestamptz not null default now(),
  updated_by      text,
  constraint ad_campaigns_dates check (ends_on >= starts_on)
);
alter table public.ad_events add column if not exists campaign_id uuid references public.ad_campaigns(id) on delete set null;
create index if not exists ad_events_campaign_idx on public.ad_events (campaign_id, kind);

create or replace view public.campaign_stats with (security_invoker = on) as
  select campaign_id,
         count(*) filter (where kind = 'impression')::int as impressions,
         count(*) filter (where kind = 'complete')::int   as completes,
         count(*) filter (where kind = 'skip')::int       as skips
  from public.ad_events where campaign_id is not null group by campaign_id;

create or replace function public.seed_campaigns()
returns void
language sql security definer set search_path = public as $$
  insert into ad_campaigns (name, spot_id) values
    ('Le cinéma africain, partout', 'yiroplay-partout'), ('Café Zolané, le matin', 'cafe-zolane'), ('Zemiko en ville', 'zemiko');
$$;
do $$ begin if not exists (select 1 from public.ad_campaigns) then perform public.seed_campaigns(); end if; end $$;

-- ------------------------------------------------------------------ sécurité : mêmes règles que les autres tables
alter table public.settings enable row level security;
alter table public.ad_campaigns enable row level security;
revoke all on public.settings, public.ad_campaigns, public.campaign_stats from anon, authenticated;
grant all on public.settings, public.ad_campaigns, public.campaign_stats to service_role;

-- ------------------------------------------------------------------ réinitialisation
do $$
begin
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'reset_demo_lot4') then
    alter function public.reset_demo() rename to reset_demo_lot4;
  end if;
end $$;

create or replace function public.reset_demo()
returns jsonb
language plpgsql security definer set search_path = public as $$
declare result jsonb;
begin
  result := public.reset_demo_lot4();
  delete from public.settings where true;
  delete from public.ad_campaigns where true;
  perform public.seed_campaigns();
  return result;
end $$;

revoke all on function public.reset_demo(), public.reset_demo_lot4(), public.seed_campaigns(), public.settle_payment(uuid, uuid, boolean, text) from public, anon, authenticated;
grant execute on function public.reset_demo(), public.settle_payment(uuid, uuid, boolean, text) to service_role;

notify pgrst, 'reload schema';

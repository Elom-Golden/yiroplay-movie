-- Yiroplay Movie — démonstration (phase 3, lot 4) : abonnement, location, cadeaux, notifications.
-- À exécuter après 0001, 0002 et 0003. Peut être relancé sans risque.
--
-- AUCUN PAIEMENT RÉEL : la table « payments » enregistre des paiements SIMULÉS. Aucun numéro
-- de téléphone ni de carte n'est transmis à la base.
-- Les effets d'un paiement (abonnement prolongé, location ouverte, cadeau créé) sont appliqués par
-- une fonction, en une seule transaction : un double clic ne peut pas les appliquer deux fois.

-- ------------------------------------------------------------------ abonnement
alter table public.profiles add column if not exists plan_ends_at timestamptz;
alter table public.profiles drop constraint if exists profiles_plan_check;
alter table public.profiles add constraint profiles_plan_check check (plan in ('day', 'week', 'month', 'year'));

-- ------------------------------------------------------------------ paiements simulés
create table if not exists public.payments (
  id           uuid primary key default gen_random_uuid(),
  reference    text not null unique,                 -- « DEMO-7F3A21… », visible par l'utilisateur
  user_id      uuid not null references public.profiles(id) on delete cascade,
  kind         text not null check (kind in ('subscription', 'rental', 'gift_pass', 'gift_rental')),
  status       text not null default 'pending' check (status in ('pending', 'succeeded', 'failed', 'cancelled')),
  amount       int  not null check (amount >= 0),    -- FCFA, fictif
  discount_pct int  not null default 0 check (discount_pct between 0 and 100),
  plan         text check (plan in ('day', 'week', 'month', 'year')),
  plan_days    int check (plan_days between 1 and 366),
  work_id      text,                                 -- œuvre louée ou offerte
  back_to      text,                                 -- œuvre d'où vient la demande d'abonnement
  method       text check (method in ('tmoney', 'flooz', 'card')),
  recipient    text check (char_length(recipient) <= 40),
  message      text check (char_length(message) <= 200),
  reason       text,                                 -- motif d'échec
  created_at   timestamptz not null default now(),
  requested_at timestamptz,                          -- envoi de la demande (simulée) à l'opérateur
  settled_at   timestamptz,
  constraint payments_plan check ((kind in ('subscription', 'gift_pass')) = (plan is not null and plan_days is not null)),
  constraint payments_work check ((kind in ('rental', 'gift_rental')) = (work_id is not null))
);
create index if not exists payments_user_idx on public.payments (user_id, created_at desc);

-- ------------------------------------------------------------------ cadeaux
create table if not exists public.gifts (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique,                   -- secret du lien envoyé au proche (128 bits)
  payment_id uuid not null unique references public.payments(id) on delete cascade,
  giver_id   uuid not null references public.profiles(id) on delete cascade,
  kind       text not null check (kind in ('pass', 'rental')),
  plan       text check (plan in ('day', 'week', 'month', 'year')),
  plan_days  int,
  work_id    text,
  recipient  text,
  message    text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  claimed_by uuid references public.profiles(id) on delete set null,
  claimed_at timestamptz
);
create index if not exists gifts_giver_idx on public.gifts (giver_id, created_at desc);

-- ------------------------------------------------------------------ notifications
create table if not exists public.notifications (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  key        text not null,                          -- évite les doublons (« pay:… », « sub:… »)
  kind       text not null check (kind in ('payment', 'gift', 'reminder')),
  title      text not null,
  body       text not null default '',
  href       text not null default '/',
  created_at timestamptz not null default now(),
  read_at    timestamptz,
  unique (user_id, key)
);

-- ------------------------------------------------------------------ limitation des tentatives
-- « key » est une empreinte (HMAC) : ni adresse IP ni e-mail en clair.
create table if not exists public.rate_limits (
  key        text primary key,
  hits       int not null,
  started_at timestamptz not null
);

create or replace function public.hit_rate_limit(p_key text, p_max int, p_window_sec int)
returns boolean                                       -- true : autorisé
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from rate_limits where started_at < now() - interval '1 day';
  insert into rate_limits as r (key, hits, started_at) values (p_key, 1, now())
  on conflict (key) do update set
    hits       = case when r.started_at < now() - make_interval(secs => p_window_sec) then 1 else r.hits + 1 end,
    started_at = case when r.started_at < now() - make_interval(secs => p_window_sec) then now() else r.started_at end
  returning hits into n;
  return n <= p_max;
end $$;

-- ------------------------------------------------------------------ règles communes
-- Prolonge l'abonnement : les jours s'ajoutent à la fin de la période en cours, rien n'est perdu.
create or replace function public.extend_premium(p_user uuid, p_plan text, p_days int)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare p profiles; cur timestamptz; active boolean; fin timestamptz;
begin
  select * into p from profiles where id = p_user for update;
  cur := coalesce(p.plan_ends_at, p.plan_started_at + case p.plan when 'day' then interval '1 day' when 'week' then interval '7 days' when 'month' then interval '30 days' when 'year' then interval '365 days' end);
  active := p.plan is not null and cur is not null and cur > now();
  fin := (case when active then cur else now() end) + make_interval(days => p_days);
  update profiles set
    -- un pass court reçu en cadeau ne remplace pas le nom de la formule en cours
    plan = case when active and p_days < case p.plan when 'day' then 1 when 'week' then 7 when 'month' then 30 else 365 end then p.plan else p_plan end,
    plan_started_at = case when active then p.plan_started_at else now() end,
    plan_ends_at = fin
  where id = p_user;
  return fin;
end $$;

-- Location encore utilisable (30 jours pour commencer, 48 h après le premier lancement) ?
create or replace function public.has_active_rental(p_user uuid, p_work text)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from rentals where user_id = p_user and work_id = p_work
    and ((first_played_at is null and rented_at > now() - interval '30 days') or first_played_at > now() - interval '48 hours'));
$$;

-- ------------------------------------------------------------------ conclusion d'un paiement simulé
-- Renvoie le statut final. Sans effet si le paiement est déjà conclu.
create or replace function public.settle_payment(p_id uuid, p_user uuid, p_accept boolean, p_gift_code text)
returns text
language plpgsql security definer set search_path = public as $$
declare p payments; why text;
begin
  -- le compte est verrouillé en premier : deux paiements du même compte passent l'un après l'autre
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
    insert into rentals (user_id, work_id, price_paid, discount_pct) values (p_user, p.work_id, p.amount, p.discount_pct);
  else
    insert into gifts (code, payment_id, giver_id, kind, plan, plan_days, work_id, recipient, message, expires_at)
    values (p_gift_code, p.id, p_user, case p.kind when 'gift_pass' then 'pass' else 'rental' end, p.plan, p.plan_days, p.work_id, p.recipient, p.message, now() + interval '90 days');
  end if;
  update payments set status = 'succeeded', reason = null, settled_at = now() where id = p.id;
  return 'succeeded';
end $$;

-- ------------------------------------------------------------------ réception d'un cadeau
-- Renvoie « ok » ou la raison du refus ; un cadeau refusé n'est jamais consommé.
create or replace function public.claim_gift(p_code text, p_user uuid)
returns text
language plpgsql security definer set search_path = public as $$
declare g gifts;
begin
  perform 1 from profiles where id = p_user for update;
  if not found then return 'missing'; end if;
  select * into g from gifts where code = p_code for update;
  if not found then return 'missing'; end if;
  if g.claimed_at is not null then return case when g.claimed_by = p_user then 'mine' else 'taken' end; end if;
  if g.expires_at <= now() then return 'expired'; end if;
  if g.giver_id = p_user then return 'own'; end if;
  if g.kind = 'rental' then
    if has_active_rental(p_user, g.work_id) then return 'already_rented'; end if;
    insert into rentals (user_id, work_id, price_paid, discount_pct) values (p_user, g.work_id, 0, 0);
  else
    perform extend_premium(p_user, g.plan, g.plan_days);
  end if;
  update gifts set claimed_by = p_user, claimed_at = now() where id = g.id;
  return 'ok';
end $$;

-- ------------------------------------------------------------------ sécurité : mêmes règles que les autres tables
do $$
declare t text;
begin
  foreach t in array array['payments', 'gifts', 'notifications', 'rate_limits'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- ------------------------------------------------------------------ réinitialisation
do $$
begin
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'reset_demo_lot3') then
    alter function public.reset_demo() rename to reset_demo_lot3;
  end if;
end $$;

create or replace function public.reset_demo()
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  u_free    constant uuid := '00000000-0000-4000-8000-000000000001';
  u_premium constant uuid := '00000000-0000-4000-8000-000000000002';
  result jsonb;
begin
  delete from public.gifts where true;
  delete from public.payments where true;
  delete from public.notifications where true;
  delete from public.rate_limits where true;
  update public.profiles set plan_ends_at = null where true;
  result := public.reset_demo_lot3();
  -- historique d'exemple du compte Premium et du compte gratuit
  insert into public.payments (reference, user_id, kind, status, amount, discount_pct, plan, plan_days, work_id, method, created_at, requested_at, settled_at) values
    ('DEMO-EXEMPLE1', u_premium, 'subscription', 'succeeded', 1500, 0, 'month', 30, null, 'tmoney', now() - interval '3 days', now() - interval '3 days', now() - interval '3 days'),
    ('DEMO-EXEMPLE2', u_free, 'rental', 'succeeded', 1000, 0, null, null, 'tchamba', 'flooz', now() - interval '40 days', now() - interval '40 days', now() - interval '40 days');
  insert into public.rentals (user_id, work_id, rented_at, first_played_at, price_paid) values
    (u_free, 'tchamba', now() - interval '40 days', now() - interval '39 days', 1000);
  return result;
end $$;

revoke all on function public.reset_demo(), public.reset_demo_lot3(), public.hit_rate_limit(text, int, int), public.extend_premium(uuid, text, int),
  public.has_active_rental(uuid, text), public.settle_payment(uuid, uuid, boolean, text), public.claim_gift(text, uuid) from public, anon, authenticated;
grant execute on function public.reset_demo(), public.hit_rate_limit(text, int, int), public.settle_payment(uuid, uuid, boolean, text), public.claim_gift(text, uuid) to service_role;

notify pgrst, 'reload schema';

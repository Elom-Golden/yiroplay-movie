-- Yiroplay Movie — démonstration (phase 3, lot 2)
-- Schéma de la base partagée. Toutes les données sont FICTIVES.
--
-- Sécurité : l'application n'accède à la base que depuis le serveur (clé secrète).
-- La sécurité au niveau des lignes (RLS) est activée sur chaque table SANS politique
-- pour les rôles « anon » et « authenticated » : la clé publique ne permet donc
-- ni de lire ni d'écrire quoi que ce soit. Les règles par rôle (spectateur,
-- producteur, administrateur) sont appliquées par le serveur (src/services/guards.ts).

create extension if not exists pgcrypto;

-- ------------------------------------------------------------------ producteurs
create table if not exists public.producers (
  id           text primary key,                 -- identifiant lisible : « lagune-films »
  name         text not null check (char_length(name) between 2 and 60),
  city         text not null default '',
  country      text not null default 'TG',
  bio          text not null default '' check (char_length(bio) <= 600),
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'suspended')),
  reason       text,                              -- motif du refus (obligatoire si refusé)
  applicant_id uuid,                              -- compte à l'origine de la demande
  created_at   timestamptz not null default now(),
  reviewed_at  timestamptz,
  constraint producers_reason_on_reject check (status <> 'rejected' or coalesce(btrim(reason), '') <> '')
);

-- ------------------------------------------------------------------ comptes (un compte = un profil)
create table if not exists public.profiles (
  id              uuid primary key,              -- = auth.users.id pour les comptes créés ; fixe pour les comptes de démo
  role            text not null default 'viewer' check (role in ('viewer', 'producer', 'admin')),
  display_name    text not null check (char_length(display_name) between 2 and 40),
  email           text not null unique,
  demo_key        text unique,                   -- « free », « premium », « producer », « admin »
  is_demo         boolean not null default false,
  plan            text check (plan in ('week', 'month', 'year')),
  plan_started_at timestamptz,
  producer_id     text references public.producers(id) on delete set null,
  created_at      timestamptz not null default now()
);

alter table public.producers
  drop constraint if exists producers_applicant_fk,
  add constraint producers_applicant_fk foreign key (applicant_id) references public.profiles(id) on delete set null;

-- ------------------------------------------------------------------ état personnel du spectateur
create table if not exists public.my_list (
  user_id  uuid not null references public.profiles(id) on delete cascade,
  work_id  text not null,
  added_at timestamptz not null default now(),
  primary key (user_id, work_id)
);

create table if not exists public.progress (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  work_id    text not null,
  pct        int not null check (pct between 0 and 100),
  updated_at timestamptz not null default now(),
  primary key (user_id, work_id)
);

create table if not exists public.reactions (
  user_id  uuid not null references public.profiles(id) on delete cascade,
  work_id  text not null,
  reaction text not null check (reaction in ('like', 'love')),
  primary key (user_id, work_id)
);

create table if not exists public.rentals (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  work_id         text not null,
  rented_at       timestamptz not null default now(),
  first_played_at timestamptz,
  price_paid      int not null check (price_paid >= 0),   -- FCFA, paiement SIMULÉ
  discount_pct    int not null default 0
);
create index if not exists rentals_user_idx on public.rentals (user_id);

-- ------------------------------------------------------------------ productions soumises (espace producteur)
create table if not exists public.productions (
  id           uuid primary key default gen_random_uuid(),
  producer_id  text not null references public.producers(id) on delete cascade,
  slug         text not null unique,
  title        text not null check (char_length(title) between 1 and 80),
  type         text not null check (type in ('film', 'serie', 'documentaire', 'court-metrage')),
  status       text not null default 'draft' check (status in ('draft', 'submitted', 'in_review', 'approved', 'published', 'rejected')),
  data         jsonb not null,                    -- fiche complète (validée par le serveur, src/domain/submission.ts)
  is_seed      boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  submitted_at timestamptz,
  published_at timestamptz
);
create index if not exists productions_producer_idx on public.productions (producer_id);
create index if not exists productions_status_idx on public.productions (status);

-- Historique des statuts (CdC 6.2, Q27) : chaque transition est conservée.
create table if not exists public.production_events (
  id            bigint generated always as identity primary key,
  production_id uuid not null references public.productions(id) on delete cascade,
  from_status   text,
  to_status     text not null,
  at            timestamptz not null default now(),
  by_user_id    uuid,
  by_name       text not null,
  reason        text,
  constraint events_reason_on_reject check (to_status <> 'rejected' or coalesce(btrim(reason), '') <> '')
);
create index if not exists production_events_idx on public.production_events (production_id, at);

-- ------------------------------------------------------------------ réglages du catalogue par l'administration
create table if not exists public.catalog_overrides (
  work_id      text primary key,
  access       text check (access in ('free', 'premium', 'rental', 'premium_or_rental')),
  rental_price int check (rental_price in (500, 1000, 1500)),
  hidden       boolean not null default false,
  updated_at   timestamptz not null default now(),
  updated_by   text
);

create table if not exists public.demo_meta (
  key   text primary key,
  value jsonb not null
);

-- ------------------------------------------------------------------ sécurité
do $$
declare t text;
begin
  foreach t in array array['producers','profiles','my_list','progress','reactions','rentals','productions','production_events','catalog_overrides','demo_meta'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

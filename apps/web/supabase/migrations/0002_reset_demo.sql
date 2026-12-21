-- Réinitialisation de la démonstration (CdC 11.3, Q35).
-- Remet la base dans son état de départ : comptes de démo, producteurs, productions
-- d'exemple à différents statuts, demande de producteur en attente.
-- Supprime les comptes créés pendant la démonstration (et leurs données).
-- Exécutable uniquement avec la clé secrète (service_role), jamais par la clé publique.
-- Les « where true » sont requis : Supabase refuse les DELETE sans condition via l'API (extension safeupdate).

create or replace function public.reset_demo()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  u_free     constant uuid := '00000000-0000-4000-8000-000000000001';
  u_premium  constant uuid := '00000000-0000-4000-8000-000000000002';
  u_producer constant uuid := '00000000-0000-4000-8000-000000000003';
  u_admin    constant uuid := '00000000-0000-4000-8000-000000000004';
  u_teranga  constant uuid := '00000000-0000-4000-8000-000000000005';
  u_kumasi   constant uuid := '00000000-0000-4000-8000-000000000006';
  p_atak  uuid := gen_random_uuid();
  p_mono  uuid := gen_random_uuid();
  p_aneho uuid := gen_random_uuid();
  p_kpal  uuid := gen_random_uuid();
  p_stl   uuid := gen_random_uuid();
  removed int;
begin
  -- 1. comptes créés pendant la démo : supprimés de l'authentification et de la base
  select count(*) into removed from public.profiles where not is_demo;
  delete from auth.users where id in (select id from public.profiles where not is_demo);
  delete from public.profiles where not is_demo;

  -- 2. tables de démonstration vidées
  delete from public.production_events where true;
  delete from public.productions where true;
  delete from public.my_list where true;
  delete from public.progress where true;
  delete from public.reactions where true;
  delete from public.rentals where true;
  delete from public.catalog_overrides where true;
  update public.profiles set producer_id = null where producer_id is not null;
  delete from public.producers where true;

  -- 3. producteurs
  insert into public.producers (id, name, city, country, bio, status, created_at, reviewed_at) values
    ('lagune-films',    'Lagune Films',    'Lomé',   'TG', 'Société de production fictive installée à Lomé : drames, séries et documentaires.', 'approved', now() - interval '400 days', now() - interval '399 days'),
    ('studio-teranga',  'Studio Teranga',  'Dakar',  'SN', 'Studio fictif de Dakar, spécialisé dans les comédies et les films musicaux.',     'approved', now() - interval '380 days', now() - interval '379 days'),
    ('bafang-pictures', 'Bafang Pictures', 'Douala', 'CM', 'Société fictive de Douala : thrillers et films d’aventure.',                          'approved', now() - interval '300 days', now() - interval '299 days');

  -- 4. comptes de démonstration (aucun mot de passe : connexion en un clic sur la page de connexion)
  insert into public.profiles (id, role, display_name, email, demo_key, is_demo, plan, plan_started_at, producer_id) values
    (u_free,     'viewer',   'Kofi B.',      'spectateur@demo.yiroplay', 'free',     true, null,    null,                     null),
    (u_premium,  'viewer',   'Akossiwa D.',  'premium@demo.yiroplay',    'premium',  true, 'month', now() - interval '3 days', null),
    (u_producer, 'producer', 'Lagune Films', 'producteur@demo.yiroplay', 'producer', true, null,    null,                     'lagune-films'),
    (u_admin,    'admin',    'Admin démo',   'admin@demo.yiroplay',      'admin',    true, null,    null,                     null),
    (u_teranga,  'producer', 'Studio Teranga', 'teranga@demo.yiroplay',  null,       true, null,    null,                     'studio-teranga'),
    (u_kumasi,   'viewer',   'Yaw Mensah',   'kumasi@demo.yiroplay',     null,       true, null,    null,                     null)
  on conflict (id) do update set role = excluded.role, display_name = excluded.display_name, email = excluded.email,
    demo_key = excluded.demo_key, plan = excluded.plan, plan_started_at = excluded.plan_started_at, producer_id = excluded.producer_id;

  -- 5. demande de producteur en attente de validation (Q23)
  insert into public.producers (id, name, city, country, bio, status, applicant_id, created_at) values
    ('kumasi-reels', 'Kumasi Reels', 'Kumasi', 'GH', 'Collectif fictif de Kumasi : courts-métrages et séries en twi et en anglais. Catalogue de 6 œuvres.', 'pending', u_kumasi, now() - interval '1 day');
  update public.profiles set producer_id = 'kumasi-reels' where id = u_kumasi;

  -- 6. état personnel des spectateurs de démonstration
  insert into public.my_list (user_id, work_id, added_at) values
    (u_premium, 'kara', now() - interval '1 day'), (u_premium, 'zinder', now() - interval '2 days'), (u_premium, 'accra', now() - interval '3 days'),
    (u_free, 'kumasi', now() - interval '1 day'), (u_free, 'teranga', now() - interval '2 days');
  insert into public.progress (user_id, work_id, pct) values
    (u_premium, 'omooba', 62), (u_premium, 'abidjan', 35), (u_premium, 'mono', 80), (u_free, 'kumasi', 40);

  -- 7. productions d'exemple de Lagune Films (une par statut) et de Studio Teranga
  insert into public.productions (id, producer_id, slug, title, type, status, is_seed, created_at, updated_at, submitted_at, data) values
  (p_atak, 'lagune-films', 'atakpame-1994', 'Atakpamé 1994', 'film', 'rejected', true, now() - interval '9 days', now() - interval '2 hours', now() - interval '4 days',
   '{"title":"Atakpamé 1994","type":"film","synopsis":"Été 1994. Dans une ville des plateaux, trois amis d’enfance voient leur avenir basculer lorsque la coopérative de café de leurs parents fait faillite.","genres":["Drame","Historique"],"country":"TG","year":2026,"ageRating":"13+","durationMin":104,"director":"Edem Kodjo","cast":["Afi Mensah","Komlan Adjo"],"audioLanguages":["Français","Éwé"],"subtitleLanguages":["Français","Anglais"],"seasons":[],"poster":{"artStyle":"bands","palette":["#F2C14E","#7A4B12","#1C130A"]},"videoReceived":true,"trailerSec":250,"territories":["WORLD"],"access":"rental","rentalTier":1500,"rightsDeclared":true}'),
  (p_mono, 'lagune-films', 'les-gardiens-du-mono', 'Les Gardiens du Mono', 'serie', 'in_review', true, now() - interval '6 days', now() - interval '1 day', now() - interval '3 days',
   '{"title":"Les Gardiens du Mono","type":"serie","synopsis":"Le long du fleuve Mono, une garde forestière et un pêcheur s’allient pour protéger une réserve menacée par un projet de barrage. Une série écologique et familiale.","genres":["Drame familial","Aventure"],"country":"TG","year":2026,"ageRating":"10+","durationMin":0,"director":"Akpéné Lawson","cast":["Sena Amegee","Yao Dogbe","Kafui Agbo"],"audioLanguages":["Français","Mina"],"subtitleLanguages":["Français","Anglais"],"seasons":[{"episodes":[{"title":"La crue","durationMin":42},{"title":"Le barrage","durationMin":44},{"title":"Les pirogues","durationMin":41},{"title":"La réserve","durationMin":45}]}],"poster":{"artStyle":"wave","palette":["#5BD455","#1F5A3A","#0C1A14"]},"videoReceived":true,"trailerSec":95,"territories":["WORLD"],"access":"premium","rentalTier":null,"rightsDeclared":true}'),
  (p_aneho, 'lagune-films', 'lumiere-d-aneho', 'Lumière d’Aného', 'documentaire', 'submitted', true, now() - interval '3 days', now() - interval '5 hours', now() - interval '5 hours',
   '{"title":"Lumière d’Aného","type":"documentaire","synopsis":"Portrait de la dernière famille de photographes de studio d’Aného, entre archives sur plaques de verre et portraits pour les réseaux sociaux.","genres":["Société","Historique"],"country":"TG","year":2025,"ageRating":"TP","durationMin":72,"director":"Mawuli Ahadji","cast":[],"audioLanguages":["Français","Mina"],"subtitleLanguages":["Français","Anglais"],"seasons":[],"poster":{"artStyle":"ring","palette":["#FFB347","#C2410C","#2A1420"]},"videoReceived":true,"trailerSec":120,"territories":["WORLD"],"access":"free","rentalTier":null,"rightsDeclared":true}'),
  (p_kpal, 'lagune-films', 'sur-la-route-de-kpalime', 'Sur la route de Kpalimé', 'film', 'draft', true, now() - interval '1 day', now() - interval '1 day', null,
   '{"title":"Sur la route de Kpalimé","type":"film","synopsis":"Un chauffeur de taxi-brousse et une étudiante en médecine traversent le pays en une nuit.","genres":["Comédie"],"country":"TG","year":2026,"ageRating":"TP","durationMin":0,"director":"","cast":[],"audioLanguages":["Français"],"subtitleLanguages":[],"seasons":[],"poster":{"artStyle":"sun","palette":["#FF9A3D","#6B1F3A","#140E1C"]},"videoReceived":false,"trailerSec":0,"territories":["WORLD"],"access":"premium","rentalTier":null,"rightsDeclared":false}'),
  (p_stl, 'studio-teranga', 'saint-louis-dernier-train', 'Saint-Louis, dernier train', 'film', 'submitted', true, now() - interval '2 days', now() - interval '20 hours', now() - interval '20 hours',
   '{"title":"Saint-Louis, dernier train","type":"film","synopsis":"1990. Le dernier train Dakar–Saint-Louis va cesser de circuler. À son bord, une chanteuse de jazz et un contrôleur à la veille de la retraite.","genres":["Musique","Romance"],"country":"SN","year":2026,"ageRating":"TP","durationMin":96,"director":"Aminata Ndiaye","cast":["Fatou Sarr","Ibrahima Diop"],"audioLanguages":["Français","Wolof"],"subtitleLanguages":["Français","Anglais"],"seasons":[],"poster":{"artStyle":"silh","palette":["#9AB6FF","#2B3A7A","#0E1024"]},"videoReceived":true,"trailerSec":140,"territories":["WORLD"],"access":"premium_or_rental","rentalTier":1000,"rightsDeclared":true}');

  insert into public.production_events (production_id, from_status, to_status, at, by_user_id, by_name, reason) values
    (p_atak, null, 'draft', now() - interval '9 days', u_producer, 'Lagune Films', null),
    (p_atak, 'draft', 'submitted', now() - interval '4 days', u_producer, 'Lagune Films', null),
    (p_atak, 'submitted', 'in_review', now() - interval '1 day', u_admin, 'Admin démo', null),
    (p_atak, 'in_review', 'rejected', now() - interval '2 hours', u_admin, 'Admin démo', 'Bande-annonce trop longue (4 min 10 s) : 3 minutes maximum. Merci d’envoyer une version raccourcie, le reste de la fiche est conforme.'),
    (p_mono, null, 'draft', now() - interval '6 days', u_producer, 'Lagune Films', null),
    (p_mono, 'draft', 'submitted', now() - interval '3 days', u_producer, 'Lagune Films', null),
    (p_mono, 'submitted', 'in_review', now() - interval '1 day', u_admin, 'Admin démo', null),
    (p_aneho, null, 'draft', now() - interval '3 days', u_producer, 'Lagune Films', null),
    (p_aneho, 'draft', 'submitted', now() - interval '5 hours', u_producer, 'Lagune Films', null),
    (p_kpal, null, 'draft', now() - interval '1 day', u_producer, 'Lagune Films', null),
    (p_stl, null, 'draft', now() - interval '2 days', u_teranga, 'Studio Teranga', null),
    (p_stl, 'draft', 'submitted', now() - interval '20 hours', u_teranga, 'Studio Teranga', null);

  insert into public.demo_meta (key, value) values ('last_reset', to_jsonb(now()))
  on conflict (key) do update set value = excluded.value;

  return jsonb_build_object('reset_at', now(), 'removed_accounts', removed);
end;
$$;

revoke all on function public.reset_demo() from public, anon, authenticated;
grant execute on function public.reset_demo() to service_role;

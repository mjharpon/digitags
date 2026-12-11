-- Propales v2 (déc. 2026), suite au crash test de l'outil.
-- À exécuter dans Supabase : SQL Editor → coller → Run. Relançable sans risque.

-- 1) Réglages de l'équipe, propale par propale.
--    Le client peut-il ajuster le nombre de jours ? (oui par défaut, comme avant)
alter table proposals add column if not exists client_can_edit_days boolean not null default true;

-- 2) Réglages de l'équipe, profil par profil.
--    included = false : profil « En option », proposé mais hors du budget de base
--    (le client peut le cocher pour l'ajouter à son estimation).
--    show_original_cv = true : le client voit le CV d'origine (nominatif) de ce profil.
alter table proposal_items add column if not exists included boolean not null default true;
alter table proposal_items add column if not exists show_original_cv boolean not null default false;

-- 3) Demandes d'entretiens envoyées par les clients depuis leur propale.
--    Écrites par le site (clé service), lues et traitées par l'équipe dans /talents.
create table if not exists proposal_responses (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid not null references proposals(id) on delete cascade,
  created_at timestamptz not null default now(),
  contact_name text,
  contact_email text,
  message text,
  start_date date,
  items jsonb not null default '[]'::jsonb,
  total numeric,
  handled boolean not null default false
);
create index if not exists proposal_responses_proposal_idx on proposal_responses (proposal_id, created_at desc);

alter table proposal_responses enable row level security;
drop policy if exists team_all on proposal_responses;
create policy team_all on proposal_responses for all using (is_team()) with check (is_team());

-- 4) Dépôt des CV anonymisés depuis /talents : l'équipe peut ajouter et remplacer
--    des fichiers dans le bucket privé docs-internes (la lecture existait déjà).
drop policy if exists team_insert_docs_internes on storage.objects;
create policy team_insert_docs_internes on storage.objects
  for insert with check (bucket_id = 'docs-internes' and is_team());
drop policy if exists team_update_docs_internes on storage.objects;
create policy team_update_docs_internes on storage.objects
  for update using (bucket_id = 'docs-internes' and is_team());

-- Contrôle : doit afficher 4 lignes.
select 'proposals.client_can_edit_days' as element, count(*) from information_schema.columns where table_name = 'proposals' and column_name = 'client_can_edit_days'
union all select 'proposal_items.included', count(*) from information_schema.columns where table_name = 'proposal_items' and column_name = 'included'
union all select 'proposal_responses', count(*) from information_schema.tables where table_name = 'proposal_responses'
union all select 'policies docs-internes', count(*) from pg_policies where tablename = 'objects' and policyname in ('team_insert_docs_internes', 'team_update_docs_internes');

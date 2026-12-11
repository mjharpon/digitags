-- Propales : filtres de recherche utilisés pour trouver les profils, pour
-- revenir au même listing quand on ajoute des profils à une propale existante.
-- À exécuter dans Supabase : SQL Editor → coller → Run. Sans risque pour l'existant.

alter table proposals add column if not exists search_filters jsonb;

-- Vérification : doit renvoyer 1 ligne.
select column_name from information_schema.columns
where table_name = 'proposals' and column_name = 'search_filters';

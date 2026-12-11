-- Propales : avis de l'expert digitags sur chaque profil (note sur 5 + commentaire
-- déjà existant dans « note »), signé du prénom de l'expert qui prépare la propale.
-- À exécuter dans Supabase : SQL Editor → coller → Run. Sans risque pour l'existant.

alter table proposal_items add column if not exists rating smallint;
alter table proposal_items drop constraint if exists proposal_items_rating_check;
alter table proposal_items add constraint proposal_items_rating_check check (rating is null or rating between 1 and 5);
alter table proposals add column if not exists reviewer_name text;

-- Vérification : doit renvoyer 2 lignes.
select table_name, column_name from information_schema.columns
where (table_name = 'proposal_items' and column_name = 'rating')
   or (table_name = 'proposals' and column_name = 'reviewer_name');

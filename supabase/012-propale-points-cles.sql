-- Propales : « points clés » du CV par profil, rédigés (ou pré-remplis depuis le CV
-- puis relus) par l'équipe, affichés au client dans la liste des profils.
-- À exécuter dans Supabase : SQL Editor → coller → Run. Sans risque pour l'existant.

alter table proposal_items add column if not exists highlights text;

-- Vérification : doit renvoyer 1 ligne.
select column_name from information_schema.columns
where table_name = 'proposal_items' and column_name = 'highlights';

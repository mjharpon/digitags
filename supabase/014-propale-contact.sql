-- Propales : contact côté client (prénom, nom, email), saisi par l'équipe à la
-- création. Le client n'a plus à se présenter pour demander des entretiens, et
-- le message d'envoi peut s'ouvrir directement dans la messagerie.
-- À exécuter dans Supabase : SQL Editor → coller → Run. Sans risque pour l'existant.

alter table proposals add column if not exists contact_first_name text;
alter table proposals add column if not exists contact_last_name text;
alter table proposals add column if not exists contact_email text;

-- Vérification : doit renvoyer 3 lignes.
select column_name from information_schema.columns
where table_name = 'proposals' and column_name like 'contact_%';

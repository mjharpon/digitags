-- Propales : textes du profil ajustables propale par propale (compétences,
-- références, formation), sans modifier la fiche du freelance. Vide = texte de la fiche.
-- À exécuter dans Supabase : SQL Editor → coller → Run. Sans risque pour l'existant.

alter table proposal_items add column if not exists skills_text text;
alter table proposal_items add column if not exists refs_text text;
alter table proposal_items add column if not exists formation_text text;

-- Vérification : doit renvoyer 3 lignes.
select column_name from information_schema.columns
where table_name = 'proposal_items' and column_name in ('skills_text', 'refs_text', 'formation_text');

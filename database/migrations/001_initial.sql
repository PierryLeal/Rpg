-- Initial schema for RPG Platform
-- Managed by Prisma — this file serves as reference only

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- The actual tables are created and managed via Prisma migrations.
-- Run: docker compose exec auth-service npx prisma migrate dev

-- Seed reference data for D&D backgrounds
CREATE TABLE IF NOT EXISTS dnd_backgrounds (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  skill_proficiencies JSONB,
  tool_proficiencies JSONB,
  languages JSONB,
  equipment JSONB,
  feature_name VARCHAR(100),
  feature_description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO dnd_backgrounds (id, name, description, skill_proficiencies) VALUES
  ('acolyte',      'Acólito',       'Você passou sua vida a serviço de um templo.',         '["Intuição","Religião"]'),
  ('criminal',     'Criminoso',     'Você tem experiência de vida nas margens da lei.',     '["Enganação","Furtividade"]'),
  ('folk-hero',    'Herói do Povo', 'Você surgiu das fileiras das pessoas comuns.',         '["Adestrar Animais","Sobrevivência"]'),
  ('noble',        'Nobre',         'Você compreende riqueza, poder e privilégio.',          '["História","Persuasão"]'),
  ('sage',         'Sábio',         'Você passou anos aprendendo os segredos do mundo.',   '["Arcanismo","História"]'),
  ('soldier',      'Soldado',       'Você treinou e lutou como parte de um exército.',      '["Atletismo","Intimidação"]'),
  ('outlander',    'Forasteiro',    'Você cresceu nas regiões selvagens.',                  '["Atletismo","Sobrevivência"]'),
  ('entertainer',  'Artista',       'Você prospera diante de uma audiência.',               '["Acrobacia","Atuação"]'),
  ('hermit',       'Eremita',       'Você viveu em reclusão por um período de sua vida.',   '["Medicina","Religião"]'),
  ('urchin',       'Órfão de Rua',  'Você cresceu nas ruas, limpando sapatos.',             '["Prestidigitação","Furtividade"]')
ON CONFLICT (id) DO NOTHING;

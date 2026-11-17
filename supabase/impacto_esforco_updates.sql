-- Suporte opcional para colunas de priorização Impacto x Esforço na tabela acoes_kanban
-- Obs: O sistema também persiste esses campos dentro de plano_5w2h (JSONB) para compatibilidade imediata.

ALTER TABLE public.acoes_kanban
  ADD COLUMN IF NOT EXISTS modelo_priorizacao text DEFAULT 'gut' CHECK (modelo_priorizacao IN ('gut', 'impacto_esforco')),
  ADD COLUMN IF NOT EXISTS impacto integer CHECK (impacto BETWEEN 1 AND 5),
  ADD COLUMN IF NOT EXISTS esforco integer CHECK (esforco BETWEEN 1 AND 5),
  ADD COLUMN IF NOT EXISTS score_impacto_esforco integer;

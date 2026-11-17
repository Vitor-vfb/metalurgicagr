-- Suporte opcional para colunas de verificação de eficácia (Melhoria Contínua) na tabela acoes_kanban
-- Obs: O sistema também persiste esses campos dentro de plano_5w2h (JSONB) para compatibilidade imediata.

ALTER TABLE public.acoes_kanban
  ADD COLUMN IF NOT EXISTS status_eficacia text DEFAULT 'aguardando_verificacao' CHECK (status_eficacia IN ('aguardando_verificacao', 'eficaz', 'necessita_ajuste')),
  ADD COLUMN IF NOT EXISTS data_verificacao timestamptz,
  ADD COLUMN IF NOT EXISTS avaliador_eficacia_id uuid REFERENCES public.usuarios(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS avaliador_eficacia_nome text,
  ADD COLUMN IF NOT EXISTS parecer_eficacia text;

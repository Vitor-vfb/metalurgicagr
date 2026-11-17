-- =============================================================================
-- METALÚRGICA GR - MELHORIA CONTÍNUA (VERIFICAÇÃO DE EFICÁCIA)
-- Execute este script no SQL Editor do Supabase
-- =============================================================================

-- 1. Adicionar colunas de verificação de eficácia na tabela acoes_kanban
ALTER TABLE public.acoes_kanban
  ADD COLUMN IF NOT EXISTS status_eficacia TEXT NOT NULL DEFAULT 'aguardando_verificacao'
    CHECK (status_eficacia IN ('aguardando_verificacao', 'eficaz', 'necessita_ajuste')),
  ADD COLUMN IF NOT EXISTS data_verificacao TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS avaliador_eficacia_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS avaliador_eficacia_nome TEXT,
  ADD COLUMN IF NOT EXISTS parecer_eficacia TEXT;

-- 2. Garantir RLS habilitado na tabela acoes_kanban
ALTER TABLE public.acoes_kanban ENABLE ROW LEVEL SECURITY;

-- 3. Políticas RLS para SELECT e UPDATE (Gestor da própria área e Diretoria em todas as áreas)
DROP POLICY IF EXISTS "acoes_select_melhoria_continua" ON public.acoes_kanban;
CREATE POLICY "acoes_select_melhoria_continua"
  ON public.acoes_kanban FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.id = auth.uid()
        AND (
          u.role = 'diretoria'
          OR (
            u.role = 'gestor'
            AND (
              acoes_kanban.area_responsavel_id = u.area_id
              OR acoes_kanban.responsavel_id = u.id
            )
          )
        )
    )
  );

DROP POLICY IF EXISTS "acoes_update_melhoria_continua" ON public.acoes_kanban;
CREATE POLICY "acoes_update_melhoria_continua"
  ON public.acoes_kanban FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.id = auth.uid()
        AND (
          u.role = 'diretoria'
          OR (
            u.role = 'gestor'
            AND (
              acoes_kanban.area_responsavel_id = u.area_id
              OR acoes_kanban.responsavel_id = u.id
            )
          )
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.id = auth.uid()
        AND (
          u.role = 'diretoria'
          OR (
            u.role = 'gestor'
            AND (
              acoes_kanban.area_responsavel_id = u.area_id
              OR acoes_kanban.responsavel_id = u.id
            )
          )
        )
    )
  );

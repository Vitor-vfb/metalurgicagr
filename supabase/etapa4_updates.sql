-- =============================================================================
-- METALÚRGICA GR - ETAPA 4: TRIAGEM DE RELATOS E FLUXO DA OS
-- Execute este script no SQL Editor do Supabase
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. NOVAS COLUNAS NA TABELA public.submissoes
-- -----------------------------------------------------------------------------
ALTER TABLE public.submissoes
  ADD COLUMN IF NOT EXISTS justificativa_recusa TEXT NULL,
  ADD COLUMN IF NOT EXISTS analisado_fluxo BOOLEAN NOT NULL DEFAULT false;

-- -----------------------------------------------------------------------------
-- 2. POLÍTICAS RLS PARA submissoes, etapas_fluxo_os E acoes_kanban
-- -----------------------------------------------------------------------------

-- Garante leitura e atualização em submissoes para usuários autenticados
DROP POLICY IF EXISTS "submissoes_select_public" ON public.submissoes;
CREATE POLICY "submissoes_select_public"
  ON public.submissoes
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "submissoes_update_gestor_diretoria" ON public.submissoes;
DROP POLICY IF EXISTS "submissoes_update_authenticated" ON public.submissoes;
CREATE POLICY "submissoes_update_authenticated"
  ON public.submissoes
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Garante leitura e escrita em etapas_fluxo_os para usuários autenticados
DROP POLICY IF EXISTS "etapas_os_select_authenticated" ON public.etapas_fluxo_os;
CREATE POLICY "etapas_os_select_authenticated"
  ON public.etapas_fluxo_os
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "etapas_os_write_gestor_diretoria" ON public.etapas_fluxo_os;
DROP POLICY IF EXISTS "etapas_os_all_authenticated" ON public.etapas_fluxo_os;
CREATE POLICY "etapas_os_all_authenticated"
  ON public.etapas_fluxo_os
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Garante leitura e escrita em acoes_kanban para usuários autenticados
DROP POLICY IF EXISTS "acoes_kanban_select_roles" ON public.acoes_kanban;
CREATE POLICY "acoes_kanban_select_roles"
  ON public.acoes_kanban
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "acoes_kanban_write_gestor_diretoria" ON public.acoes_kanban;
DROP POLICY IF EXISTS "acoes_kanban_all_authenticated" ON public.acoes_kanban;
CREATE POLICY "acoes_kanban_all_authenticated"
  ON public.acoes_kanban
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

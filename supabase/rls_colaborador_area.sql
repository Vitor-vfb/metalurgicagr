-- =============================================================================
-- METALÚRGICA GR - RLS PARA VISUALIZAÇÃO POR ÁREA NO "MEU PAINEL" (COLABORADOR)
-- Execute este script no SQL Editor do Supabase
-- =============================================================================

-- 1. Permitir que qualquer usuário autenticado visualize submissões/relatos:
--    - enviados por ele mesmo (autor_id = auth.uid()), OU
--    - direcionados à área/setor ao qual ele está vinculado (area_destino_id = get_my_area_id()), OU
--    - se for gestor/diretoria
DROP POLICY IF EXISTS "submissoes_select_roles" ON public.submissoes;
CREATE POLICY "submissoes_select_roles"
  ON public.submissoes
  FOR SELECT
  TO authenticated
  USING (
    autor_id = auth.uid()
    OR (
      public.get_my_area_id() IS NOT NULL
      AND area_destino_id = public.get_my_area_id()
    )
    OR public.get_my_role() = 'diretoria'
    OR (
      public.get_my_role() = 'gestor'
      AND (area_destino_id = public.get_my_area_id() OR area_destino_id IS NULL)
    )
  );

-- 2. Garantir que qualquer usuário autenticado possa visualizar ações do Kanban
--    (necessário para acompanhar "Minhas Pendências" e "Ações da Minha Área" em modo leitura)
DROP POLICY IF EXISTS "acoes_select_melhoria_continua" ON public.acoes_kanban;
DROP POLICY IF EXISTS "acoes_kanban_select_roles" ON public.acoes_kanban;
CREATE POLICY "acoes_kanban_select_roles"
  ON public.acoes_kanban
  FOR SELECT
  TO authenticated
  USING (true);

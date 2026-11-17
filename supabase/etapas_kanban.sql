-- =============================================================================
-- METALÚRGICA GR - TABELA DINÂMICA DE ETAPAS DO KANBAN (etapas_kanban)
-- Execute este script no SQL Editor do Supabase
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.etapas_kanban (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  titulo TEXT NOT NULL,
  cor_topo TEXT NOT NULL DEFAULT '#292D30',
  ordem INTEGER NOT NULL DEFAULT 1,
  tipo_final TEXT NULL CHECK (tipo_final IN ('concluido', 'recusado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_etapas_kanban_updated_at ON public.etapas_kanban;
CREATE TRIGGER trg_etapas_kanban_updated_at
  BEFORE UPDATE ON public.etapas_kanban
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Permite que acoes_kanban.status aceite slugs dinâmicos criados em etapas_kanban
ALTER TABLE public.acoes_kanban
  DROP CONSTRAINT IF EXISTS acoes_kanban_status_check;

-- RLS para etapas_kanban
ALTER TABLE public.etapas_kanban ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "etapas_kanban_select_authenticated" ON public.etapas_kanban;
CREATE POLICY "etapas_kanban_select_authenticated"
  ON public.etapas_kanban
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "etapas_kanban_all_diretoria" ON public.etapas_kanban;
CREATE POLICY "etapas_kanban_all_diretoria"
  ON public.etapas_kanban
  FOR ALL
  TO authenticated
  USING (public.get_my_role() = 'diretoria')
  WITH CHECK (public.get_my_role() = 'diretoria');

-- Seed inicial das 6 etapas padrão do Kanban
INSERT INTO public.etapas_kanban (slug, titulo, cor_topo, ordem, tipo_final)
VALUES
  ('em_analise', 'EM ANÁLISE', '#292D30', 1, NULL),
  ('aprovado', 'APROVADO', '#292D30', 2, NULL),
  ('em_execucao', 'EM EXECUÇÃO', '#D49A42', 3, NULL),
  ('em_verificacao', 'EM VERIFICAÇÃO', '#D49A42', 4, NULL),
  ('concluido', 'CONCLUÍDO', '#526B60', 5, 'concluido'),
  ('recusado', 'RECUSADO', '#C64B45', 6, 'recusado')
ON CONFLICT (slug) DO NOTHING;

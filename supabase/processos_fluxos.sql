-- Tabela para armazenar múltiplos fluxos de Mapeamento de Processos da empresa
CREATE TABLE IF NOT EXISTS public.processos_fluxos (
  id text PRIMARY KEY,
  titulo text NOT NULL,
  descricao text NOT NULL DEFAULT '',
  categoria_ou_area text NOT NULL DEFAULT 'Geral / Ponta a Ponta',
  is_padrao boolean NOT NULL DEFAULT false,
  etapas jsonb NOT NULL DEFAULT '[]'::jsonb,
  criado_por_nome text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.processos_fluxos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "processos_fluxos_select_auth" ON public.processos_fluxos;
CREATE POLICY "processos_fluxos_select_auth"
  ON public.processos_fluxos FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "processos_fluxos_write_gestao" ON public.processos_fluxos;
CREATE POLICY "processos_fluxos_write_gestao"
  ON public.processos_fluxos FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.id = auth.uid() AND u.role IN ('diretoria', 'gestor')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.id = auth.uid() AND u.role IN ('diretoria', 'gestor')
    )
  );

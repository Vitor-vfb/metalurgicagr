-- =============================================================================
-- METALÚRGICA GR - TABELA DE FLUXOS DE PROCESSOS (MAPEAMENTO DE PROCESSOS)
-- Execute este script no SQL Editor do Supabase
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.processos_fluxos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo TEXT NOT NULL,
  descricao TEXT NOT NULL DEFAULT '',
  categoria_ou_area TEXT NOT NULL DEFAULT 'Geral / Ponta a Ponta',
  is_padrao BOOLEAN NOT NULL DEFAULT false,
  etapas JSONB NOT NULL DEFAULT '[]'::jsonb,
  criado_por_id UUID REFERENCES public.usuarios(id) ON DELETE SET NULL,
  criado_por_nome TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Habilitar RLS (Row Level Security)
ALTER TABLE public.processos_fluxos ENABLE ROW LEVEL SECURITY;

-- SELECT: permitido para qualquer usuário autenticado
DROP POLICY IF EXISTS "processos_fluxos_select_auth" ON public.processos_fluxos;
CREATE POLICY "processos_fluxos_select_auth"
  ON public.processos_fluxos FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- INSERT: permitido apenas para gestor ou diretoria
DROP POLICY IF EXISTS "processos_fluxos_insert_gestao" ON public.processos_fluxos;
CREATE POLICY "processos_fluxos_insert_gestao"
  ON public.processos_fluxos FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.id = auth.uid() AND u.role IN ('gestor', 'diretoria')
    )
  );

-- UPDATE: permitido apenas para gestor ou diretoria
DROP POLICY IF EXISTS "processos_fluxos_update_gestao" ON public.processos_fluxos;
CREATE POLICY "processos_fluxos_update_gestao"
  ON public.processos_fluxos FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.id = auth.uid() AND u.role IN ('gestor', 'diretoria')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.id = auth.uid() AND u.role IN ('gestor', 'diretoria')
    )
  );

-- DELETE: permitido apenas para gestor ou diretoria (e bloqueado para fluxo padrão via app)
DROP POLICY IF EXISTS "processos_fluxos_delete_gestao" ON public.processos_fluxos;
CREATE POLICY "processos_fluxos_delete_gestao"
  ON public.processos_fluxos FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.usuarios u
      WHERE u.id = auth.uid() AND u.role IN ('gestor', 'diretoria')
    )
  );

-- Seed idempotente do Fluxo Padrão de OS (Pedido à Entrega)
INSERT INTO public.processos_fluxos (
  titulo,
  descricao,
  categoria_ou_area,
  is_padrao,
  etapas,
  criado_por_nome
)
SELECT
  'Fluxo Padrão de OS (Pedido à Entrega)',
  'O caminho completo do serviço na fábrica, do pedido à entrega — com marcos de entrada, checklist de conferência e saída.',
  'Geral / Ponta a Ponta',
  true,
  '[
    {
      "id": "os-etapa-1",
      "numero": 1,
      "titulo": "Pedido",
      "area_responsavel": "Comercial / Vendas",
      "marco_entrada": "O cliente fez o pedido",
      "checklist": [
        { "id": "os-1-1", "texto": "Medida da peça" },
        { "id": "os-1-2", "texto": "Quantidade" },
        { "id": "os-1-3", "texto": "Material" },
        { "id": "os-1-4", "texto": "Prazo desejado" },
        { "id": "os-1-5", "texto": "Contato do cliente" }
      ],
      "marco_saida": "Pedido completo registrado",
      "status_validacao": "validado"
    },
    {
      "id": "os-etapa-2",
      "numero": 2,
      "titulo": "Orçamento e desenho",
      "area_responsavel": "Engenharia / Projetos",
      "marco_entrada": "Pedido completo",
      "checklist": [
        { "id": "os-2-1", "texto": "Desenho feito e na revisão certa" },
        { "id": "os-2-2", "texto": "Orçamento aprovado pelo cliente" },
        { "id": "os-2-3", "texto": "Prazo confirmado" },
        { "id": "os-2-4", "texto": "OS aberta" }
      ],
      "marco_saida": "OS aberta com desenho e plano",
      "status_validacao": "a_validar"
    },
    {
      "id": "os-etapa-3",
      "numero": 3,
      "titulo": "Produção",
      "area_responsavel": "Produção",
      "marco_entrada": "OS com desenho e plano",
      "checklist": [
        { "id": "os-3-1", "texto": "Material separado" },
        { "id": "os-3-2", "texto": "Desenho com quem vai fazer" },
        { "id": "os-3-3", "texto": "Peça conferida com o desenho" }
      ],
      "marco_saida": "Peça pronta e conferida",
      "status_validacao": "a_validar"
    },
    {
      "id": "os-etapa-4",
      "numero": 4,
      "titulo": "Entrega",
      "area_responsavel": "Expedição / Logística",
      "marco_entrada": "Peça pronta e conferida",
      "checklist": [
        { "id": "os-4-1", "texto": "Peça embalada" },
        { "id": "os-4-2", "texto": "Nota emitida" },
        { "id": "os-4-3", "texto": "Cliente avisado" },
        { "id": "os-4-4", "texto": "Passo a passo registrado" }
      ],
      "marco_saida": "Cliente recebeu",
      "status_validacao": "a_validar"
    }
  ]'::jsonb,
  'Sistema'
WHERE NOT EXISTS (
  SELECT 1 FROM public.processos_fluxos WHERE is_padrao = true
);

-- =============================================================================
-- METALÚRGICA GR - SISTEMA DE GESTÃO DE INOVAÇÃO E MELHORIA CONTÍNUA
-- Script de Criação de Schema (PostgreSQL / Supabase)
-- =============================================================================

-- Extensão para geração de UUIDs
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Função utilitária para atualizar automaticamente o campo updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- 1. TABELA: areas
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT UNIQUE NOT NULL,
  ativa BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_areas_updated_at
  BEFORE UPDATE ON public.areas
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- 2. TABELA: usuarios
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.usuarios (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'colaborador' CHECK (role IN ('colaborador', 'gestor', 'diretoria')),
  area_id UUID REFERENCES public.areas(id) ON DELETE SET NULL,
  pontos_inovacao INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_usuarios_updated_at
  BEFORE UPDATE ON public.usuarios
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- 3. TABELA: configuracao_formulario
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.configuracao_formulario (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo_formulario TEXT NOT NULL CHECK (tipo_formulario IN ('ideia', 'problema')),
  label TEXT NOT NULL,
  tipo_campo TEXT NOT NULL CHECK (tipo_campo IN ('texto_curto', 'texto_longo', 'selecao', 'escala')),
  opcoes JSONB NULL,
  obrigatorio BOOLEAN NOT NULL DEFAULT true,
  ordem INTEGER NOT NULL DEFAULT 0,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_configuracao_formulario_updated_at
  BEFORE UPDATE ON public.configuracao_formulario
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- 4. TABELA: acoes_kanban
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.acoes_kanban (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo SERIAL,
  titulo TEXT NOT NULL,
  descricao TEXT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('melhoria_processo', 'inovacao')),
  status TEXT NOT NULL DEFAULT 'em_analise' CHECK (status IN ('em_analise', 'aprovado', 'em_execucao', 'em_verificacao', 'concluido', 'recusado')),
  area_responsavel_id UUID NULL REFERENCES public.areas(id) ON DELETE SET NULL,
  responsavel_id UUID NULL REFERENCES public.usuarios(id) ON DELETE SET NULL,
  gut_gravidade INTEGER NULL CHECK (gut_gravidade BETWEEN 1 AND 5),
  gut_urgencia INTEGER NULL CHECK (gut_urgencia BETWEEN 1 AND 5),
  gut_tendencia INTEGER NULL CHECK (gut_tendencia BETWEEN 1 AND 5),
  gut_score INTEGER GENERATED ALWAYS AS (gut_gravidade * gut_urgencia * gut_tendencia) STORED,
  plano_5w2h JSONB NULL,
  prazo DATE NULL,
  justificativa_recusa TEXT NULL,
  evidencia_conclusao TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_acoes_kanban_updated_at
  BEFORE UPDATE ON public.acoes_kanban
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- 5. TABELA: submissoes
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.submissoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo SERIAL,
  tipo TEXT NOT NULL CHECK (tipo IN ('ideia', 'problema')),
  anonimo BOOLEAN NOT NULL DEFAULT false,
  autor_id UUID NULL REFERENCES public.usuarios(id) ON DELETE SET NULL,
  area_destino_id UUID NULL REFERENCES public.areas(id) ON DELETE SET NULL,
  respostas_dinamicas JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'sem_acao' CHECK (status IN ('sem_acao', 'em_andamento', 'solucionado', 'recusado')),
  acao_id UUID NULL REFERENCES public.acoes_kanban(id) ON DELETE SET NULL,
  parecer_tecnico JSONB NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_submissoes_updated_at
  BEFORE UPDATE ON public.submissoes
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- 6. TABELA: etapas_fluxo_os
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.etapas_fluxo_os (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ordem INTEGER NOT NULL,
  titulo TEXT NOT NULL,
  regra_entrada TEXT NULL,
  checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
  regra_saida TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_etapas_fluxo_os_updated_at
  BEFORE UPDATE ON public.etapas_fluxo_os
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- =============================================================================
-- ÍNDICES DE PERFORMANCE
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_usuarios_area_id ON public.usuarios(area_id);
CREATE INDEX IF NOT EXISTS idx_usuarios_role ON public.usuarios(role);
CREATE INDEX IF NOT EXISTS idx_config_form_tipo_ordem ON public.configuracao_formulario(tipo_formulario, ordem);
CREATE INDEX IF NOT EXISTS idx_acoes_kanban_status ON public.acoes_kanban(status);
CREATE INDEX IF NOT EXISTS idx_acoes_kanban_area ON public.acoes_kanban(area_responsavel_id);
CREATE INDEX IF NOT EXISTS idx_submissoes_autor ON public.submissoes(autor_id);
CREATE INDEX IF NOT EXISTS idx_submissoes_area ON public.submissoes(area_destino_id);
CREATE INDEX IF NOT EXISTS idx_submissoes_status ON public.submissoes(status);
CREATE INDEX IF NOT EXISTS idx_submissoes_acao ON public.submissoes(acao_id);
CREATE INDEX IF NOT EXISTS idx_etapas_fluxo_os_ordem ON public.etapas_fluxo_os(ordem);

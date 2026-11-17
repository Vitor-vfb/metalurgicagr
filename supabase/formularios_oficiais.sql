-- =============================================================================
-- METALÚRGICA GR - FORMULÁRIOS OFICIAIS EM ETAPAS (WIZARD)
-- Execute este script no SQL Editor do Supabase
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. ATUALIZAÇÃO DA ESTRUTURA DE public.configuracao_formulario
-- -----------------------------------------------------------------------------
ALTER TABLE public.configuracao_formulario
  ADD COLUMN IF NOT EXISTS etapa INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS placeholder TEXT NULL;

ALTER TABLE public.configuracao_formulario
  DROP CONSTRAINT IF EXISTS configuracao_formulario_tipo_campo_check;

ALTER TABLE public.configuracao_formulario
  ADD CONSTRAINT configuracao_formulario_tipo_campo_check
  CHECK (
    tipo_campo IN (
      'texto_curto',
      'texto_longo',
      'selecao_unica',
      'selecao_multipla',
      'area_dinamica',
      'identificacao_condicional',
      'selecao',
      'escala'
    )
  );

-- -----------------------------------------------------------------------------
-- 2. LIMPEZA DE CONFIGURAÇÕES ANTIGAS E SEED DOS FORMULÁRIOS OFICIAIS
-- -----------------------------------------------------------------------------
DELETE FROM public.configuracao_formulario;

-- =============================================================================
-- FORMULÁRIO 1: 'problema' (Programa de Propostas de Melhorias)
-- =============================================================================

-- Etapa 1 (Contexto)
INSERT INTO public.configuracao_formulario
  (tipo_formulario, etapa, ordem, label, tipo_campo, opcoes, obrigatorio, placeholder, ativo)
VALUES
  (
    'problema',
    1,
    1,
    'Qual é o assunto da sua proposta?',
    'selecao_unica',
    '["Processos e formas de trabalho", "Sistemas, programas, planilhas e controles", "Comunicação entre setores ou pessoas", "Equipamentos e infraestrutura", "Qualidade e segurança", "Produtos e serviços", "Outro"]'::jsonb,
    true,
    NULL,
    true
  ),
  (
    'problema',
    1,
    2,
    'Em qual área acontece ou está relacionado esse problema?',
    'texto_curto',
    NULL,
    true,
    'Ex: Linha de corte, expedição, faturamento, estoque...',
    true
  );

-- Etapa 2 (Diagnóstico e Impacto)
INSERT INTO public.configuracao_formulario
  (tipo_formulario, etapa, ordem, label, tipo_campo, opcoes, obrigatorio, placeholder, ativo)
VALUES
  (
    'problema',
    2,
    3,
    'Como funciona atualmente? O que poderia melhorar?',
    'texto_longo',
    NULL,
    true,
    'Explique o que acontece hoje no dia a dia e qual dificuldade isso gera...',
    true
  ),
  (
    'problema',
    2,
    4,
    'Qual é o principal impacto desse problema?',
    'selecao_multipla',
    '["Perda de tempo", "Custos ou desperdícios", "Retrabalho ou problemas de qualidade", "Dificuldade no atendimento ao cliente", "Problemas de comunicação", "Riscos à segurança", "Outro"]'::jsonb,
    true,
    NULL,
    true
  ),
  (
    'problema',
    2,
    5,
    'Você tem alguma sugestão de como melhorar?',
    'texto_longo',
    NULL,
    false,
    'Se já tiver uma ideia de solução, descreva aqui. Não precisa ser um projeto completo.',
    true
  );

-- Etapa 3 (Direcionamento e Identificação)
INSERT INTO public.configuracao_formulario
  (tipo_formulario, etapa, ordem, label, tipo_campo, opcoes, obrigatorio, placeholder, ativo)
VALUES
  (
    'problema',
    3,
    6,
    'Qual área deve ser responsável pela avaliação dessa proposta?',
    'area_dinamica',
    NULL,
    true,
    NULL,
    true
  ),
  (
    'problema',
    3,
    7,
    'Você gostaria de se identificar?',
    'identificacao_condicional',
    '["Sim, quero me identificar", "Não, prefiro enviar anonimamente"]'::jsonb,
    true,
    NULL,
    true
  );

-- =============================================================================
-- FORMULÁRIO 2: 'ideia' (Programa de Inovação)
-- =============================================================================

-- Etapa 1 (A Ideia)
INSERT INTO public.configuracao_formulario
  (tipo_formulario, etapa, ordem, label, tipo_campo, opcoes, obrigatorio, placeholder, ativo)
VALUES
  (
    'ideia',
    1,
    1,
    'Qual é o nome da sua ideia?',
    'texto_curto',
    NULL,
    true,
    'Ex: Painel digital de controle de sobras, aplicativo de agendamento...',
    true
  ),
  (
    'ideia',
    1,
    2,
    'Em qual assunto sua ideia está relacionada?',
    'selecao_unica',
    '["Processos e formas de trabalho", "Sistemas, programas, planilhas e controles", "Comunicação entre setores ou pessoas", "Produtos, serviços e novos negócios", "Equipamentos e infraestrutura", "Outro"]'::jsonb,
    true,
    NULL,
    true
  ),
  (
    'ideia',
    1,
    3,
    'Descreva sua ideia.',
    'texto_longo',
    NULL,
    true,
    'Explique sua proposta e como ela poderia funcionar na prática...',
    true
  );

-- Etapa 2 (Benefícios e Viabilidade)
INSERT INTO public.configuracao_formulario
  (tipo_formulario, etapa, ordem, label, tipo_campo, opcoes, obrigatorio, placeholder, ativo)
VALUES
  (
    'ideia',
    2,
    4,
    'Qual é o principal benefício que essa ideia poderia trazer?',
    'selecao_multipla',
    '["Aumento da produtividade e eficiência", "Redução de custos", "Melhoria da experiência dos clientes", "Geração de novas receitas ou oportunidades de negócio", "Desenvolvimento de novas competências", "Melhoria da qualidade dos produtos ou serviços", "Outro"]'::jsonb,
    true,
    NULL,
    true
  ),
  (
    'ideia',
    2,
    5,
    'Você conhece alguma ferramenta, tecnologia ou referência que poderia ajudar nessa ideia?',
    'texto_longo',
    NULL,
    false,
    'Ex: Algum software, máquina, exemplo de outra empresa ou link...',
    true
  ),
  (
    'ideia',
    2,
    6,
    'Como você imagina que essa ideia poderia ser colocada em prática?',
    'selecao_unica',
    '["Com recursos e tecnologias que já temos", "Com novas ferramentas ou tecnologias", "Com investimento ou recursos adicionais", "Com uma parceria ou colaboração externa", "Ainda não sei, mas acredito no potencial da ideia"]'::jsonb,
    true,
    NULL,
    true
  );

-- Etapa 3 (Direcionamento, Participação e Identificação)
INSERT INTO public.configuracao_formulario
  (tipo_formulario, etapa, ordem, label, tipo_campo, opcoes, obrigatorio, placeholder, ativo)
VALUES
  (
    'ideia',
    3,
    7,
    'Qual área deve ser responsável pela avaliação dessa proposta?',
    'area_dinamica',
    NULL,
    true,
    NULL,
    true
  ),
  (
    'ideia',
    3,
    8,
    'Você gostaria de participar do desenvolvimento dessa ideia?',
    'selecao_unica',
    '["Sim, gostaria de participar ativamente", "Sim, posso contribuir pontualmente", "Gostaria apenas de acompanhar o desenvolvimento", "Prefiro apenas compartilhar a ideia"]'::jsonb,
    true,
    NULL,
    true
  ),
  (
    'ideia',
    3,
    9,
    'Você gostaria de se identificar?',
    'identificacao_condicional',
    '["Sim, quero me identificar", "Não, prefiro enviar anonimamente"]'::jsonb,
    true,
    NULL,
    true
  );

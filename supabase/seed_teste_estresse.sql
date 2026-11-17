-- =============================================================================
-- METALÚRGICA GR - SEED DE TESTE DE ESTRESSE E VALIDAÇÃO VISUAL
-- Volume: 14 Ações no Kanban + 35 Submissões (Relatos e Ideias) nos últimos 60 dias
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. INSERIR 14 AÇÕES NO KANBAN (public.acoes_kanban)
-- -----------------------------------------------------------------------------
WITH
  areas_ativas AS (
    SELECT id, nome, ROW_NUMBER() OVER (ORDER BY nome) AS rn
    FROM public.areas
    WHERE ativa = true
  ),
  areas_fallback AS (
    SELECT id, nome, ROW_NUMBER() OVER (ORDER BY nome) AS rn
    FROM public.areas
  ),
  areas_ref AS (
    SELECT * FROM areas_ativas
    UNION ALL
    SELECT * FROM areas_fallback WHERE NOT EXISTS (SELECT 1 FROM areas_ativas)
  ),
  areas_cnt AS (SELECT GREATEST(COUNT(*), 1) AS total FROM areas_ref),
  users_ref AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at) AS rn
    FROM public.usuarios
  ),
  users_cnt AS (SELECT GREATEST(COUNT(*), 1) AS total FROM users_ref),
  refs AS (
    SELECT
      (SELECT id FROM areas_ref, areas_cnt WHERE rn = 1 + (0 % total) LIMIT 1) AS a1,
      (SELECT id FROM areas_ref, areas_cnt WHERE rn = 1 + (1 % total) LIMIT 1) AS a2,
      (SELECT id FROM areas_ref, areas_cnt WHERE rn = 1 + (2 % total) LIMIT 1) AS a3,
      (SELECT id FROM areas_ref, areas_cnt WHERE rn = 1 + (3 % total) LIMIT 1) AS a4,
      (SELECT id FROM areas_ref, areas_cnt WHERE rn = 1 + (4 % total) LIMIT 1) AS a5,
      (SELECT id FROM users_ref, users_cnt WHERE rn = 1 + (0 % total) LIMIT 1) AS u1,
      (SELECT id FROM users_ref, users_cnt WHERE rn = 1 + (1 % total) LIMIT 1) AS u2,
      (SELECT id FROM users_ref, users_cnt WHERE rn = 1 + (2 % total) LIMIT 1) AS u3,
      (SELECT id FROM users_ref, users_cnt WHERE rn = 1 + (3 % total) LIMIT 1) AS u4
  )
INSERT INTO public.acoes_kanban (
  id, titulo, descricao, tipo, status, area_responsavel_id, responsavel_id,
  gut_gravidade, gut_urgencia, gut_tendencia, plano_5w2h, prazo,
  justificativa_recusa, evidencia_conclusao, created_at, updated_at
)
SELECT * FROM (
  SELECT
    '11111111-1111-4111-8111-000000000001'::uuid,
    'Padronizar checklist de troca de ferramentas na Guilhotina 02',
    'Reduzir tempo de setup e evitar folga no batente traseiro.',
    'melhoria_processo', 'em_analise', refs.a1, NULL::uuid, NULL::int, NULL::int, NULL::int,
    '{"_seed_teste": true}'::jsonb, NULL::date, NULL::text, NULL::text,
    NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000002'::uuid,
    'Instalar proteção móvel intertravada na Prensa Excêntrica 03',
    'Adequação NR-12 para eliminar risco de prensamento na alimentação manual.',
    'melhoria_processo', 'em_analise', refs.a2, refs.u1, 5, 4, 4,
    '{"_seed_teste": true}'::jsonb, CURRENT_DATE + 15, NULL, NULL,
    NOW() - INTERVAL '10 days', NOW() - INTERVAL '9 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000003'::uuid,
    'Painel digital de apontamento de sobras de chapas no Corte Laser',
    'Aplicação web leve para registrar retalhos aproveitáveis por espessura.',
    'inovacao', 'em_analise', refs.a5, refs.u2, 3, 4, 3,
    '{"_seed_teste": true}'::jsonb, CURRENT_DATE + 25, NULL, NULL,
    NOW() - INTERVAL '14 days', NOW() - INTERVAL '12 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000004'::uuid,
    'Substituir mangueiras hidráulicas e vedações da Dobradeira CNC 01',
    'Eliminar vazamento contínuo de óleo no piso da célula de dobra.',
    'melhoria_processo', 'aprovado', refs.a2, refs.u1, 5, 5, 4,
    '{"_seed_teste": true, "o_que": "Trocar kit de mangueiras de alta pressão", "por_que": "Eliminar vazamento e risco de queda", "onde": "Célula de Dobra - CNC 01", "quem": "Equipe Manutenção Mecânica", "como": "Despressurizar circuito e substituir conexões", "quanto": "R$ 680,00"}'::jsonb,
    CURRENT_DATE - 3, NULL, NULL,
    NOW() - INTERVAL '22 days', NOW() - INTERVAL '18 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000005'::uuid,
    'Implantar etiquetas QR Code nos pallets de produto acabado',
    'Rastreabilidade rápida de lote e ordem de produção na expedição.',
    'inovacao', 'aprovado', refs.a4, refs.u3, 4, 4, 3,
    '{"_seed_teste": true, "o_que": "Gerar etiquetas térmicas com QR Code por OP", "por_que": "Evitar erro de carregamento na expedição", "onde": "Expedição e Embalagem", "quem": "Líder de Logística e TI", "como": "Configurar impressora térmica e layout padrão", "quanto": "R$ 250,00"}'::jsonb,
    CURRENT_DATE + 12, NULL, NULL,
    NOW() - INTERVAL '19 days', NOW() - INTERVAL '15 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000006'::uuid,
    'Revisar sistema de exaustão das cabines de solda MIG/MAG',
    'Melhorar captação de fumos metálicos nos postos 04 a 08.',
    'melhoria_processo', 'em_execucao', refs.a2, refs.u2, 5, 5, 5,
    '{"_seed_teste": true, "o_que": "Limpar dutos e substituir filtros saturados", "por_que": "Garantir qualidade do ar e saúde ocupacional", "onde": "Setor de Solda - Postos 04 a 08", "quem": "Manutenção Industrial + Terceiro", "como": "Parada programada no sábado para limpeza e troca", "quanto": "R$ 2.400,00"}'::jsonb,
    CURRENT_DATE - 6, NULL, NULL,
    NOW() - INTERVAL '32 days', NOW() - INTERVAL '10 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000007'::uuid,
    'Desenvolver gabarito modular de fixação rápida para conjuntos tubulares',
    'Reduzir variação dimensional e tempo de ponteamento na solda.',
    'inovacao', 'em_execucao', refs.a1, refs.u3, 3, 5, 3,
    '{"_seed_teste": true, "o_que": "Projetar e usinar gabarito com grampos toggle", "por_que": "Reduzir setup de 20 min para 4 min", "onde": "Célula de Solda Leve", "quem": "Ferramentaria e Líder de Solda", "como": "Corte laser da base e montagem de pinos temperados", "quanto": "R$ 420,00"}'::jsonb,
    CURRENT_DATE + 8, NULL, NULL,
    NOW() - INTERVAL '27 days', NOW() - INTERVAL '8 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000008'::uuid,
    'Reorganizar endereçamento de barras e perfis no Almoxarifado',
    'Demarcar prateleiras por bitola e liga de aço.',
    'melhoria_processo', 'em_execucao', refs.a4, refs.u4, 3, 3, 2,
    '{"_seed_teste": true, "o_que": "Identificar corredores A a D com placas de aço", "por_que": "Agilizar separação de matéria-prima para corte", "onde": "Almoxarifado de Matéria-Prima", "quem": "Operadores de Empilhadeira", "como": "Pintura de piso e fixação de placas", "quanto": "R$ 150,00"}'::jsonb,
    CURRENT_DATE + 18, NULL, NULL,
    NOW() - INTERVAL '21 days', NOW() - INTERVAL '7 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000009'::uuid,
    'Calibração e trava de torque nas parafusadeiras pneumáticas da Montagem',
    'Eliminar espanamento de rosca em subconjuntos de fixação.',
    'melhoria_processo', 'em_verificacao', refs.a3, refs.u1, 4, 4, 4,
    '{"_seed_teste": true, "o_que": "Regulagem de pressão e aferição com torquímetro", "por_que": "Zerar retrabalho por torque incorreto", "onde": "Linha de Montagem Final", "quem": "Qualidade e Manutenção", "como": "Aferição semanal com registro em planilha", "quanto": "R$ 0,00 (interno)"}'::jsonb,
    CURRENT_DATE + 5, NULL, NULL,
    NOW() - INTERVAL '35 days', NOW() - INTERVAL '5 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000010'::uuid,
    'Quadro visual de gestão à vista para turnos na Pintura Eletrostática',
    'Exibir metas de peças/hora e motivos de parada em tempo real.',
    'melhoria_processo', 'em_verificacao', refs.a1, refs.u2, 2, 3, 2,
    '{"_seed_teste": true, "o_que": "Instalar quadro magnético no corredor da Pintura", "por_que": "Alinhar passagem de turno entre equipes", "onde": "Setor de Pintura", "quem": "Líderes de Produção", "como": "Atualização a cada 2 horas pelos operadores", "quanto": "R$ 190,00"}'::jsonb,
    CURRENT_DATE + 10, NULL, NULL,
    NOW() - INTERVAL '29 days', NOW() - INTERVAL '3 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000011'::uuid,
    'Automatizar alerta de nível mínimo de gás argônio nos cilindros centrais',
    'Sensor de pressão conectado a sinalizador luminoso e aviso ao almoxarifado.',
    'inovacao', 'concluido', refs.a2, refs.u1, 5, 4, 4,
    '{"_seed_teste": true, "o_que": "Instalar pressostato com alarme visual no manifold", "por_que": "Evitar parada de solda por falta de gás", "onde": "Central de Gases", "quem": "Manutenção Elétrica", "como": "Ligação de pressostato 24V em sinaleiro LED", "quanto": "R$ 310,00"}'::jsonb,
    CURRENT_DATE - 10, NULL,
    'Pressostato instalado e testado. Zero paradas por falta de argônio nos últimos 30 dias, economizando ~4 horas/mês de linha parada.',
    NOW() - INTERVAL '52 days', NOW() - INTERVAL '11 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000012'::uuid,
    'Implantar carrinho ergonômico com altura regulável no abastecimento da Serra',
    'Reduzir esforço lombar na movimentação de tarugos de aço.',
    'melhoria_processo', 'concluido', refs.a1, refs.u3, 4, 3, 3,
    '{"_seed_teste": true, "o_que": "Fabricar 2 carrinhos pantográficos para tarugos", "por_que": "Eliminar levantamento manual de carga pesada", "onde": "Setor de Corte / Serra Fita", "quem": "Caldeiraria Interna", "como": "Estrutura em perfil U com rodízios de poliuretano", "quanto": "R$ 540,00"}'::jsonb,
    CURRENT_DATE - 15, NULL,
    'Dois carrinhos entregues e em uso nos turnos A e B. Redução de 40% no tempo de alimentação da serra e zero queixas ergonômicas.',
    NOW() - INTERVAL '55 days', NOW() - INTERVAL '16 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000013'::uuid,
    'Padronizar embalagem retornável com divisórias de EVA para peças usinadas',
    'Evitar batida de peça contra peça no transporte interno.',
    'inovacao', 'concluido', refs.a3, refs.u4, 3, 3, 2,
    '{"_seed_teste": true, "o_que": "Criar caixas KLT com berço em EVA sob medida", "por_que": "Eliminar riscos e amassados pós-usinagem", "onde": "Usinagem CNC -> Montagem", "quem": "Qualidade e Logística", "como": "Corte de berços em EVA de alta densidade", "quanto": "R$ 380,00"}'::jsonb,
    CURRENT_DATE - 20, NULL,
    'Refugo por risco superficial caiu de 3,2% para 0,2% no último mês de medição.',
    NOW() - INTERVAL '58 days', NOW() - INTERVAL '21 days'
  FROM refs
  UNION ALL
  SELECT
    '11111111-1111-4111-8111-000000000014'::uuid,
    'Substituir todas as empilhadeiras a gás por elétricas imediatamente',
    'Troca integral da frota sem adequação prévia da subestação elétrica.',
    'inovacao', 'recusado', refs.a4, refs.u2, 2, 2, 2,
    '{"_seed_teste": true}'::jsonb,
    NULL,
    'Inviável no ciclo atual devido à necessidade de ampliação da cabine primária de energia e alto CAPEX sem retorno no curto prazo.',
    NULL,
    NOW() - INTERVAL '45 days', NOW() - INTERVAL '30 days'
  FROM refs
) AS dados
ON CONFLICT (id) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 2. INSERIR 35 SUBMISSÕES (public.submissoes)
-- Distribuição: 12 sem_acao | 12 em_andamento | 7 solucionado | 4 recusado
-- -----------------------------------------------------------------------------
WITH
  areas_ativas AS (
    SELECT id, nome, ROW_NUMBER() OVER (ORDER BY nome) AS rn
    FROM public.areas
    WHERE ativa = true
  ),
  areas_fallback AS (
    SELECT id, nome, ROW_NUMBER() OVER (ORDER BY nome) AS rn
    FROM public.areas
  ),
  areas_ref AS (
    SELECT * FROM areas_ativas
    UNION ALL
    SELECT * FROM areas_fallback WHERE NOT EXISTS (SELECT 1 FROM areas_ativas)
  ),
  areas_cnt AS (SELECT GREATEST(COUNT(*), 1) AS total FROM areas_ref),
  users_ref AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY created_at) AS rn
    FROM public.usuarios
  ),
  users_cnt AS (SELECT GREATEST(COUNT(*), 1) AS total FROM users_ref),
  refs AS (
    SELECT
      (SELECT id FROM areas_ref, areas_cnt WHERE rn = 1 + (0 % total) LIMIT 1) AS a1,
      (SELECT nome FROM areas_ref, areas_cnt WHERE rn = 1 + (0 % total) LIMIT 1) AS n1,
      (SELECT id FROM areas_ref, areas_cnt WHERE rn = 1 + (1 % total) LIMIT 1) AS a2,
      (SELECT nome FROM areas_ref, areas_cnt WHERE rn = 1 + (1 % total) LIMIT 1) AS n2,
      (SELECT id FROM areas_ref, areas_cnt WHERE rn = 1 + (2 % total) LIMIT 1) AS a3,
      (SELECT nome FROM areas_ref, areas_cnt WHERE rn = 1 + (2 % total) LIMIT 1) AS n3,
      (SELECT id FROM areas_ref, areas_cnt WHERE rn = 1 + (3 % total) LIMIT 1) AS a4,
      (SELECT nome FROM areas_ref, areas_cnt WHERE rn = 1 + (3 % total) LIMIT 1) AS n4,
      (SELECT id FROM areas_ref, areas_cnt WHERE rn = 1 + (4 % total) LIMIT 1) AS a5,
      (SELECT nome FROM areas_ref, areas_cnt WHERE rn = 1 + (4 % total) LIMIT 1) AS n5,
      (SELECT id FROM users_ref, users_cnt WHERE rn = 1 + (0 % total) LIMIT 1) AS u1,
      (SELECT id FROM users_ref, users_cnt WHERE rn = 1 + (1 % total) LIMIT 1) AS u2,
      (SELECT id FROM users_ref, users_cnt WHERE rn = 1 + (2 % total) LIMIT 1) AS u3,
      (SELECT id FROM users_ref, users_cnt WHERE rn = 1 + (3 % total) LIMIT 1) AS u4
  )
INSERT INTO public.submissoes (
  tipo, anonimo, nome_identificado, autor_id, area_destino_id,
  respostas_dinamicas, status, acao_id, justificativa_recusa, created_at, updated_at
)
-- 12 SEM AÇÃO
SELECT 'problema', true, NULL, NULL, refs.a1,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Equipamentos e infraestrutura', 'Em qual área acontece ou está relacionado esse problema?', 'Guilhotina Hidráulica 01 - Mesa de apoio', 'Como funciona atualmente? O que poderia melhorar?', 'Os roletes da mesa de entrada estão travando com cavacos, exigindo força excessiva para posicionar chapas de 6mm.', 'Qual é o principal impacto desse problema?', 'Perda de tempo, Riscos à segurança', 'Você tem alguma sugestão de como melhorar?', 'Trocar os rolamentos dos roletes e instalar raspador de borracha.', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n1, 'Produção'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'sem_acao', NULL::uuid, NULL::text, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day' FROM refs
UNION ALL
SELECT 'problema', false, 'Carlos Eduardo Mendes', refs.u1, refs.a2,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Equipamentos e infraestrutura', 'Em qual área acontece ou está relacionado esse problema?', 'Torno CNC Romi 02 - Bomba de refrigerante', 'Como funciona atualmente? O que poderia melhorar?', 'O nível do fluido de corte baixa rápido e não há visor externo visível pelo operador, causando aquecimento da ferramenta.', 'Qual é o principal impacto desse problema?', 'Custos ou desperdícios, Retrabalho ou problemas de qualidade', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n2, 'Manutenção'), 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Usinagem / Ramal 214'),
  'sem_acao', NULL, NULL, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days' FROM refs
UNION ALL
SELECT 'ideia', false, 'Fernanda Oliveira Costa', refs.u2, refs.a5,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Catálogo digital de peças padrão com desenho 3D rápido no tablet', 'Em qual assunto sua ideia está relacionada?', 'Sistemas, programas, planilhas e controles', 'Descreva sua ideia.', 'Disponibilizar os desenhos em PDF/3D direto nos tablets das células de solda para evitar impressões em papel.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Aumento da produtividade e eficiência, Redução de custos', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com recursos e tecnologias que já temos', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n5, 'Engenharia'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Sim, gostaria de participar ativamente', 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Engenharia / Ramal 201'),
  'sem_acao', NULL, NULL, NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a3,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Qualidade e segurança', 'Em qual área acontece ou está relacionado esse problema?', 'Inspeção de Recebimento de Bobinas', 'Como funciona atualmente? O que poderia melhorar?', 'As bobinas chegam sem indicação clara da corrida na lateral interna quando o rótulo externo rasga na descarga.', 'Qual é o principal impacto desse problema?', 'Retrabalho ou problemas de qualidade, Perda de tempo', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n3, 'Qualidade'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'sem_acao', NULL, NULL, NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a4,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Comunicação entre setores ou pessoas', 'Em qual área acontece ou está relacionado esse problema?', 'Doca de Expedição 02', 'Como funciona atualmente? O que poderia melhorar?', 'O PCP altera a prioridade de embarque no final da tarde, mas a equipe da doca só fica sabendo quando o caminhão encosta.', 'Qual é o principal impacto desse problema?', 'Problemas de comunicação, Dificuldade no atendimento ao cliente', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n4, 'Logística'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'sem_acao', NULL, NULL, NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days' FROM refs
UNION ALL
SELECT 'ideia', false, 'Marcos Vinícius Rocha', refs.u3, refs.a1,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Mesa giratória dupla para ponteamento contínuo na Solda 03', 'Em qual assunto sua ideia está relacionada?', 'Processos e formas de trabalho', 'Descreva sua ideia.', 'Enquanto o soldador executa um lado da mesa indexada, o auxiliar já prepara o próximo conjunto do outro lado.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Aumento da produtividade e eficiência', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com investimento ou recursos adicionais', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n1, 'Produção'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Sim, posso contribuir pontualmente', 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Solda / (11) 98412-3301'),
  'sem_acao', NULL, NULL, NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days' FROM refs
UNION ALL
SELECT 'problema', false, 'Patrícia Almeida Souza', refs.u4, refs.a2,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Qualidade e segurança', 'Em qual área acontece ou está relacionado esse problema?', 'Corredor principal entre Caldeiraria e Pintura', 'Como funciona atualmente? O que poderia melhorar?', 'A iluminação acima da ponte rolante está fraca em dias nublados, dificultando visualizar o gancho e a faixa de pedestres.', 'Qual é o principal impacto desse problema?', 'Riscos à segurança', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n2, 'Manutenção'), 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Pintura / Ramal 209'),
  'sem_acao', NULL, NULL, NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days' FROM refs
UNION ALL
SELECT 'ideia', true, NULL, NULL, NULL,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Reaproveitamento de água da chuva para lavagem de pisos e pátio', 'Em qual assunto sua ideia está relacionada?', 'Equipamentos e infraestrutura', 'Descreva sua ideia.', 'Captar água do telhado do galpão B em reservatório de 10.000L para limpeza das áreas externas e banheiros.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Redução de custos', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com investimento ou recursos adicionais', 'Qual área deve ser responsável pela avaliação dessa proposta?', 'Não sei / Preciso de orientação', 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Prefiro apenas compartilhar a ideia', 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'sem_acao', NULL, NULL, NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a1,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Processos e formas de trabalho', 'Em qual área acontece ou está relacionado esse problema?', 'Corte Plasma CNC', 'Como funciona atualmente? O que poderia melhorar?', 'As chapas sobrantes retornam para a pilha sem marcação de espessura e material, fazendo o operador medir tudo com paquímetro.', 'Qual é o principal impacto desse problema?', 'Perda de tempo, Custos ou desperdícios', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n1, 'Produção'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'sem_acao', NULL, NULL, NOW() - INTERVAL '9 days', NOW() - INTERVAL '9 days' FROM refs
UNION ALL
SELECT 'ideia', false, 'Rafael Henrique Lima', refs.u1, refs.a3,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Kit padrão de calibradores passa/não-passa no posto de dobra', 'Em qual assunto sua ideia está relacionada?', 'Produtos, serviços e novos negócios', 'Descreva sua ideia.', 'Criar gabaritos simples de conferência rápida ao lado de cada dobradeira para validar ângulos críticos na primeira peça.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Melhoria da qualidade dos produtos ou serviços, Aumento da produtividade e eficiência', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com recursos e tecnologias que já temos', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n3, 'Qualidade'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Sim, gostaria de participar ativamente', 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Dobra / Ramal 221'),
  'sem_acao', NULL, NULL, NOW() - INTERVAL '11 days', NOW() - INTERVAL '11 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a4,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Sistemas, programas, planilhas e controles', 'Em qual área acontece ou está relacionado esse problema?', 'Almoxarifado de EPIs e Consumíveis', 'Como funciona atualmente? O que poderia melhorar?', 'Falta aviso antecipado quando discos de desbaste 7 polegadas chegam ao estoque mínimo.', 'Qual é o principal impacto desse problema?', 'Perda de tempo, Custos ou desperdícios', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n4, 'Logística'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'sem_acao', NULL, NULL, NOW() - INTERVAL '12 days', NOW() - INTERVAL '12 days' FROM refs
UNION ALL
SELECT 'problema', false, 'Juliana Santos Prado', refs.u2, refs.a5,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Produtos e serviços', 'Em qual área acontece ou está relacionado esse problema?', 'Desenvolvimento de Projetos / PCP', 'Como funciona atualmente? O que poderia melhorar?', 'Algumas listas de materiais saem com código de parafuso antigo que já foi substituído no estoque.', 'Qual é o principal impacto desse problema?', 'Retrabalho ou problemas de qualidade, Problemas de comunicação', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n5, 'Engenharia'), 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'PCP / Ramal 203'),
  'sem_acao', NULL, NULL, NOW() - INTERVAL '13 days', NOW() - INTERVAL '13 days' FROM refs

-- 12 EM ANDAMENTO (vinculados às ações 01..10)
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a1,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Processos e formas de trabalho', 'Em qual área acontece ou está relacionado esse problema?', 'Guilhotina 02', 'Como funciona atualmente? O que poderia melhorar?', 'Falta sequência padrão na regulagem da folga entre facas após troca de espessura.', 'Qual é o principal impacto desse problema?', 'Retrabalho ou problemas de qualidade, Perda de tempo', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n1, 'Produção'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'em_andamento', '11111111-1111-4111-8111-000000000001'::uuid, NULL, NOW() - INTERVAL '6 days', NOW() - INTERVAL '4 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a2,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Qualidade e segurança', 'Em qual área acontece ou está relacionado esse problema?', 'Prensa Excêntrica 03', 'Como funciona atualmente? O que poderia melhorar?', 'A cortina física atual atrapalha a visão do operador e frequentemente é removida durante o ajuste.', 'Qual é o principal impacto desse problema?', 'Riscos à segurança', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n2, 'Manutenção'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'em_andamento', '11111111-1111-4111-8111-000000000002'::uuid, NULL, NOW() - INTERVAL '12 days', NOW() - INTERVAL '10 days' FROM refs
UNION ALL
SELECT 'ideia', false, 'Lucas Ferreira Duarte', refs.u3, refs.a5,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Controle digital de retalhos no Corte Laser', 'Em qual assunto sua ideia está relacionada?', 'Sistemas, programas, planilhas e controles', 'Descreva sua ideia.', 'Registrar cada sobra útil em um painel simples para o programador aproveitar antes de abrir chapa nova.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Redução de custos, Aumento da produtividade e eficiência', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com recursos e tecnologias que já temos', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n5, 'Engenharia'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Sim, gostaria de participar ativamente', 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Corte Laser / Ramal 205'),
  'em_andamento', '11111111-1111-4111-8111-000000000003'::uuid, NULL, NOW() - INTERVAL '16 days', NOW() - INTERVAL '14 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a2,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Equipamentos e infraestrutura', 'Em qual área acontece ou está relacionado esse problema?', 'Dobradeira CNC 01', 'Como funciona atualmente? O que poderia melhorar?', 'Gotejamento constante de óleo hidráulico atrás do cilindro esquerdo formando poça perto do pedal.', 'Qual é o principal impacto desse problema?', 'Riscos à segurança, Custos ou desperdícios', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n2, 'Manutenção'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'em_andamento', '11111111-1111-4111-8111-000000000004'::uuid, NULL, NOW() - INTERVAL '25 days', NOW() - INTERVAL '22 days' FROM refs
UNION ALL
SELECT 'problema', false, 'André Luiz Barbosa', refs.u1, refs.a2,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Qualidade e segurança', 'Em qual área acontece ou está relacionado esse problema?', 'Dobradeira CNC 01 - Turno B', 'Como funciona atualmente? O que poderia melhorar?', 'Precisamos colocar papelão todo dia para conter o óleo que vaza da mangueira da CNC 01.', 'Qual é o principal impacto desse problema?', 'Riscos à segurança, Perda de tempo', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n2, 'Manutenção'), 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Dobra / Turno B'),
  'em_andamento', '11111111-1111-4111-8111-000000000004'::uuid, NULL, NOW() - INTERVAL '23 days', NOW() - INTERVAL '22 days' FROM refs
UNION ALL
SELECT 'ideia', false, 'Mariana Ribeiro Teles', refs.u4, refs.a4,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Etiquetagem com QR Code por pallet na Expedição', 'Em qual assunto sua ideia está relacionada?', 'Sistemas, programas, planilhas e controles', 'Descreva sua ideia.', 'Etiqueta padrão com QR Code contendo cliente, OP e quantidade de volumes para conferência rápida.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Melhoria da experiência dos clientes, Aumento da produtividade e eficiência', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com novas ferramentas ou tecnologias', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n4, 'Logística'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Sim, posso contribuir pontualmente', 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Expedição / Ramal 230'),
  'em_andamento', '11111111-1111-4111-8111-000000000005'::uuid, NULL, NOW() - INTERVAL '21 days', NOW() - INTERVAL '19 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a2,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Equipamentos e infraestrutura', 'Em qual área acontece ou está relacionado esse problema?', 'Cabines de Solda 04 e 05', 'Como funciona atualmente? O que poderia melhorar?', 'A fumaça de solda não está sendo sugada corretamente e fica acumulada na altura do rosto.', 'Qual é o principal impacto desse problema?', 'Riscos à segurança', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n2, 'Manutenção'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'em_andamento', '11111111-1111-4111-8111-000000000006'::uuid, NULL, NOW() - INTERVAL '34 days', NOW() - INTERVAL '32 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a2,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Qualidade e segurança', 'Em qual área acontece ou está relacionado esse problema?', 'Setor de Solda - Postos 06 a 08', 'Como funciona atualmente? O que poderia melhorar?', 'Exaustor faz muito barulho e perdeu vazão, precisa de limpeza nos dutos e troca de filtro.', 'Qual é o principal impacto desse problema?', 'Riscos à segurança, Perda de tempo', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n2, 'Manutenção'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'em_andamento', '11111111-1111-4111-8111-000000000006'::uuid, NULL, NOW() - INTERVAL '33 days', NOW() - INTERVAL '32 days' FROM refs
UNION ALL
SELECT 'ideia', false, 'Tiago Martins Nogueira', refs.u3, refs.a1,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Gabarito modular com grampos rápidos para estruturas tubulares', 'Em qual assunto sua ideia está relacionada?', 'Processos e formas de trabalho', 'Descreva sua ideia.', 'Usar base perfurada padronizada com grampos de aperto rápido no lugar de sargentos manuais.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Aumento da produtividade e eficiência, Melhoria da qualidade dos produtos ou serviços', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com recursos e tecnologias que já temos', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n1, 'Produção'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Sim, gostaria de participar ativamente', 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Solda Leve / Ramal 218'),
  'em_andamento', '11111111-1111-4111-8111-000000000007'::uuid, NULL, NOW() - INTERVAL '29 days', NOW() - INTERVAL '27 days' FROM refs
UNION ALL
SELECT 'problema', false, 'Bruno César Moraes', refs.u4, refs.a4,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Processos e formas de trabalho', 'Em qual área acontece ou está relacionado esse problema?', 'Almoxarifado de Barras', 'Como funciona atualmente? O que poderia melhorar?', 'Faltam placas de identificação nos racks de barras redondas, causando demora na procura.', 'Qual é o principal impacto desse problema?', 'Perda de tempo', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n4, 'Logística'), 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Almoxarifado'),
  'em_andamento', '11111111-1111-4111-8111-000000000008'::uuid, NULL, NOW() - INTERVAL '24 days', NOW() - INTERVAL '21 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a3,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Qualidade e segurança', 'Em qual área acontece ou está relacionado esse problema?', 'Linha de Montagem Final', 'Como funciona atualmente? O que poderia melhorar?', 'Duas parafusadeiras pneumáticas estão sem regulagem de torque, espanando porcas rebite.', 'Qual é o principal impacto desse problema?', 'Retrabalho ou problemas de qualidade, Custos ou desperdícios', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n3, 'Qualidade'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'em_andamento', '11111111-1111-4111-8111-000000000009'::uuid, NULL, NOW() - INTERVAL '37 days', NOW() - INTERVAL '35 days' FROM refs
UNION ALL
SELECT 'problema', false, 'Renata Souza Vieira', refs.u2, refs.a1,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Comunicação entre setores ou pessoas', 'Em qual área acontece ou está relacionado esse problema?', 'Pintura Eletrostática', 'Como funciona atualmente? O que poderia melhorar?', 'Na troca de turno o pessoal não sabe quantas gancheiras faltam para fechar o lote urgente.', 'Qual é o principal impacto desse problema?', 'Problemas de comunicação, Perda de tempo', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n1, 'Produção'), 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Pintura / Turno A'),
  'em_andamento', '11111111-1111-4111-8111-000000000010'::uuid, NULL, NOW() - INTERVAL '31 days', NOW() - INTERVAL '29 days' FROM refs

-- 7 SOLUCIONADOS (vinculados às ações 11..13)
UNION ALL
SELECT 'ideia', false, 'Carlos Eduardo Mendes', refs.u1, refs.a2,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Sensor de alerta de nível baixo na central de argônio', 'Em qual assunto sua ideia está relacionada?', 'Equipamentos e infraestrutura', 'Descreva sua ideia.', 'Instalar um pressostato com luz de alerta no corredor da solda para avisar antes do cilindro zerar.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Aumento da produtividade e eficiência, Melhoria da qualidade dos produtos ou serviços', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com novas ferramentas ou tecnologias', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n2, 'Manutenção'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Sim, gostaria de participar ativamente', 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Usinagem / Ramal 214'),
  'solucionado', '11111111-1111-4111-8111-000000000011'::uuid, NULL, NOW() - INTERVAL '54 days', NOW() - INTERVAL '11 days' FROM refs
UNION ALL
SELECT 'problema', false, 'Tiago Martins Nogueira', refs.u3, refs.a2,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Equipamentos e infraestrutura', 'Em qual área acontece ou está relacionado esse problema?', 'Central de Gases / Solda', 'Como funciona atualmente? O que poderia melhorar?', 'O gás acaba no meio do cordão de solda causando porosidade na peça.', 'Qual é o principal impacto desse problema?', 'Retrabalho ou problemas de qualidade, Perda de tempo', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n2, 'Manutenção'), 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Solda Leve / Ramal 218'),
  'solucionado', '11111111-1111-4111-8111-000000000011'::uuid, NULL, NOW() - INTERVAL '53 days', NOW() - INTERVAL '11 days' FROM refs
UNION ALL
SELECT 'problema', false, 'Fernanda Oliveira Costa', refs.u2, refs.a1,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Qualidade e segurança', 'Em qual área acontece ou está relacionado esse problema?', 'Setor de Corte / Serra Fita', 'Como funciona atualmente? O que poderia melhorar?', 'Operadores pegam tarugos de 25kg do pallet baixo para colocar na altura da morsa.', 'Qual é o principal impacto desse problema?', 'Riscos à segurança, Perda de tempo', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n1, 'Produção'), 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Engenharia / Ramal 201'),
  'solucionado', '11111111-1111-4111-8111-000000000012'::uuid, NULL, NOW() - INTERVAL '56 days', NOW() - INTERVAL '16 days' FROM refs
UNION ALL
SELECT 'ideia', false, 'Carlos Eduardo Mendes', refs.u1, refs.a1,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Carrinho pantográfico regulável para abastecimento da serra', 'Em qual assunto sua ideia está relacionada?', 'Equipamentos e infraestrutura', 'Descreva sua ideia.', 'Fabricar carrinho interno com elevação simples na altura exata do rolete da serra fita.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Aumento da produtividade e eficiência', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com recursos e tecnologias que já temos', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n1, 'Produção'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Sim, posso contribuir pontualmente', 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Usinagem / Ramal 214'),
  'solucionado', '11111111-1111-4111-8111-000000000012'::uuid, NULL, NOW() - INTERVAL '55 days', NOW() - INTERVAL '16 days' FROM refs
UNION ALL
SELECT 'ideia', false, 'Patrícia Almeida Souza', refs.u4, refs.a3,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Berço em EVA para transporte de eixos usinados', 'Em qual assunto sua ideia está relacionada?', 'Qualidade e segurança', 'Descreva sua ideia.', 'Colocar divisórias de EVA nas caixas plásticas entre Usinagem e Montagem para evitar batidas.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Melhoria da qualidade dos produtos ou serviços, Redução de custos', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com recursos e tecnologias que já temos', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n3, 'Qualidade'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Sim, gostaria de participar ativamente', 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Pintura / Ramal 209'),
  'solucionado', '11111111-1111-4111-8111-000000000013'::uuid, NULL, NOW() - INTERVAL '59 days', NOW() - INTERVAL '21 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a3,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Qualidade e segurança', 'Em qual área acontece ou está relacionado esse problema?', 'Usinagem CNC -> Montagem', 'Como funciona atualmente? O que poderia melhorar?', 'Eixos retificados chegam batidos na montagem porque vão soltos dentro da caixa metálica.', 'Qual é o principal impacto desse problema?', 'Retrabalho ou problemas de qualidade, Custos ou desperdícios', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n3, 'Qualidade'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'solucionado', '11111111-1111-4111-8111-000000000013'::uuid, NULL, NOW() - INTERVAL '58 days', NOW() - INTERVAL '21 days' FROM refs
UNION ALL
SELECT 'ideia', false, 'Rafael Henrique Lima', refs.u1, refs.a3,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Padronização de caixas KLT com berço protetor', 'Em qual assunto sua ideia está relacionada?', 'Processos e formas de trabalho', 'Descreva sua ideia.', 'Usar caixas KLT identificadas por código de peça para o fluxo interno.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Melhoria da qualidade dos produtos ou serviços', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com recursos e tecnologias que já temos', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n3, 'Qualidade'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Gostaria apenas de acompanhar o desenvolvimento', 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Dobra / Ramal 221'),
  'solucionado', '11111111-1111-4111-8111-000000000013'::uuid, NULL, NOW() - INTERVAL '57 days', NOW() - INTERVAL '21 days' FROM refs

-- 4 RECUSADOS
UNION ALL
SELECT 'ideia', false, 'Bruno César Moraes', refs.u4, refs.a4,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Troca imediata de todas as empilhadeiras a gás por elétricas', 'Em qual assunto sua ideia está relacionada?', 'Equipamentos e infraestrutura', 'Descreva sua ideia.', 'Substituir todas as empilhadeiras da fábrica neste semestre.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Redução de custos', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com investimento ou recursos adicionais', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n4, 'Logística'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Prefiro apenas compartilhar a ideia', 'Você gostaria de se identificar?', 'Sim, quero me identificar', 'Contato', 'Almoxarifado'),
  'recusado', '11111111-1111-4111-8111-000000000014'::uuid, 'Inviável no ciclo atual devido ao alto CAPEX e necessidade de ampliação elétrica.', NOW() - INTERVAL '46 days', NOW() - INTERVAL '30 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a1,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Outro', 'Em qual área acontece ou está relacionado esse problema?', 'Estacionamento externo', 'Como funciona atualmente? O que poderia melhorar?', 'Solicito cobertura metálica para todas as vagas de visitantes.', 'Qual é o principal impacto desse problema?', 'Outro', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n1, 'Produção'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'recusado', NULL, 'Fora do escopo operacional do programa de melhorias industriais.', NOW() - INTERVAL '40 days', NOW() - INTERVAL '35 days' FROM refs
UNION ALL
SELECT 'ideia', true, NULL, NULL, refs.a5,
  jsonb_build_object('_seed_teste', true, 'Qual é o nome da sua ideia?', 'Impressora 3D industrial de titânio para protótipos', 'Em qual assunto sua ideia está relacionada?', 'Produtos, serviços e novos negócios', 'Descreva sua ideia.', 'Adquirir impressora 3D metálica para peças pequenas.', 'Qual é o principal benefício que essa ideia poderia trazer?', 'Geração de novas receitas ou oportunidades de negócio', 'Como você imagina que essa ideia poderia ser colocada em prática?', 'Com investimento ou recursos adicionais', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n5, 'Engenharia'), 'Você gostaria de participar do desenvolvimento dessa ideia?', 'Prefiro apenas compartilhar a ideia', 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'recusado', NULL, 'Demanda atual de protótipos não justifica o investimento em manufatura aditiva metálica.', NOW() - INTERVAL '38 days', NOW() - INTERVAL '33 days' FROM refs
UNION ALL
SELECT 'problema', true, NULL, NULL, refs.a2,
  jsonb_build_object('_seed_teste', true, 'Qual é o assunto da sua proposta?', 'Sistemas, programas, planilhas e controles', 'Em qual área acontece ou está relacionado esse problema?', 'Relógio ponto antigo do galpão 1', 'Como funciona atualmente? O que poderia melhorar?', 'Equipamento já foi desativado na semana passada, relato duplicado.', 'Qual é o principal impacto desse problema?', 'Perda de tempo', 'Qual área deve ser responsável pela avaliação dessa proposta?', COALESCE(refs.n2, 'Manutenção'), 'Você gostaria de se identificar?', 'Não, prefiro enviar anonimamente'),
  'recusado', NULL, 'Equipamento já substituído pelo novo coletor biométrico; relato encerrado.', NOW() - INTERVAL '28 days', NOW() - INTERVAL '25 days' FROM refs;

-- =============================================================================
-- SCRIPT DE LIMPEZA SEGURA DOS DADOS DE TESTE (DESCOMENTE PARA EXECUTAR)
-- Remove exclusivamente os registros marcados com "_seed_teste": true
-- =============================================================================
-- DELETE FROM public.submissoes
-- WHERE (respostas_dinamicas->>'_seed_teste')::boolean = true;
--
-- DELETE FROM public.acoes_kanban
-- WHERE (plano_5w2h->>'_seed_teste')::boolean = true;
--
-- UPDATE public.usuarios SET pontos_inovacao = 0;

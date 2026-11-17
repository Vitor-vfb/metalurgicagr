# Manual de Governança e Operação — Programa de Ideias, Melhorias e Inovação (Inova GR)

**Metalúrgica GR**  
*Como a empresa recebe os apontamentos e ideias dos colaboradores, decide o que fazer, acompanha a execução, confere se o resultado funcionou na prática e reconhece quem participa.*  
*Documento de referência para a Diretoria, o Dono do Processo, os Gestores de Área e os Colaboradores.*

---

## Sumário Executivo

- **Parte 1 — O Processo de Melhoria e Inovação:** Por que o programa existe, por que foi estruturado desta forma, diferença entre melhoria e inovação, o que fazer quando surgir uma ideia e quem é responsável por cada etapa.
- **Parte 2 — Como Funciona o Sistema Inova GR:** Telas do sistema, do relato à ação, colunas e travas do Kanban, como priorizar (Matriz GUT e Matriz Impacto × Esforço), plano 5W2H, semáforo de prazos e verificação de eficácia.
- **Parte 3 — Níveis de Usuário, Áreas e Administração:** O que cada perfil vê e faz, como cadastrar ou alterar áreas (setores) e como adicionar usuários ou mudar níveis de permissão.
- **Parte 4 — Regras de Pontuação e Modelo de Premiação:** Como funcionam os pontos automáticos, o ranking, o histórico de ações concluídas e os critérios de reconhecimento trimestral e anual.
- **Parte 5 — Dados no Painel e Rotina de Gestão:** O que cada indicador do Painel mostra, como usar as informações para tomar decisões, rito da reunião do comitê e modelo de comunicado.

---

## Parte 1 — O Processo de Melhoria Contínua e Inovação

### 1.1 Por que o programa existe

Quem executa o trabalho no dia a dia enxerga primeiro onde estão os gargalos, os retrabalhos, as falhas de comunicação, os desperdícios de material e as oportunidades de fazer melhor. Sem um processo estruturado, essas percepções acabam comentadas apenas em conversas informais e se perdem sem dono, sem prazo e sem retorno para quem avisou.

Com o **Inova GR**, a empresa passa a ter um **ciclo fixo e transparente** para:
1. Ouvir todas as áreas de forma simples (pelo celular via QR Code nos murais ou pelo computador);
2. Analisar e decidir cada apontamento com critério claro;
3. Executar a solução com responsável e prazo definidos;
4. Conferir na prática se o problema realmente acabou antes de dar o caso por encerrado.

**O funcionamento do programa depende de três compromissos da Diretoria:**
- Realizar a reunião periódica do comitê na data marcada, sem cancelamento;
- Garantir que o dono do processo e os gestores tenham de 2 a 3 horas por semana reservadas para triar relatos e conduzir as ações;
- Decidir cada ação de forma objetiva: **aprovar com responsável e prazo**, **recusar com justificativa clara** ou **pedir parecer técnico**.

### 1.2 Por que estruturamos o processo assim

| Escolha do Programa | Por que fazemos assim |
| :--- | :--- |
| **Duas portas claras: Melhoria ou Inovação** | Facilita o entendimento: quem quer apontar um problema ou gargalo do dia a dia escolhe *Proposta de Melhoria*; quem quer sugerir uma ideia nova escolhe *Ideia de Inovação*. |
| **Uma única ação pode resolver vários relatos** | Pessoas diferentes contam o mesmo problema com palavras diferentes. Ligar todos esses relatos à mesma ação no Kanban evita trabalho repetido e mostra quantas pessoas sentem aquela dificuldade. |
| **Kanban de ações, e não de relatos** | A gestão acompanha o que está sendo feito (a ação). Os relatos ficam ligados à ação e mudam para *Solucionado* sozinhos quando a ação é concluída. |
| **Critério objetivo de priorização** | A Matriz GUT (para melhorias) e a Matriz Impacto × Esforço (para inovação) dão um critério comum para decidir o que atacar primeiro, evitando decisões no chute. |
| **Plano 5W2H dentro da própria ficha** | O plano completo (o quê, por quê, onde, quando, quem, como e quanto custa) fica salvo dentro da própria ação no sistema, sem planilhas soltas que se perdem. |
| **Fazer não é o mesmo que resolver (Auditoria)** | Concluir a tarefa não basta. Na tela *Melhoria Contínua*, o gestor ou comitê confere na prática se o resultado permaneceu eficaz. Se não resolveu, a ação é reaberta no Kanban. |

### 1.3 Diferença prática entre Proposta de Melhoria e Ideia de Inovação

- **Proposta de Melhoria (Corrigir e Otimizar):** Usada quando algo no trabalho atual gera atraso, retrabalho, desperdício, dificuldade entre setores, problema de qualidade ou risco à segurança.  
  *Exemplo:* *"As ordens chegam ao setor de dobra sem a medida da aba destacada, gerando parada para confirmar com a engenharia."*
- **Ideia de Inovação (Criar e Inovar):** Usada quando o colaborador propõe um novo método, ferramenta, controle, automação ou melhoria em produto/serviço que traga ganho para a empresa.  
  *Exemplo:* *"Criar um suporte móvel padronizado com identificação visual para sobras de chapa que podem ser reaproveitadas em peças menores."*

### 1.4 Quando surgir uma ideia ou melhoria: O que fazer passo a passo

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'background': '#ffffff', 'primaryColor': '#ffffff', 'primaryTextColor': '#292D30', 'primaryBorderColor': '#526B60', 'lineColor': '#292D30', 'secondaryColor': '#F4F5F3', 'tertiaryColor': '#ffffff' }}}%%
flowchart LR
    E1["1. Envio (Colaborador)<br/>Lê o QR Code ou acessa o sistema<br/>e recebe o Protocolo"] --> E2["2. Triagem (Gestor / Dono)<br/>Em até 7 dias: transfere área, recusa<br/>ou cria/vincula Ação no Kanban"]
    E2 --> E3["3. Priorização e 5W2H<br/>Define Responsável, GUT ou<br/>Impacto x Esforço, 5W2H e Prazo"]
    E3 --> E4["4. Execução (Responsável)<br/>Executa dentro do prazo e conclui<br/>registrando Resultado e Evidência"]
    E4 --> E5["5. Auditoria (Melhoria Contínua)<br/>Verifica se foi Eficaz na prática<br/>ou reabre para ajuste"]
```

1. **Quando o colaborador percebe um problema ou tem uma ideia:** Aponta a câmera do celular para o QR Code do mural (`/enviar`, sem precisar de login ou senha) ou acessa o menu *Nova Contribuição*. Preenche as 3 etapas rápidas, escolhe se quer se identificar (para pontuar nas premiações) ou enviar de forma anônima e anota o **Número de Protocolo** gerado na tela.
2. **Quando o relato chega ao sistema:** Entra automaticamente na coluna *Sem ação* da tela **Relatos**, direcionado ao gestor da área indicada. Em até 7 dias, o gestor ou dono do processo lê o relato:
   - Se pertencer a outro departamento, transfere a área responsável;
   - Se tratar de um problema que já tem ação aberta, vincula o relato à ação existente;
   - Se for um tema novo e viável, clica em **Criar Nova Ação no Kanban**;
   - Se não for viável no momento, clica em **Recusar Relato** e escreve a justificativa.
   - **Exceção de Segurança:** Se o relato apontar risco imediato à segurança de alguém, o responsável pela segurança do trabalho é acionado no mesmo dia, sem esperar reunião.
3. **Quando a ação entra no Kanban:** O gestor ou comitê define o **Responsável pela Execução**, avalia a prioridade (Matriz GUT ou Impacto × Esforço) e preenche os 7 campos do **Plano 5W2H** com o **Prazo de entrega**.
4. **Durante a execução e entrega:** O responsável acompanha suas tarefas e prazos pelo menu *Meu Painel*. Ao terminar a implementação, move o cartão para **Concluído** registrando a **Evidência / Resultado Obtido**. Todos os relatos ligados mudam automaticamente para *Solucionado*.
5. **Após a conclusão (Verificação de Eficácia):** A ação passa a aparecer na tela **Melhoria Contínua**. Após observar o resultado no dia a dia, o gestor ou diretoria avalia se a solução foi **Eficaz** (encerrando o ciclo) ou se **Necessita ajuste** (clicando em *Reabrir Ação no Kanban* para que ela volte à coluna *Em execução*).

### 1.5 Papéis e Responsabilidades por Etapa

| Papel | Quem exerce | Responsabilidades práticas | Dedicação |
| :--- | :--- | :--- | :--- |
| **Patrocinador / Diretoria** | Sócios e Diretores | Participa da reunião do comitê, desempata decisões, cobra prazos vencidos, aprova recursos e define as premiações. | Reuniões e revisões |
| **Dono do Processo** | Coordenador de Melhoria Contínua / RH | Confere toda semana se há relatos sem ação, apoia a triagem, prepara a pauta da reunião, registra ata e publica o comunicado no mural. | 2 a 3 horas por semana |
| **Gestor de Área** | Líder / Gestor de cada setor | Faz a triagem dos relatos da sua área, cria ações no Kanban, preenche prioridade e 5W2H, acompanha a execução e audita a eficácia do setor. | Rotina semanal |
| **Responsável pela Ação** | Gestor ou membro designado da equipe | Executa o plano 5W2H dentro do prazo combinado, atualiza o andamento e registra o resultado e a evidência na conclusão. | Conforme a ação |
| **Colaboradores** | Todos os funcionários | Enviam relatos de melhoria e ideias de inovação e acompanham o retorno pelo protocolo ou pelos comunicados no mural. | Livre |

---

## Parte 2 — Como Funciona o Sistema Inova GR e Regras de Uso

### 2.1 O que mostra cada tela do sistema

| Tela | O que mostra e para que serve | Quando usar |
| :--- | :--- | :--- |
| **Envio Público (`/enviar`) e Nova Contribuição** | Formulário passo a passo para enviar propostas de melhoria ou ideias de inovação, além do botão para abrir/imprimir o cartaz com QR Code para a fábrica. | Sempre que surgir uma ideia ou problema |
| **Consulta de Protocolo (`/consultar`)** | Página pública onde qualquer colaborador digita o número do protocolo (ex.: `#28`) e confere o andamento (*Sem ação*, *Em andamento*, *Solucionado* ou *Recusado*). | Consulta rápida sem precisar de senha |
| **Meu Painel** | Mostra ao usuário logado as contribuições que ele enviou e as ações do Kanban em que ele é o responsável pela execução, com semáforo de prazos. | Acompanhamento diário individual |
| **Relatos** | Organiza tudo o que chegou pelo formulário em 4 colunas: *Sem ação*, *Com ação em andamento*, *Solucionados* e *Recusados*. | Rotina semanal de triagem |
| **Kanban** | Uma ficha por ação nas colunas *Em análise*, *Aprovado*, *Em execução*, *Em verificação*, *Concluído* e *Recusado*. Reúne a prioridade, o 5W2H, o parecer técnico e os relatos ligados. | Gestão semanal e reunião do comitê |
| **Melhoria Contínua** | Lista todas as ações concluídas para conferência pós-implantação (*Aguardando verificação*, *Eficaz* ou *Necessita ajuste* com opção de reabrir no Kanban). | Auditoria de eficácia |
| **Painel** | Indicadores gerais (relatos recebidos, sem ação, em execução, concluídas, tempo médio e prazos vencidos), gráficos de evolução e ranking de ações por prioridade. | Início da reunião do comitê e análise da diretoria |
| **Premiações** | Ranking de pontuação dos colaboradores identificados (Geral, Mensal e Anual), configuração das regras de pontos e histórico de ações concluídas. | Reconhecimento mensal, trimestral e anual |
| **Administração** | Cadastro, renomeação e ativação/inativação de Áreas (setores) e gestão de Usuários e Níveis de Acesso. | Configuração pela Diretoria |
| **Como Funciona** | Guia de consulta rápida dentro do próprio sistema com o fluxo das etapas, calculadora GUT/Impacto×Esforço e dúvidas frequentes. | Treinamento e consulta no dia a dia |

### 2.2 Colunas do Kanban e o que o sistema exige para avançar (Travas)

O sistema não permite que uma ação mude de coluna sem as informações obrigatórias de cada fase. Se alguém tentar arrastar um cartão incompleto, o sistema abre a ficha mostrando exatamente o que falta preencher:

| Coluna do Kanban | O que acontece nesta fase | O que o sistema exige para entrar na coluna |
| :--- | :--- | :--- |
| **1. Em análise** | A ação foi criada a partir de um ou mais relatos e aguarda avaliação de prioridade. | Título da ação e tipo (*Melhoria* ou *Inovação*). |
| **2. Aprovado** | Decidiu-se que a ação será feita. O responsável prepara o plano detalhado. | **Responsável pela execução** + **Notas de priorização** (Matriz GUT ou Impacto × Esforço). |
| **3. Em execução** | O plano está sendo executado na prática pelo responsável e sua equipe. | **Plano 5W2H completo** (o quê, por quê, onde, quem, como e quanto custa) + **Prazo de entrega**. |
| **4. Em verificação** | A tarefa foi executada e aguarda conferência do resultado obtido antes de concluir. | Plano 5W2H completo e Prazo preenchidos. |
| **5. Concluído** | A entrega foi confirmada. Os relatos ligados mudam sozinhos para *Solucionado* e a ação vai para a tela *Melhoria Contínua*. | **Evidência / Resultado Obtido** descrito na ficha. |
| **6. Recusado** | Decidiu-se não seguir com a ação. | **Justificativa de Recusa** obrigatória. |

### 2.3 Como priorizar pela Matriz GUT (Propostas de Melhoria)

Cada ação de melhoria recebe notas de **1 a 5** para **Gravidade**, **Urgência** e **Tendência**. O sistema multiplica as três notas (`G × U × T`, de 1 a 125) e posiciona as mais críticas no topo:

| Nota | Gravidade: qual o tamanho do estrago se nada for feito? | Urgência: quanto tempo dá para esperar? | Tendência: se nada for feito, o que acontece? |
| :---: | :--- | :--- | :--- |
| **1** | Sem gravidade (apenas desconforto leve) | Pode esperar (melhoria futura, sem pressa) | Não muda (permanece estável) |
| **2** | Pouco grave (pequeno atraso ou retrabalho simples) | Pouco urgente (próximos meses) | Piora devagar a longo prazo |
| **3** | Grave (prejudica a produtividade ou gera desperdício recorrente) | Urgente (próximas semanas) | Piora em médio prazo (próximos meses) |
| **4** | Muito grave (risco de parada de linha, custo alto ou afeta cliente) | Muito urgente (próximos dias) | Piora rápido (a cada semana ou turno) |
| **5** | Extremamente grave (risco de acidente, interdição ou grande prejuízo) | Imediato (precisa de ação hoje/agora) | Piora imediatamente (efeito bola de neve) |

- **Faixas de Prioridade GUT:**
  - **Prioridade Baixa (1 a 26 pontos):** Entra no planejamento normal da área.
  - **Prioridade Média (27 a 63 pontos):** Deve ser programada para o curto prazo.
  - **Prioridade Crítica (64 a 125 pontos):** Exige ação imediata e acompanhamento prioritário.

### 2.4 Como priorizar pela Matriz Impacto × Esforço (Ideias de Inovação)

Para ideias de inovação, avalia-se de **1 a 5** o **Impacto** (tamanho do benefício) e o **Esforço** (trabalho, tempo e custo para implantar). O sistema classifica automaticamente em 4 quadrantes:

| Quadrante | Critério de Notas | O que significa e como agir |
| :--- | :--- | :--- |
| **Vitória Rápida** | Impacto Alto (4 ou 5) e Esforço Baixo (1 ou 2) | **Fazer primeiro.** Grande retorno com baixa complexidade. |
| **Projeto Estratégico** | Impacto Alto (4 ou 5) e Esforço Médio/Alto (3 a 5) | **Planejar com a Diretoria.** Traz grande ganho, mas exige orçamento e cronograma estruturado. |
| **Ganho Incremental** | Impacto Moderado (1 a 3) e Esforço Baixo (1 ou 2) | **Encaixar na rotina.** Ajustes rápidos que melhoram o dia a dia sem consumir muitos recursos. |
| **Baixa Atratividade** | Impacto Baixo (1 a 3) e Esforço Médio/Alto (3 a 5) | **Reavaliar ou aguardar.** Exige muito esforço para pouco retorno imediato. |

### 2.5 Preenchimento do Plano 5W2H e Semáforo de Prazos

Dentro da ficha da ação (Aba *2. Plano 5W2H & Entrega*), preenchem-se os 7 campos:
1. **O quê será feito (What):** Ação concreta que será executada.
2. **Por quê será feito (Why):** Ganho esperado ou problema eliminado.
3. **Onde será executado (Where):** Setor, linha ou máquina.
4. **Quem participará (Who):** Pessoas ou setores de apoio envolvidos na execução.
5. **Como será executado (How):** Passo a passo prático da implementação.
6. **Quanto custa (How much):** Orçamento estimado. Quando a ação é feita internamente sem custo financeiro, basta marcar a opção **"Não se enquadra (Sem custo)"**.
7. **Quando / Prazo (When):** Data limite de entrega, que aciona o semáforo de prazos no *Meu Painel*:
   - **No prazo (Verde):** Mais de 3 dias restantes até a data combinada.
   - **Vence hoje / Vence em até 3 dias (Amarelo):** Atenção para concluir na semana.
   - **Atrasado (Vermelho):** Data vencida — entra no topo da pauta da reunião do comitê.

---

## Parte 3 — Níveis de Usuário, Áreas e Administração

### 3.1 Níveis de Usuário e Regras de Visibilidade

| Nível de Usuário | O que vê e pode fazer no sistema |
| :--- | :--- |
| **1. Colaborador / Operação** | • **Sem login (via QR Code):** Envia propostas de melhoria e ideias em `/enviar` e consulta o andamento de qualquer protocolo em `/consultar`.<br/>• **Com login:** Acessa *Meu Painel* (vê suas contribuições enviadas e as ações do Kanban em que foi designado como responsável), *Nova Contribuição* e *Como Funciona*. |
| **2. Gestor de Área** | • Acessa *Meu Painel*, *Nova Contribuição*, *Como Funciona*, **Relatos**, **Kanban** e **Melhoria Contínua**.<br/>• **Regra de escopo por setor:** Em *Relatos* e em *Melhoria Contínua*, o gestor visualiza **exclusivamente** os itens da sua própria área. No *Kanban*, visualiza e gerencia as ações da sua área ou aquelas em que é o responsável direto (sem permissão para excluir ou criar colunas do quadro). |
| **3. Diretoria / Administrador** | • Acessa todos os menus do sistema, incluindo **Painel**, **Premiações** e **Administração**.<br/>• **Visão global:** Enxerga e filtra todas as áreas da empresa, cria ou edita colunas do Kanban (botão *+ Nova Etapa*), define regras de pontuação e gerencia áreas e permissões de usuários. |

### 3.2 Como Adicionar, Renomear ou Inativar Áreas (Setores)

Na tela **Administração > Áreas** (exclusiva da Diretoria):
1. **Para adicionar uma nova área:** Digite o nome do departamento no campo *Cadastrar Nova Área* no topo da tela e clique em **Adicionar Área**. Ela passa a aparecer imediatamente no formulário de envio e nos filtros do sistema.
2. **Para renomear uma área existente:** Clique sobre o cartão da área para expandir, edite o campo *Nome da Área* e clique em **Salvar Nome**. O sistema atualiza o nome em todo o histórico automaticamente.
3. **Para inativar ou reativar uma área:** Com a área expandida, clique em **Inativar Área**. Setores inativos deixam de aparecer para novos envios no formulário, mantendo preservados todos os relatos e ações antigos.

### 3.3 Como Adicionar Usuários e Alterar Níveis de Acesso

Na tela **Administração > Usuários e Permissões**:
1. **Para cadastrar um novo usuário:** Clique no botão **+ Novo Usuário**, informe *Nome Completo*, *E-mail*, *Senha inicial* (mínimo de 6 caracteres), escolha o *Nível de Acesso* (*Colaborador*, *Gestor* ou *Diretoria*) e selecione a *Área Vinculada*. Clique em **Criar Usuário**.
2. **Para promover um usuário ou mudar sua área:** Localize a pessoa pela busca na tabela de usuários, altere o seletor de **Nível de Acesso** ou a **Área Vinculada** diretamente na linha dela e clique em **Salvar**.
3. **Para editar o próprio nome ou senha:** Qualquer usuário logado pode clicar no seu nome no canto superior direito do topo do sistema para atualizar seu nome de exibição ou trocar sua senha.

---

## Parte 4 — Regras de Pontuação e Modelo de Premiação

### 4.1 Como Funciona a Pontuação no Sistema (Tela Premiações)

O sistema calcula automaticamente o ranking de engajamento em tempo real para todas as contribuições **identificadas** (aquelas em que o colaborador escolheu *"Sim, quero me identificar"* no envio):

- **Pontos por Ideia de Inovação enviada:** **+2 pontos** (valor padrão) para cada ideia registrada, incentivando a participação criativa.
- **Pontos por Ação Solucionada:** **+10 pontos** (valor padrão) toda vez que a ação ligada ao relato ou ideia do colaborador é concluída no Kanban com resultado e evidência registrados.
- **Como ajustar os pesos dos pontos:** A Diretoria pode clicar no botão **Regras** no canto superior direito da tela *Premiações* e alterar a pontuação de envio e de solução a qualquer momento.
- **Visões do Ranking e Histórico:** É possível alternar o ranking entre **Acumulado Geral**, **Mensal** (escolhendo o mês/ano) e **Anual**, além de consultar logo abaixo o **Histórico de Ações Concluídas**, que mostra quem sugeriu a contribuição e quem foi o responsável pela execução.

### 4.2 Tipos de Reconhecimento e Critérios de Avaliação

| Tipo de Reconhecimento | Quando ocorre | Como é feito |
| :--- | :--- | :--- |
| **Agradecimento** | Em todo envio | Geração imediata do protocolo na tela e acompanhamento transparente em `/consultar`. |
| **Destaque na Reunião e Mural** | Após cada reunião do comitê | Divulgação no comunicado do mural citando as ações concluídas, o nome de quem trouxe a proposta (se identificado) e a equipe que executou. |
| **Prêmio do Trimestre** | Revisão trimestral | Escolha de 1 a 3 ações concluídas de maior impacto no trimestre, reconhecendo quem sugeriu e a equipe executora. |
| **Prêmio do Ano** | Evento anual | Reconhecimento da ação de maior impacto do ano, dos destaques do Ranking Anual e da área mais engajada. |

**Critérios do Comitê para escolher as melhores ações concluídas:**
- **Ganho de tempo ou redução de custo (Peso 40%):** Horas economizadas por mês, redução de desperdício de material ou economia financeira.
- **Segurança e qualidade (Peso 25%):** Redução de risco de acidente, retrabalho ou reclamação de cliente.
- **Alcance (Peso 20%):** Quantidade de áreas, processos ou pessoas beneficiadas.
- **Originalidade e praticidade (Peso 15%):** Solução criativa, simples e de baixo custo para a empresa.

> **Atenção Trabalhista (CLT, art. 457, §§ 2º e 4º):** Prêmios por desempenho ou contribuição superior ao esperado devem ser decididos caso a caso na reunião do comitê, com critério objetivo e registro em ata, e não pagos de forma fixa ou automática.

---

## Parte 5 — Dados no Painel Executivo e Como Usar as Informações

### 5.1 O que cada indicador do Painel mostra e como agir

Na tela **Painel**, a Diretoria acompanha os indicadores globais podendo filtrar por **Programa** (*Todos*, *Melhorias* ou *Inovação*), por **Área**, por **Prioridade GUT** e por **Período** (*7 dias*, *15 dias*, *30 dias*, *90 dias* ou *Todos*):

| Indicador no Painel | O que mostra | Como usar a informação na prática |
| :--- | :--- | :--- |
| **Relatos recebidos** | Total de contribuições enviadas no período. | Mostra o nível de participação. Se um setor tiver poucos envios, planejar uma visita ao DDS da área ou uma campanha temática. |
| **Sem ação** | Relatos que chegaram e ainda não foram triados na tela *Relatos*. | **Meta: nenhum relato com mais de 7 dias sem ação.** Se este indicador estiver alto, cobrar a triagem imediata do gestor da área. |
| **Em execução** | Ações abertas em andamento no *Kanban*. | Ajuda a controlar a capacidade de cada setor para não acumular mais ações abertas do que a equipe consegue entregar. |
| **Concluídas e Taxa de Conclusão (%)** | Total de ações finalizadas e percentual de resolução. | Mede a efetividade de entrega de cada área. Se a taxa cair, verificar se faltam recursos, apoio técnico ou priorização. |
| **Tempo médio e Prazos vencidos** | Dias médios até concluir uma ação e quantidade de ações atrasadas hoje. | **Prazos vencidos são o primeiro item cobrado na reunião do comitê.** Toda ação vencida precisa ter o motivo explicado e um novo prazo definido. |
| **Evolução Mensal e Principais Assuntos** | Comparativo mês a mês (6 ou 12 meses) de recebidos vs. concluídos e temas mais votados. | Permite enxergar se a empresa está resolvendo no mesmo ritmo em que recebe relatos e identificar quais assuntos exigem um projeto estruturado. |

### 5.2 Rito da Reunião do Comitê (60 minutos)

Durante a reunião do comitê, o sistema **Inova GR** fica projetado na tela e todas as decisões são feitas diretamente no quadro:

| Bloco da Reunião | Tempo | Tela no Sistema | O que fazer |
| :--- | :---: | :--- | :--- |
| **1. Indicadores** | 5 min | **Painel** | Ler os números do período (recebidos, sem ação, em execução, concluídas e prazos vencidos) e comparar com a reunião anterior. |
| **2. Ações em execução** | 15 min | **Kanban** (*Aprovado* e *Em execução*) | Começar pelos **prazos vencidos**. O responsável explica rapidamente o que foi feito, o que falta e se o prazo será cumprido. |
| **3. Verificação e Eficácia** | 10 min | **Kanban** (*Em verificação*) e **Melhoria Contínua** | Conferir a evidência das ações finalizadas para movê-las a *Concluído* e validar na tela *Melhoria Contínua* se as ações antigas permanecem eficazes. |
| **4. Ações novas** | 20 min | **Kanban** (*Em análise*) | Avaliar as ações novas da maior para a menor prioridade (GUT ou Impacto × Esforço): aprovar confirmando responsável e prazo, ou recusar com justificativa. |
| **5. Encerramento** | 10 min | **Premiações** / Ata | Definir quais ações concluídas entram no comunicado da semana para o mural da fábrica e confirmar a data da próxima reunião. |

### 5.3 Modelo de Comunicado para o Mural da Fábrica

> **Programa Inova GR — Resultado da Reunião de [Data]**  
> - **Ouvimos:** Recebemos **[número]** novas contribuições desde a última reunião.  
> - **Decidimos:** Aprovamos a ação **[nome da ação]**, com responsável **[nome/setor]** e prazo para **[data]**. Não vamos seguir no momento com **[ação]**, porque **[justificativa simples e respeitosa]**.  
> - **Resolvemos:** Concluímos a ação **[código e nome da ação]**: **[resultado obtido em uma frase]**. Agradecemos a **[nome de quem trouxe, se identificado]** e à equipe de **[área]** que executou!  
> - *Tem uma ideia ou viu algo que pode melhorar? Aponte o celular para o QR Code deste mural ou consulte seu protocolo em `/consultar`.*

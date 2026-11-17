# Manual Técnico de Implantação e Infraestrutura — Sistema Inova GR

**Cliente:** Metalúrgica GR  
**Consultoria Responsável:** EXPA Consulting  
**Público-Alvo:** Diretoria Executiva e Equipe de Tecnologia da Informação (TI)  
**Stack Oficial:** Next.js 15 (App Router) • React 19 • TypeScript • Tailwind CSS • Supabase (PostgreSQL + Auth + RLS) • Vercel Cloud  

---

## Sumário Executivo

Este manual documenta, passo a passo, todo o processo de provisionamento de infraestrutura, configuração de banco de dados, segurança de acesso e publicação em nuvem do **Sistema Inova GR** — plataforma corporativa de Gestão de Ideias, Melhoria Contínua, Mapeamento de Processos, Priorização (GUT e Impacto × Esforço), Plano de Ação 5W2H, Auditoria de Eficácia e Premiação da **Metalúrgica GR**.

A arquitetura foi projetada pela **EXPA Consulting** utilizando serviços modernos em nuvem (*Serverless*), que permitem iniciar a operação em **planos gratuitos (Free Tier)** de altíssima disponibilidade e escalar sob demanda conforme o crescimento da operação industrial, sem necessidade de servidores locais dedicados.

---

## 1. Arquitetura da Solução e Pré-requisitos (Visão Geral para TI)

### 1.1. Diagrama de Integração dos Serviços

O ecossistema do **Sistema Inova GR** é composto por três plataformas integradas que se comunicam de forma automatizada e criptografada (HTTPS / TLS):

```mermaid
flowchart LR
    subgraph GH["1. GitHub (Código-Fonte)"]
        REPO["Repositório Oficial\nVitor-vfb/metalurgicagr\n(Next.js 15 + Scripts SQL)"]
    end

    subgraph VC["2. Vercel (Hospedagem & Edge)"]
        BUILD["Build Automático (CI/CD)\nNext.js 15 App Router"]
        APP["Aplicação Web & Server Actions\n(/dashboard, /enviar, /api/admin)"]
    end

    subgraph SB["3. Supabase (Backend & Dados)"]
        AUTH["Supabase Auth\n(Login, JWT e Sessões)"]
        DB[("PostgreSQL 15+\nTabelas, Triggers e Funções")]
        RLS["Row Level Security (RLS)\nIsolamento por Perfil e Área"]
    end

    USER["Colaboradores (QR Code /enviar)\nGestores e Diretoria (Painel)"]

    REPO -->|"Git Push / Import\nDeploy Automático"| BUILD
    BUILD --> APP
    USER <-->|"HTTPS (Navegador /\nCelular no Chão de Fábrica)"| APP
    APP <-->|"NEXT_PUBLIC_SUPABASE_ANON_KEY\n+ SUPABASE_SERVICE_ROLE_KEY"| AUTH
    AUTH <--> DB
    DB <--> RLS
```

**Papel de cada camada na arquitetura:**

| Serviço | Função na Infraestrutura | Custo Inicial | Escalabilidade e Segurança |
| :--- | :--- | :--- | :--- |
| **GitHub** (`github.com`) | Guarda e versiona o código-fonte da aplicação (`src/`) e os scripts estruturais do banco (`supabase/`). | **Gratuito** (Free Tier) | Controle total de versão, histórico de auditoria de código e propriedade corporativa via *Fork* ou repositório privado. |
| **Vercel** (`vercel.com`) | Compila e hospeda a aplicação **Next.js 15**, fornece domínio HTTPS gratuito, CDN global e executa as *Server Actions* administrativas. | **Gratuito** (Hobby) ou Pro | Deploy contínuo a cada atualização no GitHub, certificado SSL renovado automaticamente e alta velocidade de carregamento. |
| **Supabase** (`supabase.com`) | Provê o banco de dados **PostgreSQL**, o serviço de autenticação (**Auth**), as *Triggers* automáticas de pontuação e as regras **RLS** (*Row Level Security*). | **Gratuito** (Free Tier até 500 MB de banco) | Isolamento de segurança diretamente no banco de dados por perfil (`diretoria`, `gestor`, `colaborador`) e por área industrial. |

---

### 1.2. Passo a Passo para Criação das Contas Corporativas

> **Recomendação de Governança (EXPA Consulting):**  
> Crie as contas nas três plataformas utilizando um **e-mail institucional da Metalúrgica GR** (por exemplo: `ti@metalurgicagr.com.br`, `inovacao@metalurgicagr.com.br` ou `diretoria@metalurgicagr.com.br`). Evite vincular a infraestrutura definitiva a e-mails pessoais de colaboradores.

#### Passo 1.2.1 — Criar Conta no GitHub (`github.com`)
1. Acesse [https://github.com](https://github.com) e clique em **Sign up**.
2. Informe o e-mail corporativo da Metalúrgica GR, defina uma senha forte e escolha um nome de usuário institucional (ex.: `metalurgica-gr`).
3. Confirme o código enviado para o e-mail corporativo para ativar a conta.

#### Passo 1.2.2 — Criar Conta no Supabase (`supabase.com`)
1. Acesse [https://supabase.com](https://supabase.com) e clique em **Start your project** (ou **Sign in**).
2. Escolha a opção **Continue with GitHub** (para autenticar diretamente com a conta corporativa recém-criada no GitHub) ou cadastre-se com o e-mail corporativo.
3. Crie uma **Organization** com o nome **`Metalurgica GR`** no plano **Free ($0/mês)**.

#### Passo 1.2.3 — Criar Conta na Vercel (`vercel.com`)
1. Acesse [https://vercel.com/signup](https://vercel.com/signup).
2. Selecione o plano **Hobby** (gratuito) ou **Pro** e informe o nome **`Metalúrgica GR`**.
3. Clique em **Continue with GitHub** e autorize a Vercel a enxergar os repositórios da conta corporativa do GitHub.

---

## 2. Obtendo o Código-Fonte pelo GitHub (Fork / Clone)

O código-fonte oficial do **Sistema Inova GR** está estruturado e disponível no repositório público:

- **URL do Repositório Oficial:** `https://github.com/Vitor-vfb/metalurgicagr`

A equipe de TI da Metalúrgica GR pode obter e assumir o controle do código de duas maneiras:

### Opção A — Realizar o *Fork* Direto pelo Navegador (Mais Rápido e Recomendado)

O **Fork** cria uma cópia integral e independente do projeto dentro da conta oficial da Metalúrgica GR no GitHub, garantindo total propriedade sobre o código para conectar diretamente à Vercel:

1. Faça login na conta corporativa da Metalúrgica GR em [https://github.com](https://github.com).
2. Acesse o endereço do repositório oficial:  
   `https://github.com/Vitor-vfb/metalurgicagr`
3. No canto superior direito da página, clique no botão **Fork** → **Create a new fork**.
4. Em **Owner**, selecione a conta/organização da Metalúrgica GR e mantenha o **Repository name** como `metalurgicagr` (ou `inova-gr`).
5. Clique no botão verde **Create fork**.
6. Pronto! Agora a empresa possui sua própria cópia oficial em `https://github.com/<conta-da-empresa>/metalurgicagr`.

---

### Opção B — Clonar Localmente via Git e Subir para um Repositório Privado da Empresa

Caso a equipe de TI deseje manter o repositório **100% privado** ou executar o projeto localmente antes do deploy:

1. No GitHub da empresa, crie um novo repositório vazio (ex.: `inova-gr`) marcado como **Private** (sem inicializar com README).
2. No terminal da máquina de TI (com Git e Node.js 20+ instalados), execute:

```bash
# 1. Clona o repositório oficial para a máquina local
git clone https://github.com/Vitor-vfb/metalurgicagr.git inova-gr
cd inova-gr

# 2. Aponta o repositório local para o novo repositório corporativo da Metalúrgica GR
git remote set-url origin https://github.com/SUA-ORGANIZACAO-GR/inova-gr.git

# 3. Envia todo o código-fonte e histórico para a conta da empresa
git push -u origin main
```

3. *(Opcional)* Para testar localmente na máquina de TI antes de publicar:

```bash
npm install
npm run dev
```

---

## 3. Configuração do Banco de Dados no Supabase (Execução dos Scripts SQL)

### 3.1. Criando o Projeto no Supabase

1. Acesse o painel do Supabase ([https://supabase.com/dashboard](https://supabase.com/dashboard)) e clique em **New project**.
2. Preencha os dados do projeto:
   - **Organization:** `Metalurgica GR`
   - **Project Name:** `inova-gr-producao`
   - **Database Password:** Gere uma senha forte (mínimo de 16 caracteres alfanuméricos) e **salve-a imediatamente no cofre de senhas da TI**.
   - **Region:** Selecione **`South America (São Paulo) — sa-east-1`** (fundamental para garantir baixa latência nos acessos da fábrica no Brasil).
3. Clique em **Create new project** e aguarde cerca de 1 a 2 minutos até que o status do banco fique **Active (Healthy)**.

---

### 3.2. Ordem Exata de Execução dos Scripts SQL (`supabase/`)

O diretório `supabase/` do repositório contém todos os scripts SQL que constroem o banco de dados, as automações de gatilho (*Triggers*), os formulários dinâmicos e a blindagem de segurança (*Row Level Security — RLS*).

#### Como executar cada script no Supabase:
1. No menu lateral esquerdo do painel do Supabase, clique em **SQL Editor**.
2. Clique em **+ New query**.
3. Abra o arquivo correspondente na pasta `supabase/` do projeto, copie **todo o seu conteúdo**, cole no editor do Supabase e clique no botão verde **Run** (ou pressione `Ctrl + Enter`).
4. Verifique se a mensagem `Success. No rows returned` aparece no rodapé antes de passar para o próximo arquivo.

> **ATENÇÃO — ORDEM OBRIGATÓRIA:**  
> Execute os **12 scripts estruturais** rigorosamente na sequência numérica abaixo, pois scripts posteriores dependem de tabelas, funções e colunas criadas nos scripts anteriores.

| Ordem | Arquivo na pasta `supabase/` | O que este script cria / configura no Banco de Dados |Caráter |
| :---: | :--- | :--- | :---: |
| **01** | `schema.sql` | Habilita a extensão `pgcrypto`, cria a função `handle_updated_at()` e cria as **6 tabelas nucleares**: `areas`, `usuarios`, `configuracao_formulario`, `acoes_kanban` (com cálculo automático `GENERATED ALWAYS` do `gut_score`), `submissoes` e `etapas_fluxo_os`, além de 10 índices de performance. | **Obrigatório** |
| **02** | `auth_trigger.sql` | Cria a função `handle_new_auth_user()` e a trigger automática `on_auth_user_created` (que cria o perfil em `public.usuarios` assim que um login é criado em `auth.users`). Cria as funções `SECURITY DEFINER` `get_my_role()` e `get_my_area_id()` e habilita **RLS** em todas as tabelas base. | **Obrigatório** |
| **03** | `etapa3_updates.sql` | Atualiza a *constraint* de perfis (`colaborador`, `gestor`, `diretoria`, `admin`), adiciona a coluna `nome_identificado` em `public.submissoes` e libera as políticas RLS públicas (`anon` e `authenticated`) para funcionamento do formulário via QR Code (`/enviar`) e consulta de protocolo (`/consultar`). | **Obrigatório** |
| **04** | `etapa4_updates.sql` | Adiciona as colunas `justificativa_recusa` e `analisado_fluxo` na tabela `public.submissoes` e ajusta as políticas RLS de atualização para o fluxo de triagem e ordens de serviço. | **Obrigatório** |
| **05** | `etapa5_updates.sql` | Cria a função `sync_acao_kanban_status()` e a trigger `trg_sync_acao_kanban_status` em `public.acoes_kanban`. Quando um cartão é movido para `concluido`, o banco marca automaticamente os relatos vinculados como `solucionado` e **credita automaticamente os pontos de inovação** (`+10 pts` para Ideia e `+5 pts` para Melhoria) ao autor identificado. | **Obrigatório** |
| **06** | `formularios_oficiais.sql` | Adiciona as colunas `etapa` e `placeholder` em `public.configuracao_formulario`, amplia os tipos de componentes dinâmicos (`selecao_unica`, `selecao_multipla`, `area_dinamica`, `identificacao_condicional`) e insere o **seed oficial das perguntas** dos 2 formulários da Metalúrgica GR (Melhoria e Inovação em 3 etapas). | **Obrigatório** |
| **07** | `etapas_kanban.sql` | Cria a tabela dinâmica `public.etapas_kanban` (com RLS habilitado), destrava a coluna `status` de `acoes_kanban` para aceitar colunas personalizadas e insere o **seed inicial das 6 etapas do Kanban**: *Em Análise*, *Aprovado*, *Em Execução*, *Em Verificação*, *Concluído* e *Recusado*. | **Obrigatório** |
| **08** | `impacto_esforco_updates.sql` | Adiciona à tabela `public.acoes_kanban` as colunas para o segundo modelo de priorização (**Matriz Impacto × Esforço**): `modelo_priorizacao` (`gut` ou `impacto_esforco`), `impacto` (1 a 5), `esforco` (1 a 5) e `score_impacto_esforco`. | **Obrigatório** |
| **09** | `melhoria_continua_updates.sql` | Adiciona à tabela `public.acoes_kanban` as colunas do módulo de **Melhoria Contínua (Auditoria de Eficácia)**: `status_eficacia`, `data_verificacao`, `avaliador_eficacia_id`, `avaliador_eficacia_nome` e `parecer_eficacia`. | **Obrigatório** |
| **10** | `processos_fluxos.sql` | Cria a tabela `public.processos_fluxos` (módulo **Mapeamento de Processos**), configura políticas RLS (leitura para todos os logados; criação/edição/exclusão para Gestores e Diretoria) e insere automaticamente o **Fluxo Padrão de OS (Pedido à Entrega)** com suas 4 etapas (*Pedido*, *Orçamento e desenho*, *Produção* e *Entrega*) e respectivos checklists. | **Obrigatório** |
| **11** | `melhoria_continua_eficacia.sql` | Reforça as regras de integridade da coluna `status_eficacia` (`aguardando_verificacao`, `eficaz`, `necessita_ajuste`) e políticas RLS de auditoria pós-implantação em `public.acoes_kanban`. | **Obrigatório** |
| **12** | `rls_colaborador_area.sql` | Consolida as políticas RLS finais (`submissoes_select_roles` e `acoes_kanban_select_roles`), garantindo que Colaboradores autenticados visualizem no **Meu Painel** tanto seus próprios relatos quanto as demandas e ações do seu setor (`area_destino_id = get_my_area_id()`), mantendo visão departamental para Gestores e visão global para a Diretoria. | **Obrigatório** |
| *13* | `seed_teste_estresse.sql` | *(Script Opcional de Homologação)* Insere 14 ações simuladas no Kanban e 35 relatos/ideias nos últimos 60 dias para testes visuais de gráficos. **NÃO execute este script no banco de produção definitivo se desejar iniciar o sistema limpo (zerado).** | *Opcional (Apenas Teste)* |

---

## 4. Criação do Primeiro Usuário Master (Perfil Diretoria)

Por segurança, todo usuário recém-criado no banco recebe inicialmente o perfil básico `'colaborador'`. Além disso, a tela administrativa de criação de usuários dentro do sistema (`/admin`) exige que você já esteja autenticado com uma conta de nível **`diretoria`**.

Por isso, a implantação requer o **Bootstrap do Primeiro Usuário Master** diretamente no Supabase. **Apenas este primeiro usuário precisa ser feito pelo painel do Supabase.**

### Passo 4.1 — Criar o Login do Usuário Master no Supabase Auth

1. No menu lateral esquerdo do Supabase, clique em **Authentication** → **Users**.
2. No canto superior direito, clique no botão **Add user** → **Create new user**.
3. Preencha os campos na janela modal:
   - **Email Address:** informe o e-mail principal da Diretoria ou do Administrador Master (ex.: `diretoria@metalurgicagr.com.br`).
   - **Password:** defina a senha de acesso (mínimo de 6 caracteres; utilize uma senha forte).
   - **Auto Confirm User:** **MANTENHA MARCADO (ativado)**. Isso valida o e-mail imediatamente sem precisar clicar em link de confirmação.
4. Clique em **Create user**.

> Assim que o usuário é criado em `auth.users`, a trigger automática `on_auth_user_created` (instalada pelo script `02 - auth_trigger.sql`) cria automaticamente a linha correspondente na tabela `public.usuarios` com `role = 'colaborador'`.

---

### Passo 4.2 — Elevar o Usuário Master para o Perfil `diretoria` via SQL

1. Ainda no painel do Supabase, abra o **SQL Editor** → **+ New query**.
2. Execute o comando SQL abaixo, substituindo `'diretoria@metalurgicagr.com.br'` pelo e-mail exato que você acabou de cadastrar no Passo 4.1, e `'Diretoria Metalúrgica GR'` pelo nome completo do diretor/administrador:

```sql
-- Promove o primeiro usuário cadastrado para o perfil máximo (diretoria)
UPDATE public.usuarios
SET
  role = 'diretoria',
  nome = 'Diretoria Metalúrgica GR',
  updated_at = NOW()
WHERE email = 'diretoria@metalurgicagr.com.br';
```

3. *(Segurança extra)* Para confirmar na hora que a elevação funcionou, execute esta consulta de verificação no mesmo **SQL Editor**:

```sql
SELECT id, nome, email, role, created_at
FROM public.usuarios
WHERE email = 'diretoria@metalurgicagr.com.br';
```

O resultado exibido na coluna `role` deve ser exatamente **`diretoria`**.

---

### Passo 4.3 — Como Cadastrar Todos os Demais Usuários (Sem Usar o Supabase)

> **IMPORTANTE — REGRA DE OPERAÇÃO PARA A TI E DIRETORIA:**  
> **Apenas este primeiro usuário Master** precisa ser configurado no painel do Supabase.  
> A partir do momento em que a aplicação estiver no ar e você fizer login com essa primeira conta `diretoria`, **todos os demais Diretores, Gestores de Área e Colaboradores** devem ser cadastrados diretamente pela interface gráfica do sistema:
>
> 1. No menu lateral do Sistema Inova GR, clique em **Administração** (`/admin`).
> 2. Acesse a aba **Usuários e Permissões**.
> 3. Clique no botão **`+ Novo Usuário`** (canto superior direito).
> 4. Preencha **Nome Completo**, **E-mail Corporativo**, **Senha Inicial**, escolha o **Perfil de Acesso** (`Colaborador`, `Gestor de Área` ou `Diretoria`) e selecione a **Área / Departamento**.
> 5. O sistema criará a conta já confirmada e pronta para uso imediato, sem desconectar o administrador logado.

---

## 5. Publicação e Configuração de Ambiente na Vercel (Deploy)

Com o código no GitHub da empresa (Seção 2) e o banco de dados pronto no Supabase (Seções 3 e 4), o próximo passo é publicar a aplicação na **Vercel**.

### 5.1. Onde Copiar as Chaves do Supabase

Antes de iniciar na Vercel, deixe aberta uma aba no painel do **Supabase**:
1. No menu lateral esquerdo do Supabase, clique em **Project Settings** (ícone de engrenagem no final da barra lateral) → **API** (ou **Data API / API Keys**).
2. Você utilizará três valores desta tela:
   - **Project URL:** (ex.: `https://abcdefghijklm.supabase.co`)
   - **Project API Keys → `anon` `public`:** Chave pública de cliente.
   - **Project API Keys → `service_role` `secret`:** Clique em *Reveal* para copiar a chave administrativa secreta (usada pelo servidor Next.js para criar novos usuários pela tela de Administração sem exigir confirmação por e-mail).

---

### 5.2. Importando o Repositório na Vercel e Configurando as Variáveis de Ambiente

1. Acesse o painel da Vercel ([https://vercel.com/dashboard](https://vercel.com/dashboard)) e clique no botão **Add New...** → **Project**.
2. Em **Import Git Repository**, localize o repositório `metalurgicagr` (ou `inova-gr`) da conta da Metalúrgica GR e clique em **Import**.
3. Na tela **Configure Project**:
   - **Project Name:** `inova-gr` (ou `metalurgica-gr-inovacao`)
   - **Framework Preset:** `Next.js` (detectado automaticamente)
   - **Root Directory:** `./` (padrão)
4. Expanda a seção **Environment Variables** e cadastre exatamente as **3 variáveis obrigatórias** abaixo (marque os ambientes *Production*, *Preview* e *Development*):

| Nome Exato da Variável (`Key`) | Onde Copiar no Painel do Supabase (`Value`) | Onde é Utilizada no Código-Fonte (`src/`) | Obrigatória? |
| :--- | :--- | :--- | :---: |
| `NEXT_PUBLIC_SUPABASE_URL` | **Project Settings → API → Project URL** (`https://seu-id.supabase.co`) | `src/middleware.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/app/api/admin/usuarios/route.ts`, `src/app/(dashboard)/admin/actions.ts` | **Sim** |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **Project Settings → API → Project API keys → `anon` / `public`** | `src/middleware.ts`, `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/features/admin/AdminUsuariosTab.tsx` | **Sim** |
| `SUPABASE_SERVICE_ROLE_KEY` | **Project Settings → API → Project API keys → `service_role` / `secret`** *(Nunca exponha no navegador; sem prefixo `NEXT_PUBLIC_`)* | `src/app/(dashboard)/admin/actions.ts`, `src/app/api/admin/usuarios/route.ts`, `src/lib/supabase/get-perfil-usuario.ts` (Criação direta de usuários em *Administração* e leitura segura de perfil) | **Sim** |

> **Nota Técnica sobre Compatibilidade de Chaves:**  
> O código-fonte também aceita automaticamente a variável `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` como *fallback* caso o painel do Supabase exiba a nova nomenclatura de chaves publicáveis, mas definir `NEXT_PUBLIC_SUPABASE_ANON_KEY` atende 100% dos módulos.

5. Após inserir as 3 variáveis na tabela da Vercel, clique no botão **Deploy**.
6. Aguarde cerca de **60 a 90 segundos** enquanto a Vercel executa `npm install` e `next build`. Ao finalizar, a Vercel exibirá a tela de confirmação com o domínio oficial de produção (ex.: `https://inova-gr.vercel.app`).

---

### 5.3. Configurando a Site URL e Redirect URLs no Supabase

Para que os fluxos de autenticação, cookies de sessão (`@supabase/ssr`) e redirecionamentos funcionem com segurança no domínio de produção gerado pela Vercel:

1. Copie a URL final gerada pela Vercel (ex.: `https://inova-gr.vercel.app` ou o domínio customizado da empresa, como `https://inovacao.metalurgicagr.com.br`).
2. Volte ao painel do **Supabase** e acesse **Authentication** → **URL Configuration**.
3. No campo **Site URL**, substitua `http://localhost:3000` pela URL oficial de produção da Vercel:
   ```text
   https://inova-gr.vercel.app
   ```
4. Na seção **Redirect URLs**, clique em **Add URL** e adicione o padrão curinga do domínio da Vercel para permitir redirecionamentos autenticados em todas as rotas internas:
   ```text
   https://inova-gr.vercel.app/**
   ```
   *(Se a empresa também utilizar um domínio próprio personalizado na Vercel, adicione também `https://inovacao.metalurgicagr.com.br/**`).*
5. Clique em **Save changes**.

---

## 6. Checklist Final de Go-Live (Pós-Implantação)

Após concluir o deploy na Vercel e vincular a URL no Supabase, execute este **Roteiro Oficial de Validação em 5 Passos** antes de liberar os cartazes de QR Code na fábrica:

- [ ] **Passo 1 — Login com o Usuário Master (`Diretoria`):**  
  Acesse `https://<seu-dominio>.vercel.app/login` e entre com o e-mail e senha do Usuário Master criado na Seção 4. Confirme que o cabeçalho superior exibe o crachá **Diretoria** e que o menu lateral mostra todas as seções (*Meu Painel*, *Painel Executivo*, *Relatos*, *Mapeamento de Processos*, *Kanban*, *Melhoria Contínua*, *Ranking* e *Administração*).

- [ ] **Passo 2 — Cadastro das Áreas / Departamentos em *Administração*:**  
  No menu lateral, clique em **Administração** (`/admin`) e, na aba **Áreas / Departamentos**, cadastre os setores reais da Metalúrgica GR (ex.: *Comercial / Vendas*, *Engenharia / Projetos*, *Produção / Corte e Dobra*, *Qualidade*, *Manutenção*, *Expedição / Logística*, *Administrativo*). Verifique se todas estão com status **Ativa** (pois elas alimentam automaticamente o campo *"Qual área deve avaliar essa proposta?"* no formulário público).

- [ ] **Passo 3 — Criação dos Usuários Gestores e Colaboradores:**  
  Ainda em **Administração**, clique na aba **Usuários e Permissões** → botão **`+ Novo Usuário`**. Cadastre os líderes de setor com o perfil **Gestor de Área** (vinculando cada gestor à sua respectiva área recém-criada) e cadastre os colaboradores com o perfil **Colaborador**. Faça um teste rápido de login em uma janela anônima com um usuário Gestor para validar o acesso.

- [ ] **Passo 4 — Revisão do Fluxo Padrão em *Mapeamento de Processos*:**  
  Acesse **Mapeamento de Processos** (`/fluxo-os`) no menu lateral. Verifique se o **Fluxo Padrão de OS (Pedido à Entrega)** com suas 4 etapas (*1. Pedido*, *2. Orçamento e desenho*, *3. Produção*, *4. Entrega*) aparece carregado. Clique em **Editar Fluxo** se desejar ajustar algum item do checklist à realidade da fábrica ou clique em **Imprimir / PDF** para testar a folha A4 de conferência.

- [ ] **Passo 5 — Teste de Envio Público via `/enviar` e Impressão do QR Code para o Chão de Fábrica:**  
  1. No topo da tela do sistema, clique no botão **QR Code do Formulário** e imprima os cartazes para os murais da fábrica (o QR Code já aponta automaticamente para `https://<seu-dominio>.vercel.app/enviar`).
  2. Escaneie o QR Code pelo celular (ou acesse `/enviar` diretamente sem estar logado), preencha um relato de teste selecionando uma das áreas cadastradas no Passo 2 e envie.
  3. Anote o número de protocolo exibido na tela de sucesso (ex.: `#0001`), clique em **Consultar protocolo** (`/consultar`) para validar o retorno público e, por fim, confirme no painel interno em **Relatos** (`/triagem`) que a proposta chegou pronta para análise do Gestor.

---

**Documento elaborado e revisado tecnicamente por:**  
**EXPA Consulting** — *Transformação Organizacional, Processos e Inovação Aplicada à Indústria*  
*Entregável Oficial de Infraestrutura e Implantação — Metalúrgica GR*

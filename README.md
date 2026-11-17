# GR Inovação — Sistema de Gestão de Inovação e Melhoria Contínua (Metalúrgica GR)

Aplicação web construída com **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS** e **Supabase** para gestão operacional de ideias de inovação, triagem de relatos por departamento, padronização do Fluxo da OS, priorização via Matriz GUT, Plano de Ação 5W2H, Painel de Indicadores (Cockpit) e Ranking de Premiações.

---

## 1. Variáveis de Ambiente (`.env.local` / Vercel)

Configure as seguintes variáveis no seu ambiente local ou no painel da Vercel (`Settings > Environment Variables`):

```env
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-publishable-ou-anon
SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role-secreta
```

---

## 2. Configuração do Banco de Dados (Supabase SQL Editor)

Execute os scripts localizados na pasta `supabase/` na seguinte ordem:

1. `supabase/schema.sql` — Criação das 6 tabelas base (`areas`, `usuarios`, `configuracao_formulario`, `acoes_kanban`, `submissoes`, `etapas_fluxo_os`) e índices.
2. `supabase/auth_trigger.sql` — Trigger automática `on_auth_user_created` e políticas de RLS.
3. `supabase/etapa3_updates.sql` — Suporte ao perfil `admin`, coluna `nome_identificado` e acesso público às rotas `/enviar` e `/consultar`.
4. `supabase/etapa4_updates.sql` — Colunas `justificativa_recusa` e `analisado_fluxo` em `submissoes`.
5. `supabase/etapa5_updates.sql` — Trigger de sincronização automática de status do Kanban com relatos vinculados e pontuação de inovação.

---

## 3. Execução Local e Build

```bash
npm install
npm run dev
```

Para validar tipagem e gerar o build de produção (Vercel):

```bash
npx tsc --noEmit
npm run build
```

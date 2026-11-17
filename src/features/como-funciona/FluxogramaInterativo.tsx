"use client";

import React, { useState } from "react";
import {
  QrCode,
  Inbox,
  Sliders,
  FolderKanban,
  Trophy,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  ShieldAlert,
  Cpu,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

interface EtapaGuia {
  id: number;
  codigo: string;
  titulo: string;
  subtitulo: string;
  papelLabel: string;
  icone: React.ComponentType<{ className?: string }>;
  passoAPasso: string[];
  regrasTravas: string[];
  automacoes: string[];
}

const ETAPAS_FLUXO: EtapaGuia[] = [
  {
    id: 1,
    codigo: "01",
    titulo: "Captação",
    subtitulo: "QR Code / Sistema",
    papelLabel: "Operação / Todos",
    icone: QrCode,
    passoAPasso: [
      "O colaborador acessa o formulário público pela leitura do QR Code (/enviar) ou utiliza o menu Nova Contribuição quando estiver autenticado.",
      "Seleciona o programa adequado entre Propostas de Melhorias ou Programa de Inovação.",
      "Preenche as 3 etapas guiadas pela barra de progresso, escolhe a área destino e define se deseja se identificar ou enviar anonimamente.",
      "Ao enviar a contribuição, o sistema exibe na tela o número de protocolo para acompanhamento em /consultar ou em Minhas Contribuições.",
    ],
    regrasTravas: [
      "Todos os campos marcados com asterisco (*) são obrigatórios antes de avançar para a próxima etapa.",
      "Ao optar por se identificar, os campos Nome Completo e Contato tornam-se obrigatórios.",
      "Caso o colaborador não saiba o setor responsável, pode selecionar 'Não sei / Preciso de orientação' para encaminhamento à triagem geral.",
    ],
    automacoes: [
      "Gera automaticamente o número sequencial de protocolo da contribuição.",
      "Registra o apontamento na coluna 'Sem ação' da tela Relatos e o direciona imediatamente para o gestor da área selecionada.",
    ],
  },
  {
    id: 2,
    codigo: "02",
    titulo: "Triagem",
    subtitulo: "Aba Relatos",
    papelLabel: "Gestor & Diretoria",
    icone: Inbox,
    passoAPasso: [
      "Acesse a tela Relatos no menu lateral. Novas contribuições chegam na coluna 'Sem ação'.",
      "Clique no card desejado para abrir o modal com todas as respostas preenchidas.",
      "Se a contribuição pertencer a outro departamento, utilize 'Transferir Área Responsável' e clique em 'Salvar Área'.",
      "Para iniciar o tratamento, vincule a contribuição a uma ação existente ou clique em '+ Criar Nova Ação no Kanban'.",
      "Caso não seja aplicável, clique em 'Recusar Relato' e registre a justificativa técnica.",
    ],
    regrasTravas: [
      "Visibilidade Modelo A: gestores visualizam exclusivamente as contribuições direcionadas à sua própria área.",
      "Não é possível recusar um relato sem informar a justificativa técnica.",
      "Contribuições repetidas sobre o mesmo tema devem ser vinculadas à mesma ação do Kanban para centralizar a execução.",
    ],
    automacoes: [
      "Ao vincular ou criar uma ação, o relato é movido automaticamente de 'Sem ação' para 'Com ação em andamento'.",
      "Ao transferir a área destino, o card deixa a fila do setor atual e passa a aparecer imediatamente para o gestor da nova área.",
    ],
  },
  {
    id: 3,
    codigo: "03",
    titulo: "Planejamento",
    subtitulo: "GUT & 5W2H",
    papelLabel: "Gestor & Diretoria",
    icone: Sliders,
    passoAPasso: [
      "Na tela Kanban, clique sobre o card da ação para abrir o modal de planejamento em 3 abas.",
      "Na aba 'Detalhes & Matriz GUT', defina o Responsável pela Execução e atribua notas de 1 a 5 para Gravidade, Urgência e Tendência.",
      "Na aba 'Plano 5W2H & Entrega', preencha O quê, Por quê, Onde, Quem, Como, Quanto custa e defina o Prazo de entrega.",
      "Quando precisar de avaliação de outro departamento, utilize a aba 'Parecer Técnico & Relatos'.",
    ],
    regrasTravas: [
      "Para avançar para a etapa Aprovado, é obrigatório definir o Responsável e preencher as 3 notas da Matriz GUT.",
      "Para avançar para Em Execução ou Em Verificação, é obrigatório preencher todos os campos do Plano 5W2H e o Prazo.",
      "Ao tentar arrastar um card com pendências, o sistema abre o modal automaticamente destacando os campos faltantes.",
    ],
    automacoes: [
      "Calcula automaticamente o score GUT (G × U × T) e ordena os cards da coluna da maior para a menor prioridade.",
      "Aplica a cor de criticidade correspondente no card (Baixa: 1–26, Média: 27–63, Crítica: 64–125).",
    ],
  },
  {
    id: 4,
    codigo: "04",
    titulo: "Execução",
    subtitulo: "Quadro Kanban",
    papelLabel: "Gestor & Diretoria",
    icone: FolderKanban,
    passoAPasso: [
      "Arraste e solte o card entre as colunas do quadro conforme o progresso da execução.",
      "Monitore o prazo no rodapé dos cards; ações com prazo vencido recebem destaque visual em vermelho.",
      "A Diretoria pode criar novas etapas intermediárias no quadro pelo botão '+ Nova Etapa' no topo do Kanban.",
    ],
    regrasTravas: [
      "Gestores visualizam e movimentam apenas ações vinculadas à sua área ou sob sua responsabilidade.",
      "Somente a Diretoria pode criar, editar ou excluir colunas do Kanban; colunas que possuem cards ativos não podem ser excluídas.",
    ],
    automacoes: [
      "Persiste a nova etapa no banco de dados imediatamente ao soltar o card na coluna de destino.",
      "Atualiza em tempo real os indicadores e alertas de prazo vencido no Painel Executivo.",
    ],
  },
  {
    id: 5,
    codigo: "05",
    titulo: "Encerramento",
    subtitulo: "Conclusão & Premiação",
    papelLabel: "Diretoria & Gestor",
    icone: Trophy,
    passoAPasso: [
      "Após validar a entrega, mova o card para a coluna final 'Concluído' (via drag-and-drop ou seletor de etapa no modal).",
      "Preencha o campo obrigatório 'Evidência / Resultado Obtido' na aba 'Plano 5W2H & Entrega'.",
      "Acompanhe os resultados consolidados no Painel Executivo e o ranking de pontuação na tela Premiações.",
    ],
    regrasTravas: [
      "Para concluir qualquer ação, é obrigatório registrar a Evidência / Resultado Obtido.",
      "Apenas contribuições identificadas acumulam pontos no Ranking de Premiações.",
    ],
    automacoes: [
      "Atualiza automaticamente todos os relatos vinculados à ação para o status 'Solucionado' (visível também em /consultar e Minhas Contribuições).",
      "Credita automaticamente a pontuação de reconhecimento no perfil do colaborador identificado.",
    ],
  },
];

export function FluxogramaInterativo() {
  const [etapaAtivaId, setEtapaAtivaId] = useState<number>(1);
  const [acordeoesAbertos, setAcordeoesAbertos] = useState<
    Record<string, boolean>
  >({
    passo: true,
    travas: false,
    automacoes: false,
  });

  const etapaSelecionada =
    ETAPAS_FLUXO.find((e) => e.id === etapaAtivaId) ?? ETAPAS_FLUXO[0];

  function toggleAcordeao(chave: string) {
    setAcordeoesAbertos((prev) => ({
      ...prev,
      [chave]: !prev[chave],
    }));
  }

  return (
    <div className="space-y-6">
      {/* Fluxograma Interativo Horizontal (5 Etapas Clicáveis) */}
      <section className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ETAPAS_FLUXO.map((etapa, idx) => {
            const Icon = etapa.icone;
            const isSelected = etapaAtivaId === etapa.id;

            return (
              <div key={etapa.id} className="relative flex items-stretch">
                <button
                  type="button"
                  onClick={() => setEtapaAtivaId(etapa.id)}
                  className={`w-full p-4 rounded-lg border text-left transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? "bg-[#526B60] text-white border-[#526B60] shadow-sm"
                      : "bg-white text-[#292D30] border-gray-200 hover:border-[#526B60]/60 hover:bg-[#F4F5F3]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 text-xs font-bold rounded ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-[#292D30] text-white"
                      }`}
                    >
                      Etapa {etapa.codigo}
                    </span>
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? "text-white" : "text-[#526B60]"
                      }`}
                    />
                  </div>

                  <div>
                    <p className="text-base font-bold leading-tight">
                      {etapa.titulo}
                    </p>
                    <p
                      className={`text-sm mt-0.5 ${
                        isSelected ? "text-white/85" : "text-[#5A6065]"
                      }`}
                    >
                      {etapa.subtitulo}
                    </p>
                  </div>

                  <div className="pt-1">
                    <span
                      className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded border ${
                        isSelected
                          ? "bg-white/15 border-white/30 text-white"
                          : "bg-[#F4F5F3] border-gray-200 text-[#5A6065]"
                      }`}
                    >
                      {etapa.papelLabel}
                    </span>
                  </div>
                </button>

                {idx < ETAPAS_FLUXO.length - 1 && (
                  <div className="hidden lg:flex items-center justify-center -mr-2.5 ml-0.5 z-10 text-gray-400 pointer-events-none">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Painel Detalhado da Etapa Selecionada */}
        <Card
          padding="none"
          className="overflow-hidden border-t-4 border-t-[#526B60]"
        >
          <div className="p-5 border-b border-gray-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 text-xs font-bold rounded bg-[#292D30] text-white">
                Etapa {etapaSelecionada.codigo}
              </span>
              <h2 className="text-lg font-bold text-[#292D30]">
                {etapaSelecionada.titulo} — {etapaSelecionada.subtitulo}
              </h2>
            </div>
            <Badge variant="success">{etapaSelecionada.papelLabel}</Badge>
          </div>

          <div className="p-5 space-y-3">
            {/* Sanfona 1: Passo a Passo na Tela (aberta por padrão) */}
            <div className="rounded-lg border border-gray-300 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAcordeao("passo")}
                className="w-full px-4 py-3.5 bg-[#F4F5F3] hover:bg-gray-200/70 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-base font-semibold text-[#292D30]">
                  <CheckCircle2 className="w-5 h-5 text-[#526B60] shrink-0" />
                  Passo a Passo na Tela
                </span>
                <span className="inline-flex items-center gap-2 shrink-0">
                  <span className="text-xs font-medium text-gray-600 hidden sm:inline">
                    {acordeoesAbertos.passo ? "Ocultar" : "Ver detalhes"}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-white border border-gray-300 flex items-center justify-center text-[#292D30]">
                    {acordeoesAbertos.passo ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </span>
              </button>

              {acordeoesAbertos.passo && (
                <div className="p-4 bg-white border-t border-gray-200 space-y-2.5">
                  {etapaSelecionada.passoAPasso.map((item, i) => (
                    <div
                      key={item}
                      className="flex items-start gap-3 p-3 rounded-md bg-[#F4F5F3]/60 border border-gray-200 text-sm text-[#292D30] leading-relaxed"
                    >
                      <span className="w-6 h-6 rounded-full bg-[#526B60] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sanfona 2: Regras e Travas do Sistema (fechada por padrão) */}
            <div className="rounded-lg border border-gray-300 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAcordeao("travas")}
                className="w-full px-4 py-3.5 bg-[#F4F5F3] hover:bg-gray-200/70 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-base font-semibold text-[#292D30]">
                  <ShieldAlert className="w-5 h-5 text-[#D49A42] shrink-0" />
                  Regras e Travas do Sistema
                </span>
                <span className="inline-flex items-center gap-2 shrink-0">
                  <span className="text-xs font-medium text-gray-600 hidden sm:inline">
                    {acordeoesAbertos.travas ? "Ocultar" : "Ver detalhes"}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-white border border-gray-300 flex items-center justify-center text-[#292D30]">
                    {acordeoesAbertos.travas ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </span>
              </button>

              {acordeoesAbertos.travas && (
                <div className="p-4 bg-white border-t border-gray-200 space-y-2.5">
                  {etapaSelecionada.regrasTravas.map((regra) => (
                    <div
                      key={regra}
                      className="flex items-start gap-3 p-3 rounded-md bg-[#FDF6EB] border border-[#D49A42]/35 text-sm text-[#292D30] leading-relaxed"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#D49A42] mt-2 shrink-0" />
                      <span>{regra}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sanfona 3: Automações do Sistema (fechada por padrão) */}
            <div className="rounded-lg border border-gray-300 overflow-hidden">
              <button
                type="button"
                onClick={() => toggleAcordeao("automacoes")}
                className="w-full px-4 py-3.5 bg-[#F4F5F3] hover:bg-gray-200/70 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors"
              >
                <span className="inline-flex items-center gap-2.5 text-base font-semibold text-[#292D30]">
                  <Cpu className="w-5 h-5 text-[#526B60] shrink-0" />
                  Automações do Sistema
                </span>
                <span className="inline-flex items-center gap-2 shrink-0">
                  <span className="text-xs font-medium text-gray-600 hidden sm:inline">
                    {acordeoesAbertos.automacoes ? "Ocultar" : "Ver detalhes"}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-white border border-gray-300 flex items-center justify-center text-[#292D30]">
                    {acordeoesAbertos.automacoes ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </span>
              </button>

              {acordeoesAbertos.automacoes && (
                <div className="p-4 bg-white border-t border-gray-200 space-y-2.5">
                  {etapaSelecionada.automacoes.map((auto) => (
                    <div
                      key={auto}
                      className="flex items-start gap-3 p-3 rounded-md bg-[#EAF0ED]/70 border border-[#526B60]/25 text-sm text-[#292D30] leading-relaxed"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#526B60] mt-2 shrink-0" />
                      <span>{auto}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}

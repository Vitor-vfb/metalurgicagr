"use client";

import React, { useState } from "react";
import {
  Calculator,
  BookOpen,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { getImpactoEsforcoBadgeConfig } from "@/features/kanban/kanban.utils";

const PILARES_GUT = [
  {
    sigla: "G",
    titulo: "G — Gravidade",
    pergunta: "Qual o tamanho do impacto se nada for feito?",
    escala: [
      {
        nota: 1,
        texto: "Sem gravidade (apenas desconforto leve).",
      },
      {
        nota: 2,
        texto: "Pouco grave (pequeno atraso ou retrabalho simples).",
      },
      {
        nota: 3,
        texto: "Grave (prejudica a produtividade ou gera desperdício recorrente).",
      },
      {
        nota: 4,
        texto:
          "Muito grave (risco de parada de linha, perda financeira alta ou defeito ao cliente).",
      },
      {
        nota: 5,
        texto:
          "Extremamente grave (risco iminente de acidente de trabalho, interdição ou parada total).",
      },
    ],
  },
  {
    sigla: "U",
    titulo: "U — Urgência",
    pergunta: "Quanto tempo temos antes que o problema estoure?",
    escala: [
      {
        nota: 1,
        texto: "Pode esperar (sem prazo definido, melhoria futura).",
      },
      {
        nota: 2,
        texto: "Pouco urgente (pode ser planejado para os próximos meses).",
      },
      {
        nota: 3,
        texto: "Urgente (precisa de atenção nas próximas semanas).",
      },
      {
        nota: 4,
        texto: "Muito urgente (precisa ser resolvido nos próximos dias).",
      },
      {
        nota: 5,
        texto: "Ação imediata (precisa ser atacado hoje/agora).",
      },
    ],
  },
  {
    sigla: "T",
    titulo: "T — Tendência",
    pergunta: "Se deixarmos como está, o problema piora?",
    escala: [
      {
        nota: 1,
        texto: "Não vai mudar (permanece estável ao longo do tempo).",
      },
      {
        nota: 2,
        texto: "Vai piorar a longo prazo (degradação lenta).",
      },
      {
        nota: 3,
        texto: "Vai piorar a médio prazo (tende a crescer nos próximos meses).",
      },
      {
        nota: 4,
        texto: "Vai piorar rapidamente (se agrava a cada semana/turno).",
      },
      {
        nota: 5,
        texto: "Vai piorar imediatamente (efeito bola de neve imediato).",
      },
    ],
  },
];

const FAIXAS_PRIORIDADE = [
  {
    titulo: "Baixa prioridade (1 a 26 pts)",
    badgeLabel: "Baixa prioridade",
    badgeClass: "bg-[#EAF0ED] text-[#526B60] border border-[#526B60]/30",
    descricao: "Entra no fluxo normal de planejamento.",
  },
  {
    titulo: "Média prioridade (27 a 63 pts)",
    badgeLabel: "Média prioridade",
    badgeClass: "bg-[#FDF6EB] text-[#D49A42] border border-[#D49A42]/30",
    descricao: "Requer programação no curto prazo.",
  },
  {
    titulo: "Prioridade crítica (64 a 125 pts)",
    badgeLabel: "Prioridade crítica",
    badgeClass: "bg-[#FBECEB] text-[#C64B45] border border-[#C64B45]/30",
    descricao: "Exige ação imediata e acompanhamento prioritário da gestão.",
  },
];

const BLOCO_5W = [
  {
    termo: "What",
    pergunta: "O quê será feito?",
    orientacao:
      'Define exatamente qual entrega ou melhoria será construída (evite verbos vagos como "ver" ou "analisar"; use ações concretas como "Instalar sensor" ou "Padronizar checklist").',
  },
  {
    termo: "Why",
    pergunta: "Por quê será feito?",
    orientacao:
      "Justifica o ganho esperado ou o problema raiz eliminado (redução de refugo, segurança NR-12, ganho de tempo ou economia).",
  },
  {
    termo: "Where",
    pergunta: "Onde será executado?",
    orientacao:
      "Indica o setor, linha de produção, célula ou máquina exata onde a ação acontece.",
  },
  {
    termo: "When",
    pergunta: "Quando / Prazo final?",
    orientacao:
      "Data limite realista para a entrega concluída (usada pelo sistema para controlar alertas de prazo verde, amarelo ou vermelho no Kanban).",
  },
  {
    termo: "Who",
    pergunta: "Quem participará?",
    orientacao:
      "Além do responsável principal da ação, lista os operadores, técnicos ou setores de apoio envolvidos na execução.",
  },
];

const BLOCO_2H = [
  {
    termo: "How",
    pergunta: "Como será executado?",
    orientacao:
      "Detalha o passo a passo operacional da implementação (etapas, testes, treinamento da equipe e validação).",
  },
  {
    termo: "How much",
    pergunta: "Quanto custa?",
    orientacao:
      "Estimativa financeira de materiais, peças, serviços externos ou horas de recurso interno necessários para concluir a ação.",
  },
];

export function GuiaGut5w2h() {
  const [abaGuia, setAbaGuia] = useState<"gut" | "impacto_esforco" | "5w2h">(
    "gut"
  );
  const [simG, setSimG] = useState<number>(4);
  const [simU, setSimU] = useState<number>(3);
  const [simT, setSimT] = useState<number>(3);
  const [simImpacto, setSimImpacto] = useState<number>(4);
  const [simEsforco, setSimEsforco] = useState<number>(2);

  const simIEBadge = getImpactoEsforcoBadgeConfig(simImpacto, simEsforco);

  const simScore = simG * simU * simT;
  const simBadge =
    simScore <= 26
      ? {
          label: `GUT ${simScore} — Prioridade Baixa`,
          bg: "bg-[#526B60] text-white",
        }
      : simScore <= 63
      ? {
          label: `GUT ${simScore} — Prioridade Média`,
          bg: "bg-[#D49A42] text-white",
        }
      : {
          label: `GUT ${simScore} — Prioridade Crítica`,
          bg: "bg-[#C64B45] text-white",
        };

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#292D30]">
            Guia rápido: Matriz GUT e plano 5W2H
          </h2>
          <p className="text-sm text-[#5A6065]">
            Referência para priorização e preenchimento correto das ações no Kanban
          </p>
        </div>

        <div className="inline-flex flex-wrap bg-white border border-gray-200 rounded-md p-1 self-start gap-1">
          <button
            type="button"
            onClick={() => setAbaGuia("gut")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded transition-colors cursor-pointer ${
              abaGuia === "gut"
                ? "bg-[#526B60] text-white"
                : "text-[#292D30] hover:bg-[#F4F5F3]"
            }`}
          >
            <Calculator className="w-4 h-4" />
            Tutorial e calculadora GUT
          </button>
          <button
            type="button"
            onClick={() => setAbaGuia("impacto_esforco")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded transition-colors cursor-pointer ${
              abaGuia === "impacto_esforco"
                ? "bg-[#526B60] text-white"
                : "text-[#292D30] hover:bg-[#F4F5F3]"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Matriz Impacto × Esforço
          </button>
          <button
            type="button"
            onClick={() => setAbaGuia("5w2h")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded transition-colors cursor-pointer ${
              abaGuia === "5w2h"
                ? "bg-[#526B60] text-white"
                : "text-[#292D30] hover:bg-[#F4F5F3]"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Dicionário do 5W2H
          </button>
        </div>
      </div>

      {abaGuia === "gut" ? (
        <div className="space-y-5">
          {/* Tutorial Completo da Matriz GUT */}
          <div className="bg-white border border-gray-300/85 shadow-sm rounded-2xl p-6 lg:p-8">
            {/* Cabeçalho do Tutorial */}
            <div className="space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-[#292D30]">
                  Como funciona a Matriz de Priorização GUT
                </h3>
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#526B60]/10 border border-[#526B60]/25 text-xs font-semibold text-[#526B60] self-start lg:self-auto">
                  Pontuação = Gravidade × Urgência × Tendência (1 a 125 pts)
                </span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                A Matriz GUT existe para evitar que as decisões da fábrica sejam
                tomadas apenas &ldquo;no grito&rdquo;. Com três notas simples de
                1 a 5, o sistema calcula automaticamente uma pontuação objetiva
                para ordenar o que deve ser atacado primeiro no Kanban.
              </p>
            </div>

            {/* Guia Passo a Passo dos 3 Pilares (G, U e T) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 my-6">
              {PILARES_GUT.map((pilar) => (
                <div
                  key={pilar.sigla}
                  className="bg-[#F8F9F8] border border-gray-200 rounded-xl p-5 flex flex-col gap-3"
                >
                  <div className="space-y-1">
                    <h4 className="text-base font-bold text-[#292D30]">
                      {pilar.titulo}
                    </h4>
                    <p className="text-sm font-semibold text-[#526B60]">
                      &ldquo;{pilar.pergunta}&rdquo;
                    </p>
                  </div>

                  <ul className="text-xs text-gray-700 space-y-2 pt-1">
                    {pilar.escala.map((item) => (
                      <li key={item.nota} className="leading-relaxed">
                        <span className="font-bold text-[#292D30]">
                          {item.nota}:
                        </span>{" "}
                        {item.texto}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Exemplo Prático Calculado */}
            <div className="bg-[#F4F5F3] border-l-4 border-[#526B60] rounded-r-xl p-4 mb-6 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#292D30]">
                <Lightbulb className="w-4 h-4 text-[#526B60] shrink-0" />
                <span>Exemplo prático na fábrica</span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                <span className="font-semibold text-[#292D30]">
                  &ldquo;Mangueira hidráulica com pequeno vazamento&rdquo;
                </span>{" "}
                → Gravidade <span className="font-bold">4</span> (risco de
                parada de linha) × Urgência <span className="font-bold">4</span>{" "}
                (precisa ser resolvido nos próximos dias) × Tendência{" "}
                <span className="font-bold">4</span> (se agrava a cada turno) ={" "}
                <span className="font-bold text-[#C64B45]">
                  64 pontos — Prioridade crítica
                </span>
                .
              </p>
            </div>

            {/* Faixas de Classificação do Sistema */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-[#292D30]">
                Faixas de classificação do sistema
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {FAIXAS_PRIORIDADE.map((faixa) => (
                  <div
                    key={faixa.titulo}
                    className="p-3.5 rounded-xl border border-gray-200 bg-[#F8F9F8] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${faixa.badgeClass}`}
                      >
                        {faixa.badgeLabel}
                      </span>
                      <span className="text-xs font-bold text-[#292D30]">
                        {faixa.titulo.match(/\(([^)]+)\)/)?.[1]}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {faixa.descricao}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Simulador Interativo GUT */}
          <Card padding="md" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-3">
              <span className="text-sm font-bold text-[#292D30]">
                Simulador interativo (G × U × T)
              </span>
              <span
                className={`px-3 py-1 text-sm font-bold rounded ${simBadge.bg}`}
              >
                {simBadge.label}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#292D30]">
                  Gravidade (G): {simG}
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSimG(n)}
                      className={`h-9 rounded border text-sm font-bold cursor-pointer ${
                        simG === n
                          ? "bg-[#292D30] text-white border-[#292D30]"
                          : "bg-[#F4F5F3] text-[#292D30] border-gray-200 hover:bg-gray-200/70"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#292D30]">
                  Urgência (U): {simU}
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSimU(n)}
                      className={`h-9 rounded border text-sm font-bold cursor-pointer ${
                        simU === n
                          ? "bg-[#292D30] text-white border-[#292D30]"
                          : "bg-[#F4F5F3] text-[#292D30] border-gray-200 hover:bg-gray-200/70"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#292D30]">
                  Tendência (T): {simT}
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSimT(n)}
                      className={`h-9 rounded border text-sm font-bold cursor-pointer ${
                        simT === n
                          ? "bg-[#292D30] text-white border-[#292D30]"
                          : "bg-[#F4F5F3] text-[#292D30] border-gray-200 hover:bg-gray-200/70"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>
      ) : abaGuia === "impacto_esforco" ? (
        <div className="space-y-5">
          {/* Tutorial Completo da Matriz Impacto × Esforço (Para Ideias de Inovação) */}
          <div className="bg-white border border-gray-300/85 shadow-sm rounded-2xl p-6 lg:p-8">
            <div className="space-y-3">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <h3 className="text-xl font-bold text-[#292D30]">
                  Matriz Impacto × Esforço (Para ideias de inovação)
                </h3>
                <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#526B60]/10 border border-[#526B60]/25 text-xs font-semibold text-[#526B60] self-start lg:self-auto">
                  Pontuação = Impacto × (6 − Esforço) (1 a 25 pts)
                </span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">
                Diferente de um problema operacional, uma ideia de inovação nem
                sempre tem &ldquo;urgência&rdquo; ou risco imediato. A matriz
                Impacto × Esforço ajuda a priorizar ideias comparando o valor
                potencial que ela gera contra a complexidade e o custo para
                colocá-la em prática.
              </p>
            </div>

            {/* Escala de 1 a 5 para Impacto e Esforço */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 my-6">
              <div className="bg-[#F8F9F8] border border-gray-200 rounded-xl p-5 space-y-3">
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-[#292D30]">
                    Impacto (Quanto maior, melhor)
                  </h4>
                  <p className="text-sm font-semibold text-[#526B60]">
                    &ldquo;Qual o tamanho do ganho para a fábrica ou cliente?&rdquo;
                  </p>
                </div>
                <ul className="text-xs text-gray-700 space-y-2 pt-1">
                  <li>
                    <span className="font-bold text-[#292D30]">1:</span> Ganho
                    pontual ou apenas conveniência local.
                  </li>
                  <li>
                    <span className="font-bold text-[#292D30]">2:</span>{" "}
                    Melhoria leve na organização ou agilidade de uma tarefa.
                  </li>
                  <li>
                    <span className="font-bold text-[#292D30]">3:</span> Ganho
                    moderado de produtividade, qualidade ou redução de custo.
                  </li>
                  <li>
                    <span className="font-bold text-[#292D30]">4:</span> Alto
                    impacto em economia, segurança ou satisfação do cliente.
                  </li>
                  <li>
                    <span className="font-bold text-[#292D30]">5:</span> Ganho
                    transformador ou nova oportunidade estratégica de negócio.
                  </li>
                </ul>
              </div>

              <div className="bg-[#F8F9F8] border border-gray-200 rounded-xl p-5 space-y-3">
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-[#292D30]">
                    Esforço (Quanto menor, melhor)
                  </h4>
                  <p className="text-sm font-semibold text-[#526B60]">
                    &ldquo;Quanto tempo, custo e complexidade exige para executar?&rdquo;
                  </p>
                </div>
                <ul className="text-xs text-gray-700 space-y-2 pt-1">
                  <li>
                    <span className="font-bold text-[#292D30]">1:</span> Muito
                    simples (implementação em dias, sem custo relevante).
                  </li>
                  <li>
                    <span className="font-bold text-[#292D30]">2:</span> Baixo
                    esforço (poucas horas de equipe e recurso interno).
                  </li>
                  <li>
                    <span className="font-bold text-[#292D30]">3:</span> Esforço
                    moderado (envolve mais de um setor ou pequeno orçamento).
                  </li>
                  <li>
                    <span className="font-bold text-[#292D30]">4:</span> Alto
                    esforço (projeto de semanas, compra de peça ou sistema).
                  </li>
                  <li>
                    <span className="font-bold text-[#292D30]">5:</span>{" "}
                    Complexidade extrema (alto investimento e longo prazo).
                  </li>
                </ul>
              </div>
            </div>

            {/* Quadro Visual dos 4 Quadrantes de Decisão */}
            <div className="space-y-3 mb-6">
              <h4 className="text-sm font-bold text-[#292D30]">
                Os 4 quadrantes de decisão
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl border border-gray-200 bg-[#F8F9F8] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-600 text-white">
                      Vitórias rápidas
                    </span>
                    <span className="text-xs font-bold text-[#292D30]">
                      Impacto ≥ 4 e Esforço ≤ 2
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Prioridade máxima: alto retorno com execução rápida. Faça
                    primeiro.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-gray-200 bg-[#F8F9F8] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-500 text-white">
                      Projetos estratégicos
                    </span>
                    <span className="text-xs font-bold text-[#292D30]">
                      Impacto ≥ 4 e Esforço ≥ 3
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Grande potencial de ganho, mas exige planejamento, orçamento e
                    cronograma estruturado.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-gray-200 bg-[#F8F9F8] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-600 text-white">
                      Ganhos incrementais
                    </span>
                    <span className="text-xs font-bold text-[#292D30]">
                      Impacto ≤ 3 e Esforço ≤ 2
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Boas melhorias de rotina que podem ser encaixadas entre
                    tarefas maiores.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-gray-200 bg-[#F8F9F8] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-gray-200 text-gray-700 border border-gray-300">
                      Baixa atratividade
                    </span>
                    <span className="text-xs font-bold text-[#292D30]">
                      Impacto ≤ 3 e Esforço ≥ 3
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Muito esforço para pouco retorno; reavalie o escopo antes de
                    aprovar.
                  </p>
                </div>
              </div>
            </div>

            {/* Exemplo Prático */}
            <div className="bg-[#F4F5F3] border-l-4 border-[#526B60] rounded-r-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#292D30]">
                <Lightbulb className="w-4 h-4 text-[#526B60] shrink-0" />
                <span>Exemplo prático na indústria</span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">
                <span className="font-semibold text-[#292D30]">
                  &ldquo;Painel digital simples de controle de sobras na linha de
                  corte&rdquo;
                </span>{" "}
                → Impacto <span className="font-bold">5</span> (reduz
                desperdício de chapa) e Esforço{" "}
                <span className="font-bold">2</span> (implementação rápida com
                equipe interna) →{" "}
                <span className="font-bold text-emerald-700">
                  Vitória rápida · I5/E2 (20/25 pts)
                </span>
                .
              </p>
            </div>
          </div>

          {/* Simulador Interativo Impacto × Esforço */}
          <Card padding="md" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-3">
              <span className="text-sm font-bold text-[#292D30]">
                Simulador interativo (Impacto × Esforço)
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-600">
                  {simIEBadge.prioridadeTexto}
                </span>
                <span
                  className={`px-3 py-1 text-xs font-bold rounded border ${simIEBadge.className}`}
                >
                  {simIEBadge.label}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#292D30]">
                  Impacto (I): {simImpacto}
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSimImpacto(n)}
                      className={`h-9 rounded border text-sm font-bold cursor-pointer ${
                        simImpacto === n
                          ? "bg-[#292D30] text-white border-[#292D30]"
                          : "bg-[#F4F5F3] text-[#292D30] border-gray-200 hover:bg-gray-200/70"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-[#292D30]">
                  Esforço (E): {simEsforco}
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSimEsforco(n)}
                      className={`h-9 rounded border text-sm font-bold cursor-pointer ${
                        simEsforco === n
                          ? "bg-[#292D30] text-white border-[#292D30]"
                          : "bg-[#F4F5F3] text-[#292D30] border-gray-200 hover:bg-gray-200/70"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <div className="bg-white border border-gray-300/85 shadow-sm rounded-2xl p-6 lg:p-8">
          {/* Cabeçalho do Tutorial 5W2H */}
          <div className="space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <h3 className="text-xl font-bold text-[#292D30]">
                Como estruturar um Plano de Ação 5W2H
              </h3>
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#526B60]/10 border border-[#526B60]/25 text-xs font-semibold text-[#526B60] self-start lg:self-auto">
                5 Perguntas (W) + 2 Definições de Execução (H)
              </span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              O 5W2H transforma uma ideia ou problema priorizado no Kanban em um
              plano executável sem pontas soltas, deixando claro quem faz, como
              faz, quanto custa e até quando entrega.
            </p>
          </div>

          {/* Bloco 1 — Os 5W (Escopo e Responsabilidade) */}
          <div className="mt-6 space-y-2">
            <h4 className="text-sm font-bold text-[#292D30]">
              Os 5W — Escopo e responsabilidade
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 my-6">
              {BLOCO_5W.map((item) => (
                <div
                  key={item.termo}
                  className="bg-[#F8F9F8] border border-gray-200 rounded-xl p-4 space-y-1.5"
                >
                  <p className="text-base font-bold text-[#292D30]">
                    {item.termo}
                  </p>
                  <p className="text-sm font-semibold text-[#526B60]">
                    {item.pergunta}
                  </p>
                  <p className="text-xs text-gray-700 leading-relaxed pt-1">
                    {item.orientacao}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Bloco 2 — Os 2H (Execução e Investimento) */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-[#292D30]">
              Os 2H — Execução e investimento
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {BLOCO_2H.map((item) => (
                <div
                  key={item.termo}
                  className="bg-[#F4F5F3] border border-gray-200 rounded-xl p-5 space-y-1.5"
                >
                  <p className="text-base font-bold text-[#292D30]">
                    {item.termo}
                  </p>
                  <p className="text-sm font-semibold text-[#526B60]">
                    {item.pergunta}
                  </p>
                  <p className="text-xs text-gray-700 leading-relaxed pt-1">
                    {item.orientacao}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Exemplo Prático */}
          <div className="bg-[#F4F5F3] border-l-4 border-[#526B60] rounded-r-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#292D30]">
              <Lightbulb className="w-4 h-4 text-[#526B60] shrink-0" />
              <span>Exemplo prático na fábrica</span>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">
              <span className="font-semibold text-[#292D30]">What:</span>{" "}
              Substituir mangueira hidráulica e instalar abraçadeira reforçada •{" "}
              <span className="font-semibold text-[#292D30]">Why:</span> Evitar
              parada de linha e vazamento de óleo •{" "}
              <span className="font-semibold text-[#292D30]">Where:</span>{" "}
              Prensa 02 (Corte) •{" "}
              <span className="font-semibold text-[#292D30]">When:</span> Até
              sexta-feira •{" "}
              <span className="font-semibold text-[#292D30]">Who:</span>{" "}
              Manutenção + Operador líder •{" "}
              <span className="font-semibold text-[#292D30]">How:</span>{" "}
              Bloquear energia, trocar mangueira, testar pressão e validar
              checklist •{" "}
              <span className="font-semibold text-[#292D30]">How much:</span>{" "}
              R$ 320,00 (peça em estoque).
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

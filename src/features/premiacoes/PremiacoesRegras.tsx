"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Lightbulb,
  CheckCircle2,
  Users,
  Trophy,
  Wrench,
  Settings,
  ChevronDown,
} from "lucide-react";
import type { AcaoKanban } from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatCodigoAcao } from "@/features/kanban/kanban.utils";
import type { ModoPeriodoRanking } from "./PremiacoesRanking";

export interface RegrasPontuacao {
  pontosIdeiaEnviada: number;
  pontosAcaoSolucionada: number;
}

interface PremiacoesRegrasProps {
  loading: boolean;
  totalIdeias: number;
  totalAcoesConcluidas: number;
  totalPontuados: number;
  regras: RegrasPontuacao;
  podeEditarRegras: boolean;
  onSaveRegras: (novasRegras: RegrasPontuacao) => void;
}

export function PremiacoesRegras({
  loading,
  totalIdeias,
  totalAcoesConcluidas,
  totalPontuados,
  regras,
  podeEditarRegras,
  onSaveRegras,
}: PremiacoesRegrasProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [inputIdeia, setInputIdeia] = useState(regras.pontosIdeiaEnviada);
  const [inputSolucionada, setInputSolucionada] = useState(
    regras.pontosAcaoSolucionada
  );

  useEffect(() => {
    if (modalOpen) {
      setInputIdeia(regras.pontosIdeiaEnviada);
      setInputSolucionada(regras.pontosAcaoSolucionada);
    }
  }, [modalOpen, regras]);

  function handleSubmitRegras(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSaveRegras({
      pontosIdeiaEnviada: Math.max(0, Number(inputIdeia) || 0),
      pontosAcaoSolucionada: Math.max(0, Number(inputSolucionada) || 0),
    });
    setModalOpen(false);
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#292D30]">
            Premiações e Reconhecimento
          </h1>
          <p className="text-sm text-gray-600 mt-0.5">
            Ranking em tempo real de ideias de inovação e melhorias concluídas
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg px-3.5 py-2 flex items-center gap-3 text-sm text-gray-600 self-start lg:self-auto">
          <span>
            Envio:{" "}
            <strong className="text-[#292D30]">
              +{regras.pontosIdeiaEnviada} pts
            </strong>{" "}
            • Solução:{" "}
            <strong className="text-[#526B60]">
              +{regras.pontosAcaoSolucionada} pts
            </strong>
          </span>
          <span className="h-4 w-px bg-gray-200" />
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#526B60] hover:text-[#292D30] transition-colors cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
            Regras
          </button>
        </div>
      </div>

      {/* KPIs do Programa de Premiação */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card
          padding="sm"
          className="bg-white border border-gray-300/85 shadow-sm rounded-xl space-y-2 border-t-4 border-t-[#292D30]"
        >
          <div className="flex items-center justify-between text-gray-600">
            <span className="text-xs font-bold tracking-wide">
              Ideias de inovação enviadas
            </span>
            <Lightbulb className="w-4 h-4 text-[#292D30]" />
          </div>
          <p className="text-3xl font-extrabold text-[#292D30]">
            {loading ? "—" : totalIdeias}
          </p>
        </Card>

        <Card
          padding="sm"
          className="bg-white border border-gray-300/85 shadow-sm rounded-xl space-y-2 border-t-4 border-t-[#526B60]"
        >
          <div className="flex items-center justify-between text-gray-600">
            <span className="text-xs font-bold tracking-wide">
              Ações e ideias concluídas
            </span>
            <CheckCircle2 className="w-4 h-4 text-[#526B60]" />
          </div>
          <p className="text-3xl font-extrabold text-[#526B60]">
            {loading ? "—" : totalAcoesConcluidas}
          </p>
        </Card>

        <Card
          padding="sm"
          className="bg-white border border-gray-300/85 shadow-sm rounded-xl space-y-2 border-t-4 border-t-[#D49A42]"
        >
          <div className="flex items-center justify-between text-gray-600">
            <span className="text-xs font-bold tracking-wide">
              Colaboradores pontuados
            </span>
            <Users className="w-4 h-4 text-[#D49A42]" />
          </div>
          <p className="text-3xl font-extrabold text-[#292D30]">
            {loading ? "—" : totalPontuados}
          </p>
        </Card>
      </div>

      {/* Modal de Regras de Pontuação */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidth="lg"
        title={
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#526B60]" />
            <h2 className="text-lg font-bold text-[#292D30]">
              Regras de Pontuação
            </h2>
          </div>
        }
      >
        <div className="space-y-4">
          {/* Bloco 1: Explicação */}
          <div className="bg-[#F4F5F3] border border-gray-200 rounded-xl p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-[#292D30]">
              Como funciona o cálculo
            </h3>
            <ul className="space-y-2 text-sm text-gray-700 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 rounded-full bg-[#526B60] mt-2 shrink-0" />
                <span>
                  <strong>Contribuição identificada enviada:</strong> Todo
                  colaborador que se identificar ao enviar uma ideia recebe
                  automaticamente{" "}
                  <strong>+{regras.pontosIdeiaEnviada} pts</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-2 h-2 rounded-full bg-[#526B60] mt-2 shrink-0" />
                <span>
                  <strong>Ação implementada / solucionada:</strong> Quando a
                  contribuição vinculada a uma ação no Kanban é concluída, o
                  autor identificado recebe{" "}
                  <strong>+{regras.pontosAcaoSolucionada} pts</strong>{" "}
                  adicionais.
                </span>
              </li>
            </ul>
          </div>

          {/* Bloco 2: Edição Alinhada */}
          <form onSubmit={handleSubmitRegras}>
            <div className="grid grid-cols-2 gap-4 items-end mt-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                  Pts por Envio
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={!podeEditarRegras}
                  value={inputIdeia}
                  onChange={(e) => setInputIdeia(Number(e.target.value))}
                  className="w-full h-11 px-3.5 text-base font-bold text-[#292D30] bg-white rounded-lg border border-gray-300 focus:outline-none focus:border-[#526B60] disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                  Pts por Solução
                </label>
                <input
                  type="number"
                  min={0}
                  disabled={!podeEditarRegras}
                  value={inputSolucionada}
                  onChange={(e) => setInputSolucionada(Number(e.target.value))}
                  className="w-full h-11 px-3.5 text-base font-bold text-[#292D30] bg-white rounded-lg border border-gray-300 focus:outline-none focus:border-[#526B60] disabled:bg-gray-100"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 mt-4 border-t border-gray-200">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setModalOpen(false)}
              >
                Cancelar
              </Button>
              {podeEditarRegras && (
                <Button type="submit" variant="primary" size="sm">
                  Salvar Regras
                </Button>
              )}
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}

export interface AcaoConcluidaHistoricoItem {
  acao: AcaoKanban;
  idealizadores: string[];
  responsavelSolucao: string | null;
}

interface PeriodoOption {
  value: string;
  label: string;
}

interface PremiacoesHistoricoProps {
  itensHistorico: AcaoConcluidaHistoricoItem[];
  mesesDisponiveis: PeriodoOption[];
  anosDisponiveis: string[];
  mesAtualKey: string;
  anoAtualStr: string;
}

export function PremiacoesHistorico({
  itensHistorico,
  mesesDisponiveis,
  anosDisponiveis,
  mesAtualKey,
  anoAtualStr,
}: PremiacoesHistoricoProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [modoPeriodo, setModoPeriodo] = useState<ModoPeriodoRanking>("geral");
  const [mesSelecionado, setMesSelecionado] = useState<string>(mesAtualKey);
  const [anoSelecionado, setAnoSelecionado] = useState<string>(anoAtualStr);

  const itensFiltrados = useMemo(() => {
    if (modoPeriodo === "geral") return itensHistorico;
    return itensHistorico.filter(({ acao }) => {
      const d = new Date(acao.updated_at);
      if (modoPeriodo === "mensal") {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
          2,
          "0"
        )}`;
        return key === mesSelecionado;
      }
      return String(d.getFullYear()) === anoSelecionado;
    });
  }, [itensHistorico, modoPeriodo, mesSelecionado, anoSelecionado]);

  return (
    <Card
      padding="none"
      className="overflow-hidden bg-white border border-gray-300/85 shadow-sm rounded-xl"
    >
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        className="w-full flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-6 py-4 cursor-pointer hover:bg-gray-50/80 transition-colors select-none"
      >
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-lg font-bold text-[#292D30]">
              Histórico de Ações e Inovações Concluídas
            </h2>
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#F4F5F3] text-[#292D30] border border-gray-200">
              {itensFiltrados.length}
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-0.5">
            Entregas validadas com evidência de conclusão no Kanban
          </p>
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-3">
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center"
          >
            <div className="inline-flex bg-[#F4F5F3] border border-gray-200 rounded-md p-1">
              {(
                [
                  { id: "mensal", label: "Mensal" },
                  { id: "anual", label: "Anual" },
                  { id: "geral", label: "Geral" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setModoPeriodo(opt.id)}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                    modoPeriodo === opt.id
                      ? "bg-[#526B60] text-white"
                      : "text-[#292D30] hover:bg-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div
              className={`transition-all duration-300 ease-out overflow-hidden ${
                modoPeriodo === "geral"
                  ? "max-w-0 opacity-0 scale-95 pointer-events-none"
                  : "max-w-[200px] opacity-100 scale-100 ml-2"
              }`}
            >
              {modoPeriodo === "anual" ? (
                <select
                  value={anoSelecionado}
                  onChange={(e) => setAnoSelecionado(e.target.value)}
                  className="h-9 px-3 text-xs bg-white text-[#292D30] border border-gray-300 rounded-md focus:outline-none focus:border-[#526B60]"
                >
                  {anosDisponiveis.map((ano) => (
                    <option key={ano} value={ano}>
                      {ano}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={mesSelecionado}
                  onChange={(e) => setMesSelecionado(e.target.value)}
                  className="h-9 px-3 text-xs bg-white text-[#292D30] border border-gray-300 rounded-md focus:outline-none focus:border-[#526B60]"
                >
                  {mesesDisponiveis.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <ChevronDown
            className={`w-5 h-5 text-gray-500 transition-transform duration-200 shrink-0 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {isOpen && (
        <div className="border-t border-gray-200">
          {itensFiltrados.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">
              {modoPeriodo === "geral"
                ? "Nenhuma ação concluída até o momento."
                : "Nenhuma entrega concluída encontrada para o período selecionado."}
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {itensFiltrados.map(
                ({ acao, idealizadores, responsavelSolucao }) => (
                  <div
                    key={acao.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 hover:bg-[#F4F5F3]/50 transition-colors"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 text-xs font-bold rounded bg-[#292D30] text-white">
                          {formatCodigoAcao(acao.codigo)}
                        </span>
                        <span className="text-sm font-bold text-[#292D30]">
                          {acao.titulo}
                        </span>
                        <Badge variant="success">
                          {acao.tipo === "inovacao"
                            ? "Inovação"
                            : "Melhoria de Processo"}
                        </Badge>
                      </div>

                      {acao.evidencia_conclusao && (
                        <p className="text-sm text-gray-600 leading-relaxed">
                          <strong className="text-[#292D30]">Evidência:</strong>{" "}
                          {acao.evidencia_conclusao}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#526B60]/10 text-[#526B60]">
                          <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Idealizador(a):{" "}
                            <strong>
                              {idealizadores.length > 0
                                ? idealizadores.join(", ")
                                : "Envio anônimo"}
                            </strong>
                          </span>
                        </span>

                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-[#292D30] border border-gray-200">
                          <Wrench className="w-3.5 h-3.5 shrink-0 text-gray-600" />
                          <span>
                            Responsável pela solução:{" "}
                            <strong>
                              {responsavelSolucao ?? "Não atribuído"}
                            </strong>
                          </span>
                        </span>
                      </div>
                    </div>

                    <span className="text-xs font-medium text-gray-500 shrink-0">
                      Concluída em{" "}
                      {new Date(acao.updated_at).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

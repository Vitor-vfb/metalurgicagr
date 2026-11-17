"use client";

import React from "react";
import { Trophy } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export type ModoPeriodoRanking = "mensal" | "anual" | "geral";

export interface RankingEntry {
  key: string;
  usuarioId: string | null;
  nome: string;
  setor: string;
  ideiasEnviadas: number;
  problemasEnviados: number;
  solucionados: number;
  pontosTotal: number;
}

interface PeriodoOption {
  value: string;
  label: string;
}

interface PremiacoesRankingProps {
  loading: boolean;
  ranking: RankingEntry[];
  modoPeriodo: ModoPeriodoRanking;
  onChangeModoPeriodo: (modo: ModoPeriodoRanking) => void;
  mesSelecionado: string;
  onChangeMesSelecionado: (mes: string) => void;
  mesesDisponiveis: PeriodoOption[];
  anoSelecionado: string;
  onChangeAnoSelecionado: (ano: string) => void;
  anosDisponiveis: string[];
}

export function PremiacoesRanking({
  loading,
  ranking,
  modoPeriodo,
  onChangeModoPeriodo,
  mesSelecionado,
  onChangeMesSelecionado,
  mesesDisponiveis,
  anoSelecionado,
  onChangeAnoSelecionado,
  anosDisponiveis,
}: PremiacoesRankingProps) {
  return (
    <Card
      padding="none"
      className="overflow-hidden bg-white border border-gray-300/85 shadow-sm rounded-xl"
    >
      <div className="p-5 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Trophy className="w-5 h-5 text-[#D49A42]" />
          <div>
            <h2 className="text-lg font-bold text-[#292D30]">
              Ranking de Inovação
            </h2>
            <p className="text-sm text-gray-600">
              Classificação por contribuições identificadas e entregas validadas
            </p>
          </div>
        </div>

        <div className="flex items-center">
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
                onClick={() => onChangeModoPeriodo(opt.id)}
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
                onChange={(e) => onChangeAnoSelecionado(e.target.value)}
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
                onChange={(e) => onChangeMesSelecionado(e.target.value)}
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
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-gray-500">
          Calculando ranking...
        </div>
      ) : ranking.length === 0 ? (
        <div className="p-10 text-center text-sm text-gray-500">
          {modoPeriodo === "geral"
            ? "Nenhuma contribuição identificada ou pontuação registrada até o momento."
            : "Nenhuma pontuação identificada registrada para o período selecionado."}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 bg-[#F4F5F3]/70">
                <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500 w-20">
                  Posição
                </th>
                <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                  Colaborador
                </th>
                <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                  Setor
                </th>
                <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-center">
                  Ideias Enviadas
                </th>
                <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-center">
                  Solucionadas
                </th>
                <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-right">
                  Pontuação
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {ranking.map((item, idx) => {
                const pos = idx + 1;

                return (
                  <tr
                    key={item.key}
                    className="hover:bg-[#F4F5F3]/50 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-xs font-bold ${
                          pos === 1
                            ? "bg-[#D49A42] text-white"
                            : pos === 2
                            ? "bg-[#292D30] text-white"
                            : pos === 3
                            ? "bg-[#526B60] text-white"
                            : "bg-[#F4F5F3] text-gray-600 border border-gray-200"
                        }`}
                      >
                        {pos}º
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-base font-bold text-[#292D30]">
                      {item.nome}
                    </td>
                    <td className="py-3.5 px-4 text-sm text-gray-600">
                      {item.setor}
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold text-[#292D30]">
                      {item.ideiasEnviadas}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <Badge
                        variant={item.solucionados > 0 ? "success" : "neutral"}
                      >
                        {item.solucionados}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="text-base font-extrabold text-[#526B60]">
                        {item.pontosTotal} pts
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

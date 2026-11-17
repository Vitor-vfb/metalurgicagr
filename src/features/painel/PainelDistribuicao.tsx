"use client";

import React, { useState, useMemo } from "react";
import { Card } from "@/components/ui/Card";
import { formatSentenceCase } from "./painel.utils";

export interface SituacaoRelatoItem {
  label: string;
  count: number;
  color: string;
}

export interface DistribuicaoEtapaItem {
  slug: string;
  titulo: string;
  cor: string;
  count: number;
}

export interface SaudeAreaItem {
  id: string;
  nome: string;
  pendentes: number;
  atrasadas: number;
  concluidas: number;
  total: number;
}

type SaudeOrdem = "atrasadas" | "pendentes" | "az";

interface PainelDistribuicaoProps {
  totalRelatos: number;
  totalAcoes: number;
  situacaoRelatos: SituacaoRelatoItem[];
  distribuicaoEtapas: DistribuicaoEtapaItem[];
  saudePorArea: SaudeAreaItem[];
}

export function PainelDistribuicao({
  totalRelatos,
  totalAcoes,
  situacaoRelatos,
  distribuicaoEtapas,
  saudePorArea,
}: PainelDistribuicaoProps) {
  const [saudeOrdem, setSaudeOrdem] = useState<SaudeOrdem>("atrasadas");

  const saudeOrdenada = useMemo(() => {
    const copia = [...saudePorArea];
    if (saudeOrdem === "az") {
      return copia.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    }
    if (saudeOrdem === "pendentes") {
      return copia.sort((a, b) => b.pendentes - a.pendentes);
    }
    return copia.sort(
      (a, b) => b.atrasadas - a.atrasadas || b.pendentes - a.pendentes
    );
  }, [saudePorArea, saudeOrdem]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* 3.1. Situação dos Relatos */}
      <Card
        padding="md"
        className="h-[375px] flex flex-col space-y-3 overflow-x-hidden bg-white border border-gray-300/85 shadow-sm rounded-xl"
      >
        <div className="shrink-0 flex items-center justify-between gap-2 border-b border-borda pb-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#292D30] truncate">
              Situação dos Relatos
            </h2>
            <p className="text-xs text-gray-500 truncate">
              Status atual na triagem
            </p>
          </div>
          <span className="text-xs font-bold text-[#292D30] bg-[#F4F5F3] px-2.5 py-1 rounded border border-gray-200 shrink-0">
            {totalRelatos}
          </span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1 space-y-2.5">
          {situacaoRelatos.map((item) => {
            const pct =
              totalRelatos > 0
                ? Math.round((item.count / totalRelatos) * 100)
                : 0;
            return (
              <div
                key={item.label}
                title={`${item.label}: ${item.count} relato(s) (${pct}%)`}
                className="space-y-1.5 px-2 py-1.5 rounded-lg hover:bg-[#F4F5F3] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-sm font-medium text-[#292D30] min-w-0 truncate">
                    {item.label}
                  </span>
                  <span className="font-semibold text-[#292D30] shrink-0">
                    {item.count}{" "}
                    <span className="text-gray-500 font-normal">({pct}%)</span>
                  </span>
                </div>
                <div className="w-full h-2.5 bg-gray-200/80 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 3.2. Etapas do Kanban (Dinâmicas) */}
      <Card
        padding="md"
        className="h-[375px] flex flex-col space-y-3 overflow-x-hidden bg-white border border-gray-300/85 shadow-sm rounded-xl"
      >
        <div className="shrink-0 flex items-center justify-between gap-2 border-b border-borda pb-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#292D30] truncate">
              Etapas do Kanban
            </h2>
            <p className="text-xs text-gray-500 truncate">
              Distribuição por coluna
            </p>
          </div>
          <span className="text-xs font-bold text-[#292D30] bg-[#F4F5F3] px-2.5 py-1 rounded border border-gray-200 shrink-0">
            {totalAcoes}
          </span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1 space-y-2.5">
          {distribuicaoEtapas.map((etapa) => {
            const pct =
              totalAcoes > 0
                ? Math.round((etapa.count / totalAcoes) * 100)
                : 0;
            return (
              <div
                key={etapa.slug}
                title={`${etapa.titulo}: ${etapa.count} ação(ões) (${pct}%)`}
                className="space-y-1.5 px-2 py-1.5 rounded-lg hover:bg-[#F4F5F3] transition-colors"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-sm font-medium text-[#292D30] min-w-0 truncate">
                    {formatSentenceCase(etapa.titulo)}
                  </span>
                  <span className="font-semibold text-[#292D30] shrink-0">
                    {etapa.count}{" "}
                    <span className="text-gray-500 font-normal">({pct}%)</span>
                  </span>
                </div>
                <div className="w-full h-2.5 bg-gray-200/80 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: etapa.cor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 3.3. Saúde por Área */}
      <Card
        padding="md"
        className="h-[375px] flex flex-col space-y-3 overflow-x-hidden bg-white border border-gray-300/85 shadow-sm rounded-xl"
      >
        <div className="shrink-0 flex flex-col gap-2 border-b border-borda pb-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#292D30] truncate">
                Saúde por Área
              </h2>
              <p className="text-xs text-gray-500 truncate">
                Pendentes • Atrasadas • Concluídas
              </p>
            </div>
          </div>

          <div className="inline-flex bg-[#F4F5F3] border border-gray-200 rounded-md p-0.5 self-start">
            {(
              [
                { id: "atrasadas", label: "Mais Atrasadas" },
                { id: "pendentes", label: "Mais Pendentes" },
                { id: "az", label: "A–Z" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSaudeOrdem(opt.id)}
                className={`px-2 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                  saudeOrdem === opt.id
                    ? "bg-[#526B60] text-white"
                    : "text-[#292D30] hover:bg-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {saudeOrdenada.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
            Nenhuma área cadastrada
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1 divide-y divide-gray-200/70 space-y-0.5">
            {saudeOrdenada.map((area) => (
              <div
                key={area.id}
                title={`${area.nome} — Pendentes: ${area.pendentes} | Atrasadas: ${area.atrasadas} | Concluídas: ${area.concluidas}`}
                className="px-2 py-2 rounded-lg hover:bg-[#F4F5F3] transition-colors flex items-center justify-between gap-3"
              >
                <span className="text-sm font-medium text-[#292D30] min-w-0 truncate">
                  {area.nome}
                </span>
                <div className="flex items-center gap-1.5 shrink-0 text-xs font-semibold">
                  <span
                    title="Pendentes (Sem ação)"
                    className="min-w-[28px] text-center px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200"
                  >
                    {area.pendentes}
                  </span>
                  <span
                    title="Atrasadas"
                    className="min-w-[28px] text-center px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200"
                  >
                    {area.atrasadas}
                  </span>
                  <span
                    title="Concluídas"
                    className="min-w-[28px] text-center px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200"
                  >
                    {area.concluidas}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

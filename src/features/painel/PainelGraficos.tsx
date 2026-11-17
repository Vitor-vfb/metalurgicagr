"use client";

import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { formatSentenceCase } from "./painel.utils";

export interface EvolucaoMensalItem {
  key: string;
  label: string;
  fullLabel: string;
  recebidos: number;
  concluidos: number;
}

export interface AssuntoParetoItem {
  nome: string;
  count: number;
  pct: number;
}

interface PainelGraficosProps {
  evolucaoMensal12: EvolucaoMensalItem[];
  principaisAssuntosTodos: AssuntoParetoItem[];
  totalRelatos: number;
}

export function PainelGraficos({
  evolucaoMensal12,
  principaisAssuntosTodos,
  totalRelatos,
}: PainelGraficosProps) {
  const [janelaMeses, setJanelaMeses] = useState<"6m" | "12m">("6m");
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);
  const [mostrarTodosAssuntos, setMostrarTodosAssuntos] = useState(false);

  const mesesVisiveis =
    janelaMeses === "6m" ? evolucaoMensal12.slice(-6) : evolucaoMensal12;

  const maxEvolucao = Math.max(
    mesesVisiveis.reduce(
      (max, m) => Math.max(max, m.recebidos, m.concluidos),
      0
    ),
    1
  );

  const assuntosVisiveis = mostrarTodosAssuntos
    ? principaisAssuntosTodos
    : principaisAssuntosTodos.slice(0, 5);

  const hoveredMes =
    hoveredMonthIdx !== null ? mesesVisiveis[hoveredMonthIdx] ?? null : null;

  const colWidth = 600 / mesesVisiveis.length;
  const barWidth = janelaMeses === "6m" ? 24 : 14;
  const barGap = janelaMeses === "6m" ? 6 : 3;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Evolução Mensal */}
      <Card
        padding="md"
        className="lg:col-span-7 h-[370px] flex flex-col justify-between space-y-3 overflow-hidden bg-white border border-gray-300/85 shadow-sm rounded-xl"
      >
        <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-borda pb-3">
          <div>
            <h2 className="text-base font-bold text-[#292D30]">
              Evolução Mensal
            </h2>
            <p className="text-xs text-gray-500">
              Comparativo de relatos recebidos e ações concluídas
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-3 text-xs text-gray-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#292D30] inline-block" />
                Recebidos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#526B60] inline-block" />
                Concluídos
              </span>
            </div>

            <div className="inline-flex bg-[#F4F5F3] border border-gray-200 rounded-md p-0.5">
              <button
                type="button"
                onClick={() => setJanelaMeses("6m")}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  janelaMeses === "6m"
                    ? "bg-[#526B60] text-white"
                    : "text-[#292D30] hover:bg-white"
                }`}
              >
                6 Meses
              </button>
              <button
                type="button"
                onClick={() => setJanelaMeses("12m")}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  janelaMeses === "12m"
                    ? "bg-[#526B60] text-white"
                    : "text-[#292D30] hover:bg-white"
                }`}
              >
                12 Meses
              </button>
            </div>
          </div>
        </div>

        <div className="relative flex-1 min-h-0 flex items-center w-full bg-[#F8F9F8] border border-gray-200/70 rounded-lg p-3">
          {/* Tooltip flutuante escuro */}
          {hoveredMes && hoveredMonthIdx !== null && (
            <div
              className="pointer-events-none absolute -top-2 z-20 bg-[#292D30] text-white rounded-lg px-3 py-2 text-xs shadow-lg whitespace-nowrap -translate-x-1/2"
              style={{
                left: `${((hoveredMonthIdx + 0.5) / mesesVisiveis.length) * 100}%`,
              }}
            >
              <p className="font-bold border-b border-white/15 pb-1 mb-1">
                {hoveredMes.fullLabel}
              </p>
              <div className="space-y-0.5">
                <p>
                  Recebidos: <strong>{hoveredMes.recebidos}</strong>
                </p>
                <p>
                  Concluídos: <strong>{hoveredMes.concluidos}</strong>
                </p>
                <p>
                  Resolução:{" "}
                  <strong>
                    {hoveredMes.recebidos > 0
                      ? Math.round(
                          (hoveredMes.concluidos / hoveredMes.recebidos) * 100
                        )
                      : 0}
                    %
                  </strong>
                </p>
              </div>
            </div>
          )}

          <svg
            viewBox="0 0 600 200"
            className="w-full h-48 overflow-visible"
            role="img"
            aria-label="Evolução Mensal Recebidos vs Concluídos"
            onMouseLeave={() => setHoveredMonthIdx(null)}
          >
            <line
              x1="0"
              y1="170"
              x2="600"
              y2="170"
              stroke="#E2E4E1"
              strokeWidth="1"
            />
            {mesesVisiveis.map((mes, idx) => {
              const slotStart = idx * colWidth;
              const pairWidth = barWidth * 2 + barGap;
              const groupX = slotStart + (colWidth - pairWidth) / 2;
              const maxBarHeight = 135;
              const hRec =
                mes.recebidos > 0
                  ? Math.max(6, (mes.recebidos / maxEvolucao) * maxBarHeight)
                  : 2;
              const hConc =
                mes.concluidos > 0
                  ? Math.max(6, (mes.concluidos / maxEvolucao) * maxBarHeight)
                  : 2;
              const isHovered = hoveredMonthIdx === idx;

              return (
                <g
                  key={mes.key}
                  onMouseEnter={() => setHoveredMonthIdx(idx)}
                  className="cursor-pointer"
                >
                  {/* Destaque de hover na coluna */}
                  <rect
                    x={slotStart + 2}
                    y={10}
                    width={colWidth - 4}
                    height={186}
                    rx={6}
                    fill={isHovered ? "#F4F5F3" : "transparent"}
                  />

                  {/* Barra Recebidos */}
                  <rect
                    x={groupX}
                    y={170 - hRec}
                    width={barWidth}
                    height={hRec}
                    rx={3}
                    fill={isHovered ? "#1E2124" : "#292D30"}
                  />
                  <text
                    x={groupX + barWidth / 2}
                    y={164 - hRec}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#292D30"
                  >
                    {mes.recebidos}
                  </text>

                  {/* Barra Concluídos */}
                  <rect
                    x={groupX + barWidth + barGap}
                    y={170 - hConc}
                    width={barWidth}
                    height={hConc}
                    rx={3}
                    fill={isHovered ? "#43584F" : "#526B60"}
                  />
                  <text
                    x={groupX + barWidth + barGap + barWidth / 2}
                    y={164 - hConc}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#526B60"
                  >
                    {mes.concluidos}
                  </text>

                  {/* Rótulo do Mês */}
                  <text
                    x={slotStart + colWidth / 2}
                    y={190}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isHovered ? "700" : "500"}
                    fill={isHovered ? "#292D30" : "#5A6065"}
                  >
                    {mes.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </Card>

      {/* Principais Assuntos */}
      <Card
        padding="md"
        className="lg:col-span-5 h-[370px] flex flex-col space-y-3 overflow-x-hidden bg-white border border-gray-300/85 shadow-sm rounded-xl"
      >
        <div className="shrink-0 flex items-center justify-between gap-2 border-b border-borda pb-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#292D30] truncate">
              Principais Assuntos
            </h2>
            <p className="text-xs text-gray-500 truncate">
              Temas mais recorrentes nos relatos
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-xs font-bold text-[#292D30] bg-[#F4F5F3] px-2.5 py-1 rounded border border-gray-200">
              {totalRelatos} total
            </span>
            <div className="inline-flex bg-[#F4F5F3] border border-gray-200 rounded-md p-0.5">
              <button
                type="button"
                onClick={() => setMostrarTodosAssuntos(false)}
                className={`px-2 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  !mostrarTodosAssuntos
                    ? "bg-[#526B60] text-white"
                    : "text-[#292D30] hover:bg-white"
                }`}
              >
                Top 5
              </button>
              <button
                type="button"
                onClick={() => setMostrarTodosAssuntos(true)}
                className={`px-2 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  mostrarTodosAssuntos
                    ? "bg-[#526B60] text-white"
                    : "text-[#292D30] hover:bg-white"
                }`}
              >
                Todos
              </button>
            </div>
          </div>
        </div>

        {assuntosVisiveis.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-sm text-gray-500">
            Sem dados no período
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden pr-1 space-y-2.5">
            {assuntosVisiveis.map((item) => (
              <div
                key={item.nome}
                title={`${item.nome}: ${item.count} registro(s) (${item.pct}% do total)`}
                className="space-y-1.5 px-2 py-1.5 rounded-lg hover:bg-[#F4F5F3] transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#292D30] min-w-0 truncate">
                    {formatSentenceCase(item.nome)}
                  </span>
                  <span className="text-xs font-semibold text-[#292D30] shrink-0">
                    {item.count}{" "}
                    <span className="text-gray-500 font-normal">
                      ({item.pct}%)
                    </span>
                  </span>
                </div>
                <div className="w-full h-2.5 bg-gray-200/80 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#526B60] rounded-full transition-all duration-300"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

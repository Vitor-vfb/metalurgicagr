"use client";

import React from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

interface PainelKpisProps {
  loading: boolean;
  totalRelatos: number;
  relatosSemAcao: number;
  acoesEmExecucao: number;
  acoesConcluidas: number;
  percentualResolucao: number;
  tempoMedioDias: number | null;
  prazosVencidos: number;
}

export function PainelKpis({
  loading,
  totalRelatos,
  relatosSemAcao,
  acoesEmExecucao,
  acoesConcluidas,
  percentualResolucao,
  tempoMedioDias,
  prazosVencidos,
}: PainelKpisProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      <Card
        padding="sm"
        className="bg-white border border-gray-300/85 shadow-sm rounded-xl border-t-[3px] border-t-[#292D30] space-y-1.5"
      >
        <span className="block text-xs font-bold tracking-wide text-gray-500">
          Relatos recebidos
        </span>
        <p className="text-3xl font-extrabold text-[#292D30]">
          {loading ? "—" : totalRelatos}
        </p>
        <p className="text-xs text-gray-500">Contribuições no período</p>
      </Card>

      <Card
        padding="sm"
        className="bg-white border border-gray-300/85 shadow-sm rounded-xl border-t-[3px] border-t-[#D49A42] space-y-1.5"
      >
        <span className="block text-xs font-bold tracking-wide text-gray-500">
          Sem ação
        </span>
        <p
          className={`text-3xl font-extrabold ${
            relatosSemAcao > 0 ? "text-[#D49A42]" : "text-[#292D30]"
          }`}
        >
          {loading ? "—" : relatosSemAcao}
        </p>
        <p className="text-xs text-gray-500">Aguardando triagem</p>
      </Card>

      <Card
        padding="sm"
        className="bg-white border border-gray-300/85 shadow-sm rounded-xl border-t-[3px] border-t-[#292D30] space-y-1.5"
      >
        <span className="block text-xs font-bold tracking-wide text-gray-500">
          Em execução
        </span>
        <p className="text-3xl font-extrabold text-[#292D30]">
          {loading ? "—" : acoesEmExecucao}
        </p>
        <p className="text-xs text-gray-500">Em andamento no Kanban</p>
      </Card>

      <Card
        padding="sm"
        className="bg-white border border-gray-300/85 shadow-sm rounded-xl border-t-[3px] border-t-[#526B60] space-y-1.5"
      >
        <span className="block text-xs font-bold tracking-wide text-gray-500">
          Concluídas
        </span>
        <div className="flex items-baseline gap-2.5">
          <p className="text-3xl font-extrabold text-[#526B60]">
            {loading ? "—" : acoesConcluidas}
          </p>
          {!loading && (
            <span className="text-xs font-semibold text-[#526B60] bg-[#EAF0ED] px-2 py-0.5 rounded">
              {percentualResolucao}%
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500">
          Taxa de conclusão: {loading ? "—" : `${percentualResolucao}%`}
        </p>
      </Card>

      <Card
        padding="sm"
        className={`bg-white border border-gray-300/85 shadow-sm rounded-xl border-t-[3px] space-y-1.5 ${
          prazosVencidos > 0 ? "border-t-[#C64B45]" : "border-t-[#292D30]"
        }`}
      >
        <span className="block text-xs font-bold tracking-wide text-gray-500">
          Tempo médio / atrasos
        </span>
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-3xl font-extrabold text-[#292D30]">
            {loading
              ? "—"
              : tempoMedioDias !== null
              ? `${tempoMedioDias}d`
              : "—"}
          </p>
          {!loading && prazosVencidos > 0 && (
            <Badge variant="critical">
              {prazosVencidos} {prazosVencidos === 1 ? "vencido" : "vencidos"}
            </Badge>
          )}
        </div>
        <p className="text-xs text-gray-500">
          {loading
            ? "Calculando..."
            : prazosVencidos > 0
            ? `${prazosVencidos} com prazo vencido`
            : "Sem prazos vencidos"}
        </p>
      </Card>
    </div>
  );
}

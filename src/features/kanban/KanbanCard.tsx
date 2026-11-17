"use client";

import React from "react";
import { User, Calendar, FileText, MessageSquare } from "lucide-react";
import type { AcaoKanban, TipoFinalEtapaKanban } from "@/types/database";
import {
  formatCodigoAcao,
  getAcaoPriorizacao,
  normalize5W2H,
} from "./kanban.utils";

interface KanbanCardProps {
  acao: AcaoKanban;
  tipoFinalColuna: TipoFinalEtapaKanban;
  qtdRelatos: number;
  nomeResponsavel: string;
  nomeArea: string | null;
  isDragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onClick: () => void;
}

function getPrazoPill(
  prazo: string | null,
  tipoFinalColuna: TipoFinalEtapaKanban,
  statusSlug: string
): { label: string; className: string } | null {
  if (!prazo) return null;

  const dataPrazo = new Date(`${prazo}T00:00:00`);
  const dataFormatada = dataPrazo.toLocaleDateString("pt-BR");
  const isConcluida =
    tipoFinalColuna === "concluido" ||
    tipoFinalColuna === "recusado" ||
    statusSlug === "concluido" ||
    statusSlug === "recusado";

  if (isConcluida) {
    return {
      label: dataFormatada,
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const diffDias = Math.round(
    (hoje.getTime() - dataPrazo.getTime()) / 86400000
  );

  if (diffDias <= 0) {
    return {
      label: dataFormatada,
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }

  if (diffDias <= 10) {
    return {
      label: `${dataFormatada} · ${diffDias}d atraso`,
      className: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }

  return {
    label: `${dataFormatada} · ${diffDias}d atraso`,
    className: "bg-red-50 text-red-700 border-red-200",
  };
}

export function KanbanCard({
  acao,
  tipoFinalColuna,
  qtdRelatos,
  nomeResponsavel,
  nomeArea,
  isDragging,
  onDragStart,
  onDragEnd,
  onClick,
}: KanbanCardProps) {
  const priorizacaoBadge = getAcaoPriorizacao(acao);
  const prazoPill = getPrazoPill(acao.prazo, tipoFinalColuna, acao.status);
  const parecer = normalize5W2H(acao.plano_5w2h).parecer_tecnico;

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className={`bg-white border border-gray-300/90 hover:border-[#526B60] shadow-xs rounded-lg p-3 space-y-2.5 cursor-grab active:cursor-grabbing transition-all select-none ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      {/* Linha Superior: Código + Badge Priorização (GUT ou Impacto × Esforço) */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-grafite-muted">
          {formatCodigoAcao(acao.codigo)}
        </span>
        <span
          className={`px-2 py-0.5 text-[11px] font-semibold rounded border ${priorizacaoBadge.className}`}
        >
          {priorizacaoBadge.label}
        </span>
      </div>

      {/* Corpo: Título da Ação em Grafite Negrito */}
      <div className="space-y-1.5">
        <p className="text-sm font-bold text-grafite leading-snug">
          {acao.titulo}
        </p>

        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-fundo text-grafite-muted border border-borda">
            {acao.tipo === "inovacao" ? "Inovação" : "Melhoria"}
          </span>
          {nomeArea && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-fundo text-grafite border border-borda truncate max-w-[120px]">
              {nomeArea}
            </span>
          )}
          {parecer?.pergunta && (
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded border ${
                parecer.resposta
                  ? "bg-primaria-light text-primaria border-primaria/30"
                  : "bg-alerta-light text-alerta border-alerta/30"
              }`}
            >
              <MessageSquare className="w-2.5 h-2.5" />
              {parecer.resposta ? "Parecer OK" : "Parecer Pendente"}
            </span>
          )}
        </div>
      </div>

      {/* Rodapé */}
      <div className="pt-2 border-t border-borda/80 space-y-1.5 text-[11px] text-grafite-muted">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 truncate">
            <User className="w-3 h-3 shrink-0" />
            <span className="truncate">{nomeResponsavel}</span>
          </span>
          <span className="inline-flex items-center gap-1 shrink-0 font-medium">
            <FileText className="w-3 h-3" />
            {qtdRelatos} relato(s)
          </span>
        </div>

        {prazoPill && (
          <div>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${prazoPill.className}`}
            >
              <Calendar className="w-3 h-3 shrink-0" />
              <span>{prazoPill.label}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

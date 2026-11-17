"use client";

import React from "react";
import type {
  AcaoKanban,
  EtapaKanban,
  Submissao,
  Usuario,
} from "@/types/database";
import { getBadgeStyleForColor } from "./kanban.utils";
import { KanbanCard } from "./KanbanCard";

interface KanbanColumnProps {
  etapa: EtapaKanban;
  cards: AcaoKanban[];
  submissoes: Submissao[];
  areasMap: Record<string, string>;
  usuariosMap: Record<string, Usuario>;
  isDragTarget: boolean;
  draggedAcaoId: string | null;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragStartCard: (acaoId: string) => void;
  onDragEndCard: () => void;
  onClickCard: (acao: AcaoKanban) => void;
}

export function KanbanColumn({
  etapa,
  cards,
  submissoes,
  areasMap,
  usuariosMap,
  isDragTarget,
  draggedAcaoId,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragStartCard,
  onDragEndCard,
  onClickCard,
}: KanbanColumnProps) {
  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      style={{ borderTopColor: etapa.cor_topo }}
      className={`flex-1 min-w-[270px] bg-[#ECEEEB] border border-t-4 rounded-xl flex flex-col h-full min-h-0 transition-all ${
        isDragTarget
          ? "border-[#526B60] ring-2 ring-[#526B60]/25 bg-[#EAF0ED]"
          : "border-gray-200/90"
      }`}
    >
      {/* Cabeçalho da Coluna Fixo no Topo */}
      <div className="p-3 border-b border-gray-300/70 flex items-center justify-between gap-2 shrink-0">
        <h2 className="text-xs font-bold tracking-wider text-grafite truncate">
          {etapa.titulo}
        </h2>
        <span
          className={`px-2 py-0.5 text-[11px] font-semibold rounded border shrink-0 ${getBadgeStyleForColor(
            etapa.cor_topo
          )}`}
        >
          {cards.length}
        </span>
      </div>

      {/* Lista de Cards com Rolagem Vertical Independente */}
      <div className="p-2.5 flex-1 min-h-0 overflow-y-auto pr-1 space-y-2.5">
        {cards.length === 0 ? (
          <div className="py-12 text-center text-[11px] text-grafite-muted">
            Arraste ou adicione uma ação
          </div>
        ) : (
          cards.map((acao) => {
            const qtdRelatos = submissoes.filter(
              (s) => s.acao_id === acao.id
            ).length;
            const nomeResponsavel = acao.responsavel_id
              ? usuariosMap[acao.responsavel_id]?.nome ?? "Responsável"
              : "Sem responsável";
            const nomeArea = acao.area_responsavel_id
              ? areasMap[acao.area_responsavel_id]
              : null;

            return (
              <KanbanCard
                key={acao.id}
                acao={acao}
                tipoFinalColuna={etapa.tipo_final}
                qtdRelatos={qtdRelatos}
                nomeResponsavel={nomeResponsavel}
                nomeArea={nomeArea}
                isDragging={draggedAcaoId === acao.id}
                onDragStart={() => onDragStartCard(acao.id)}
                onDragEnd={onDragEndCard}
                onClick={() => onClickCard(acao)}
              />
            );
          })
        )}
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { User, Calendar } from "lucide-react";
import type { Submissao } from "@/types/database";

interface RelatoCompactCardProps {
  relato: Submissao;
  autorNome: string;
  nomeArea: string;
  assunto: string;
  resumo: string;
  onClick: () => void;
}

export function RelatoCompactCard({
  relato,
  autorNome,
  nomeArea,
  assunto,
  resumo,
  onClick,
}: RelatoCompactCardProps) {
  const isInovacao = relato.tipo === "ideia";

  return (
    <div
      onClick={onClick}
      className="bg-white border border-gray-300/90 hover:border-[#526B60] shadow-xs rounded-lg p-3 transition-all cursor-pointer"
    >
      {/* Linha 1 (Topo — Metadados) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-bold text-[#292D30] shrink-0">
            #{relato.codigo}
          </span>
          <span className="text-gray-300 shrink-0">•</span>
          <span className="text-xs font-medium text-gray-600 truncate">
            {nomeArea}
          </span>
        </div>

        <span
          className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded border shrink-0 ${
            isInovacao
              ? "bg-[#526B60]/10 text-[#526B60] border-[#526B60]/25"
              : "bg-amber-50 text-amber-800 border-amber-200"
          }`}
        >
          {isInovacao ? "Inovação" : "Melhoria"}
        </span>
      </div>

      {/* Linha 2 (Centro — Foco Principal) */}
      <h3 className="text-sm font-bold text-[#292D30] leading-snug line-clamp-1 mt-1.5">
        {assunto}
      </h3>
      <p className="text-xs text-gray-600 leading-relaxed line-clamp-2 mt-0.5">
        {resumo}
      </p>

      {/* Linha 3 (Rodapé — Autor e Data) */}
      <div className="border-t border-gray-100 pt-2 mt-2 flex items-center justify-between gap-2 text-[11px] text-gray-500">
        <span className="inline-flex items-center gap-1 truncate">
          <User className="w-3 h-3 shrink-0" />
          <span className="truncate">{autorNome}</span>
        </span>
        <span className="inline-flex items-center gap-1 shrink-0">
          <Calendar className="w-3 h-3" />
          {new Date(relato.created_at).toLocaleDateString("pt-BR")}
        </span>
      </div>
    </div>
  );
}

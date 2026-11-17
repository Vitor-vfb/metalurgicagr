"use client";

import React from "react";
import { Check } from "lucide-react";
import type { ConfiguracaoFormulario } from "@/types/database";

interface EtapaPerguntasDinamicasProps {
  pergunta: ConfiguracaoFormulario;
  valor: unknown;
  onChangeValor: (perguntaId: string, novoValor: unknown) => void;
  onToggleMultiOption: (perguntaId: string, opcao: string) => void;
}

export function EtapaPerguntasDinamicas({
  pergunta: p,
  valor,
  onChangeValor,
  onToggleMultiOption,
}: EtapaPerguntasDinamicasProps) {
  return (
    <div>
      <label className="block text-base font-semibold text-[#292D30] mb-2.5">
        <span>{p.label}</span>
        {!p.obrigatorio ? (
          <span className="ml-2 text-xs font-medium text-gray-500 bg-[#F4F5F3] px-2 py-0.5 rounded border border-gray-200">
            Opcional
          </span>
        ) : (
          <span className="ml-1 text-sm font-semibold text-[#D49A42]">*</span>
        )}
      </label>

      {/* Tipo: texto_curto */}
      {p.tipo_campo === "texto_curto" && (
        <input
          type="text"
          value={typeof valor === "string" ? valor : ""}
          onChange={(e) => onChangeValor(p.id, e.target.value)}
          placeholder={p.placeholder ?? ""}
          className="w-full px-4 py-2.5 text-base rounded-lg border border-gray-300 bg-white text-[#292D30] focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
        />
      )}

      {/* Tipo: texto_longo */}
      {p.tipo_campo === "texto_longo" && (
        <textarea
          rows={3}
          value={typeof valor === "string" ? valor : ""}
          onChange={(e) => onChangeValor(p.id, e.target.value)}
          placeholder={p.placeholder ?? ""}
          className="w-full px-4 py-2.5 text-base rounded-lg border border-gray-300 bg-white text-[#292D30] focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
        />
      )}

      {/* Tipo: selecao_unica (ou legado selecao) */}
      {(p.tipo_campo === "selecao_unica" || p.tipo_campo === "selecao") && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {Array.isArray(p.opcoes) &&
            p.opcoes.map((opt) => {
              const selecionado = valor === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChangeValor(p.id, opt)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border text-left text-sm font-medium cursor-pointer transition-all ${
                    selecionado
                      ? "border-[#526B60] bg-[#526B60]/10 text-[#292D30] font-semibold"
                      : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border accent-[#526B60] flex items-center justify-center shrink-0 ${
                      selecionado
                        ? "border-[#526B60] bg-[#526B60]"
                        : "border-gray-300 bg-white"
                    }`}
                  >
                    {selecionado && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
        </div>
      )}

      {/* Tipo: selecao_multipla */}
      {p.tipo_campo === "selecao_multipla" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {Array.isArray(p.opcoes) &&
            p.opcoes.map((opt) => {
              const selecionados = Array.isArray(valor)
                ? (valor as string[])
                : [];
              const marcado = selecionados.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onToggleMultiOption(p.id, opt)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border text-left text-sm font-medium cursor-pointer transition-all ${
                    marcado
                      ? "border-[#526B60] bg-[#526B60]/10 text-[#292D30] font-semibold"
                      : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border accent-[#526B60] flex items-center justify-center shrink-0 ${
                      marcado
                        ? "border-[#526B60] bg-[#526B60] text-white"
                        : "border-gray-300 bg-white"
                    }`}
                  >
                    {marcado && <Check className="w-3 h-3" />}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
        </div>
      )}

      {/* Tipo: escala */}
      {p.tipo_campo === "escala" && (
        <div className="grid grid-cols-5 gap-2 max-w-md">
          {[1, 2, 3, 4, 5].map((num) => {
            const selecionado = Number(valor) === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => onChangeValor(p.id, num)}
                className={`h-10 rounded-lg border text-sm font-semibold cursor-pointer transition-all ${
                  selecionado
                    ? "bg-[#526B60] text-white border-[#526B60]"
                    : "bg-white text-[#292D30] border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

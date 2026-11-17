"use client";

import React, { useState } from "react";
import { GitBranch, Calculator, HelpCircle } from "lucide-react";
import { FluxogramaInterativo } from "@/features/como-funciona/FluxogramaInterativo";
import { GuiaGut5w2h } from "@/features/como-funciona/GuiaGut5w2h";
import { FaqRotina } from "@/features/como-funciona/FaqRotina";

type AbaManual = "fluxo" | "gut_5w2h" | "faq";

export default function ComoFuncionaPage() {
  const [abaAtiva, setAbaAtiva] = useState<AbaManual>("fluxo");

  return (
    <div className="t-reveal w-full max-w-[1800px] mx-auto space-y-6">
      {/* 1. CABEÇALHO LIMPO */}
      <div>
        <h1 className="text-2xl font-bold text-[#292D30]">Como Funciona</h1>
        <p className="text-sm text-[#5A6065] mt-1">
          Manual operacional do sistema: fluxo de trabalho, critérios de
          priorização e respostas às dúvidas mais frequentes
        </p>
      </div>

      {/* 2. NAVEGAÇÃO POR 3 ABAS HORIZONTAIS */}
      <div className="border-b border-gray-200">
        <nav
          className="flex flex-wrap items-center gap-2 -mb-px"
          aria-label="Seções do manual"
        >
          <button
            type="button"
            onClick={() => setAbaAtiva("fluxo")}
            className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              abaAtiva === "fluxo"
                ? "border-[#526B60] text-[#526B60]"
                : "border-transparent text-gray-500 hover:text-[#292D30] hover:border-gray-300"
            }`}
          >
            <GitBranch className="w-4 h-4" />
            Fluxo do Sistema
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("gut_5w2h")}
            className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              abaAtiva === "gut_5w2h"
                ? "border-[#526B60] text-[#526B60]"
                : "border-transparent text-gray-500 hover:text-[#292D30] hover:border-gray-300"
            }`}
          >
            <Calculator className="w-4 h-4" />
            Matriz GUT & 5W2H
          </button>

          <button
            type="button"
            onClick={() => setAbaAtiva("faq")}
            className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              abaAtiva === "faq"
                ? "border-[#526B60] text-[#526B60]"
                : "border-transparent text-gray-500 hover:text-[#292D30] hover:border-gray-300"
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            Dúvidas Frequentes
          </button>
        </nav>
      </div>

      {/* 3. CONTEÚDO DA ABA SELECIONADA */}
      {abaAtiva === "fluxo" && <FluxogramaInterativo />}
      {abaAtiva === "gut_5w2h" && <GuiaGut5w2h />}
      {abaAtiva === "faq" && <FaqRotina />}
    </div>
  );
}

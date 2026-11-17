"use client";

import React from "react";
import { Printer } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { FluxoOsInterativo } from "@/features/como-funciona/FluxoOsInterativo";

export default function FluxoOsPage() {
  const { perfilUsuario } = useUser();
  const canEdit =
    perfilUsuario?.role === "diretoria" || perfilUsuario?.role === "gestor";

  return (
    <div className="t-reveal w-full max-w-[1800px] mx-auto space-y-6 print:space-y-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-[#292D30]">
            Mapeamento de Processos
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            O caminho completo do serviço na fábrica, do pedido à entrega — com
            critérios de entrada, checklist e saída
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white text-[#292D30] border border-gray-300 hover:border-[#526B60] hover:bg-gray-50 shadow-xs transition-colors cursor-pointer self-start sm:self-center shrink-0"
        >
          <Printer className="w-4 h-4 text-[#526B60]" />
          Imprimir Fluxo A4
        </button>
      </div>

      <FluxoOsInterativo hideHeader canEdit={canEdit} />
    </div>
  );
}

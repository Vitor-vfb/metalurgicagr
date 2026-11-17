"use client";

import React from "react";
import { useUser } from "@/contexts/UserContext";
import { FluxoOsInterativo } from "@/features/como-funciona/FluxoOsInterativo";

export default function FluxoOsPage() {
  const { perfilUsuario } = useUser();
  const canEdit =
    perfilUsuario?.role === "diretoria" || perfilUsuario?.role === "gestor";

  return (
    <div className="t-reveal w-full max-w-[1800px] mx-auto space-y-6 print:space-y-0">
      <div className="print:hidden">
        <h1 className="text-2xl font-bold text-[#292D30]">
          Mapeamento de Processos
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Biblioteca de fluxos operacionais da empresa com marcos de entrada,
          checklist de conferência, saída e impressão em A4
        </p>
      </div>

      <FluxoOsInterativo
        canEdit={canEdit}
        usuarioId={perfilUsuario?.id ?? null}
        usuarioNome={perfilUsuario?.nome ?? null}
      />
    </div>
  );
}

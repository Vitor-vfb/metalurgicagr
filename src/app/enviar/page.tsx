"use client";

import React from "react";
import { SubmissaoWizard } from "@/features/submissoes/SubmissaoWizard";

export default function EnviarPublicPage() {
  return (
    <div className="min-h-screen bg-[#292D30] flex flex-col">
      <header className="w-full pt-8 pb-4 px-4 flex flex-col items-center justify-center gap-2 shrink-0">
        <img
          src="/logobranca.png"
          alt="Logo da empresa"
          className="h-32 sm:h-40 w-auto object-contain mx-auto"
        />
        <p className="text-xs text-gray-400 text-center">
          Programa de Propostas de Melhorias e Inovação
        </p>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-2xl">
          <SubmissaoWizard theme="dark" />
        </div>
      </main>
    </div>
  );
}

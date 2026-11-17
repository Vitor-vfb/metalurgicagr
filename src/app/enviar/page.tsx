"use client";

import React, { useState, useEffect, useRef } from "react";
import { SubmissaoWizard } from "@/features/submissoes/SubmissaoWizard";

export default function EnviarPublicPage() {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setLogoError(true);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#292D30] flex flex-col">
      <header className="w-full pt-8 pb-4 px-4 flex flex-col items-center justify-center gap-2 shrink-0">
        {!logoError ? (
          <img
            ref={imgRef}
            src="/logo.png"
            alt="GR INOVAÇÃO"
            className="h-12 w-auto object-contain"
            onError={() => setLogoError(true)}
          />
        ) : (
          <div className="bg-white/10 border border-white/15 px-4 py-2 rounded-xl text-white font-bold tracking-widest text-sm">
            GR INOVAÇÃO
          </div>
        )}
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

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { QrCode, BookOpen } from "lucide-react";
import { SubmissaoWizard } from "@/features/submissoes/SubmissaoWizard";
import { Button } from "@/components/ui/Button";
import { ShareFormModal } from "@/components/layout/ShareFormModal";

export default function NovaSubmissaoPage() {
  const [shareOpen, setShareOpen] = useState(false);

  return (
    <div className="t-reveal w-full max-w-4xl mx-auto flex flex-col items-center space-y-6">
      <div className="w-full">
        <h1 className="text-2xl font-bold text-[#292D30]">Nova Contribuição</h1>
        <p className="text-sm text-gray-600 mt-1">
          Envie uma nova contribuição de melhoria ou registre uma ideia de
          inovação
        </p>
      </div>

      {/* Wizard Centralizado */}
      <div className="w-full">
        <SubmissaoWizard />
      </div>

      {/* Card Horizontal Compacto: Acesso Rápido & QR Code */}
      <div className="w-full bg-white border border-gray-300/85 shadow-sm rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 text-center sm:text-left">
          <div className="w-11 h-11 rounded-xl bg-[#526B60]/10 text-[#526B60] flex items-center justify-center shrink-0">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#292D30]">
              Acesso Rápido &amp; QR Code
            </h2>
            <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
              Compartilhe o link público{" "}
              <span className="font-semibold text-[#292D30]">/enviar</span> ou
              imprima o cartaz com QR Code para o chão de fábrica.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5 shrink-0">
          <Link
            href="/como-funciona"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-gray-600 hover:text-[#292D30] hover:bg-[#F4F5F3] border border-gray-200 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#526B60]" />
            Como Funciona
          </Link>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setShareOpen(true)}
            className="px-4 py-2 text-xs font-semibold"
          >
            <QrCode className="w-3.5 h-3.5" />
            Abrir Link / QR Code
          </Button>
        </div>
      </div>

      <ShareFormModal open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  );
}

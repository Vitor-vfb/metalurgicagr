"use client";

import React, { useState, useEffect } from "react";
import { QrCode, Copy, Check, ExternalLink, Printer } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface ShareFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShareFormModal({ open, onClose }: ShareFormModalProps) {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  if (!open) return null;

  const publicUrl = `${origin}/enviar`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&color=292D30&bgcolor=FFFFFF&data=${encodeURIComponent(
    publicUrl
  )}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback silencioso
    }
  }

  function handlePrintQrCode() {
    const printWindow = window.open("", "_blank", "width=800,height=900");
    if (!printWindow) return;

    const printQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=12&color=292D30&bgcolor=FFFFFF&data=${encodeURIComponent(
      publicUrl
    )}`;

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>GR INOVAÇÃO — QR Code</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 18mm;
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #292D30;
      background: #FFFFFF;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .poster {
      width: 100%;
      max-width: 640px;
      border: 3px solid #292D30;
      border-radius: 20px;
      padding: 48px 40px;
      text-align: center;
    }
    .logo-print {
      height: 44px;
      width: auto;
      object-fit: contain;
      margin: 0 auto 14px;
      display: block;
    }
    .badge {
      display: inline-block;
      background: #526B60;
      color: #FFFFFF;
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      padding: 8px 18px;
      border-radius: 999px;
      margin-bottom: 20px;
    }
    h1 {
      font-size: 28px;
      font-weight: 800;
      line-height: 1.25;
      color: #292D30;
      margin-bottom: 10px;
    }
    .subtitle {
      font-size: 16px;
      color: #4B5563;
      margin-bottom: 34px;
    }
    .qr-box {
      display: inline-flex;
      padding: 20px;
      border: 2px solid #E2E4E1;
      border-radius: 16px;
      background: #FFFFFF;
      margin-bottom: 28px;
    }
    .qr-box img {
      width: 320px;
      height: 320px;
      display: block;
    }
    .instruction {
      font-size: 17px;
      font-weight: 600;
      color: #292D30;
      margin-bottom: 18px;
      line-height: 1.45;
    }
    .url-box {
      display: inline-block;
      background: #F4F5F3;
      border: 1px solid #D1D5DB;
      border-radius: 10px;
      padding: 10px 20px;
      font-size: 15px;
      font-weight: 600;
      color: #526B60;
      word-break: break-all;
    }
  </style>
</head>
<body>
  <div class="poster">
    <img src="${origin}/logopreta.png" alt="Logo da empresa" class="logo-print" />
    <div class="badge">Programa de Melhorias e Inovação</div>
    <h1>GR INOVAÇÃO — Envie sua Melhoria ou Ideia</h1>
    <p class="subtitle">Contribua com sugestões de melhoria ou novas ideias para nossa fábrica.</p>
    <div class="qr-box">
      <img id="qr-img" src="${printQrUrl}" alt="QR Code GR Inovação" />
    </div>
    <p class="instruction">Aponte a câmera do seu celular para o QR Code acima para abrir o formulário rapidamente, sem precisar de login.</p>
    <div class="url-box">${publicUrl}</div>
  </div>
  <script>
    (function () {
      var printed = false;
      function triggerPrint() {
        if (printed) return;
        printed = true;
        window.focus();
        window.print();
      }
      var img = document.getElementById("qr-img");
      if (img && img.complete) {
        setTimeout(triggerPrint, 150);
      } else if (img) {
        img.onload = function () { setTimeout(triggerPrint, 150); };
        img.onerror = function () { setTimeout(triggerPrint, 150); };
      }
      setTimeout(triggerPrint, 2000);
    })();
  </script>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidth="md"
      title={
        <>
          <QrCode className="w-4 h-4 text-primaria" />
          <h2 className="text-base font-semibold text-grafite">
            Formulário Público (/enviar)
          </h2>
        </>
      }
    >
      <div className="flex flex-col items-center justify-center p-4 bg-fundo rounded-lg border border-borda space-y-3">
        <div className="bg-superficie p-3 rounded-md border border-borda">
          <img
            src={qrCodeUrl}
            alt="QR Code Formulário Público"
            className="w-44 h-44 object-contain"
          />
        </div>
        <p className="text-xs text-grafite-muted text-center">
          Escaneie com a câmera do celular para abrir o formulário sem login.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-grafite">
          Link Direto
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={publicUrl}
            className="flex-1 h-9 px-3 text-xs bg-fundo text-grafite border border-borda rounded-md focus:outline-none"
          />
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleCopy}
            className="h-9"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copiar
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-borda">
        <a
          href="/enviar"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primaria hover:underline"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Abrir /enviar em nova aba
        </a>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handlePrintQrCode}
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir QR Code
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </Modal>
  );
}

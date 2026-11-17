"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Search,
  RotateCcw,
  UserCheck,
  ShieldCheck,
  Copy,
  Check,
} from "lucide-react";
import type { Area, ConfiguracaoFormulario } from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const NAO_SEI_AREA_VALUE = "__NAO_SEI__";

interface EtapaIdentificacaoAreaProps {
  pergunta: ConfiguracaoFormulario;
  areasAtivas: Area[];
  areaSelecionada: string;
  onChangeArea: (areaId: string) => void;
  modoIdentificacao: "identificado" | "anonimo" | null;
  onChangeModoIdentificacao: (modo: "identificado" | "anonimo") => void;
  nomeIdentificado: string;
  onChangeNomeIdentificado: (nome: string) => void;
  areaColaborador: string;
  onChangeAreaColaborador: (areaId: string) => void;
}

export function EtapaIdentificacaoArea({
  pergunta: p,
  areasAtivas,
  areaSelecionada,
  onChangeArea,
  modoIdentificacao,
  onChangeModoIdentificacao,
  nomeIdentificado,
  onChangeNomeIdentificado,
  areaColaborador,
  onChangeAreaColaborador,
}: EtapaIdentificacaoAreaProps) {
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

      {p.tipo_campo === "area_dinamica" && (
        <select
          value={areaSelecionada}
          onChange={(e) => onChangeArea(e.target.value)}
          className="w-full px-4 py-2.5 text-base rounded-lg border border-gray-300 bg-white text-[#292D30] focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
        >
          <option value="">Selecione uma área...</option>
          {areasAtivas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.nome}
            </option>
          ))}
          <option value={NAO_SEI_AREA_VALUE}>
            Não sei / Preciso de orientação
          </option>
        </select>
      )}

      {p.tipo_campo === "identificacao_condicional" && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onChangeModoIdentificacao("identificado")}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border text-left text-sm font-medium cursor-pointer transition-all ${
                modoIdentificacao === "identificado"
                  ? "border-[#526B60] bg-[#526B60]/10 text-[#292D30] font-semibold"
                  : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <UserCheck
                className={`w-4 h-4 shrink-0 ${
                  modoIdentificacao === "identificado"
                    ? "text-[#526B60]"
                    : "text-gray-400"
                }`}
              />
              <span>Sim, quero me identificar</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeModoIdentificacao("anonimo")}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border text-left text-sm font-medium cursor-pointer transition-all ${
                modoIdentificacao === "anonimo"
                  ? "border-[#526B60] bg-[#526B60]/10 text-[#292D30] font-semibold"
                  : "border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <ShieldCheck
                className={`w-4 h-4 shrink-0 ${
                  modoIdentificacao === "anonimo"
                    ? "text-[#526B60]"
                    : "text-gray-400"
                }`}
              />
              <span>Não, prefiro enviar anonimamente</span>
            </button>
          </div>

          {modoIdentificacao === "identificado" && (
            <div className="p-4 rounded-lg bg-[#F4F5F3]/70 border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#292D30] whitespace-nowrap">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  value={nomeIdentificado}
                  onChange={(e) => onChangeNomeIdentificado(e.target.value)}
                  placeholder="Seu nome completo"
                  className="w-full h-11 px-3.5 text-sm rounded-lg border border-gray-300 bg-white text-[#292D30] focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#292D30] whitespace-nowrap">
                  Sua Área / Setor *
                </label>
                <select
                  value={areaColaborador}
                  onChange={(e) => onChangeAreaColaborador(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm rounded-lg border border-gray-300 bg-white text-[#292D30] focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                >
                  <option value="">Selecione sua área...</option>
                  {areasAtivas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface ProtocoloSucessoCardProps {
  protocoloGerado: number;
  onReset: () => void;
}

export function ProtocoloSucessoCard({
  protocoloGerado,
  onReset,
}: ProtocoloSucessoCardProps) {
  const [copiado, setCopiado] = useState(false);

  async function copiarProtocolo() {
    try {
      await navigator.clipboard.writeText(String(protocoloGerado));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Fallback silencioso
    }
  }

  return (
    <Card padding="lg" className="text-center space-y-6 t-reveal">
      <div className="relative w-14 h-14 mx-auto flex items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-[#526B60]/20 animate-ping" />
        <div className="relative w-14 h-14 rounded-full bg-[#526B60]/15 text-[#526B60] flex items-center justify-center animate-protocolo-check">
          <CheckCircle2 className="w-7 h-7" />
        </div>
      </div>

      <div className="space-y-2 animate-protocolo-number">
        <p className="text-xs font-semibold uppercase tracking-wider text-grafite-muted">
          Protocolo Registrado
        </p>
        <div className="inline-flex items-center justify-center gap-2.5 px-4 py-2 rounded-xl bg-[#F4F5F3] border border-gray-200">
          <p className="text-4xl font-bold text-[#292D30] tracking-tight">
            #{protocoloGerado}
          </p>
          <button
            type="button"
            onClick={copiarProtocolo}
            title="Copiar número do protocolo"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-white text-grafite border border-borda hover:bg-gray-50 transition-colors cursor-pointer"
          >
            {copiado ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#526B60]" />
                Copiado
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-grafite-muted" />
                Copiar
              </>
            )}
          </button>
        </div>
        <p className="text-xs text-grafite-muted pt-1">
          Guarde este número para acompanhar o andamento da sua proposta.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Button type="button" variant="primary" onClick={onReset}>
          <RotateCcw className="w-4 h-4" />
          Enviar Nova Proposta
        </Button>
        <Link
          href={`/consultar?protocolo=${protocoloGerado}`}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-md bg-superficie text-grafite hover:bg-fundo border border-borda transition-colors w-full sm:w-auto"
        >
          <Search className="w-4 h-4" />
          Consultar Status
        </Link>
      </div>
    </Card>
  );
}

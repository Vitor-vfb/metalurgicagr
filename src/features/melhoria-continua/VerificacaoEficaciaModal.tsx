"use client";

import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Calendar,
  UserCheck,
} from "lucide-react";
import type { AcaoKanban, StatusEficacia } from "@/types/database";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  formatCodigoAcao,
  getAcaoPriorizacao,
  normalize5W2H,
} from "@/features/kanban/kanban.utils";

interface VerificacaoEficaciaModalProps {
  open: boolean;
  acao: AcaoKanban | null;
  areaNome: string;
  saving: boolean;
  onClose: () => void;
  onSave: (params: {
    acao: AcaoKanban;
    status_eficacia: StatusEficacia;
    parecer_eficacia: string;
    reabrirNoKanban: boolean;
  }) => Promise<void>;
}

export function VerificacaoEficaciaModal({
  open,
  acao,
  areaNome,
  saving,
  onClose,
  onSave,
}: VerificacaoEficaciaModalProps) {
  const [resultado, setResultado] = useState<"eficaz" | "necessita_ajuste">(
    "eficaz"
  );
  const [parecer, setParecer] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !acao) return;

    const statusSalvo =
      acao.status_eficacia ?? acao.plano_5w2h?.status_eficacia;
    setResultado(
      statusSalvo === "necessita_ajuste" ? "necessita_ajuste" : "eficaz"
    );
    setParecer(
      acao.parecer_eficacia ?? acao.plano_5w2h?.parecer_eficacia ?? ""
    );
    setErrorMsg(null);
  }, [open, acao]);

  if (!open || !acao) return null;

  const plano = normalize5W2H(acao.plano_5w2h);
  const priorizacao = getAcaoPriorizacao(acao);
  const dataVerificacao =
    acao.data_verificacao ?? acao.plano_5w2h?.data_verificacao ?? null;
  const avaliadorNome =
    acao.avaliador_eficacia_nome ??
    acao.plano_5w2h?.avaliador_eficacia_nome ??
    null;

  async function handleConfirm(reabrirNoKanban: boolean) {
    if (!acao) return;
    if (!parecer.trim()) {
      setErrorMsg(
        "Informe a evidência ou parecer técnico observando o resultado na prática."
      );
      return;
    }
    setErrorMsg(null);
    await onSave({
      acao,
      status_eficacia: resultado,
      parecer_eficacia: parecer.trim(),
      reabrirNoKanban,
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidth="2xl"
      title={
        <>
          <span className="px-2.5 py-1 text-xs font-bold rounded bg-[#292D30] text-white">
            {formatCodigoAcao(acao.codigo)}
          </span>
          <Badge variant={acao.tipo === "inovacao" ? "success" : "neutral"}>
            {acao.tipo === "inovacao" ? "Inovação" : "Melhoria"}
          </Badge>
          <span
            className={`px-2 py-0.5 text-xs font-semibold rounded border ${priorizacao.className}`}
          >
            {priorizacao.label}
          </span>
        </>
      }
      footer={
        <div className="px-6 py-4 border-t border-gray-200 bg-[#F4F5F3]/60 flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </Button>

          {resultado === "necessita_ajuste" && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={saving}
              onClick={() => handleConfirm(true)}
              className="border-[#C64B45]/40 text-[#C64B45] hover:bg-red-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {saving ? "Processando..." : "Reabrir Ação no Kanban"}
            </Button>
          )}

          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={saving}
            onClick={() => handleConfirm(false)}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {saving ? "Salvando..." : "Salvar Verificação"}
          </Button>
        </div>
      }
    >
      {/* Resumo da Ação Implantada */}
      <div className="space-y-2">
        <h3 className="text-base font-bold text-[#292D30]">
          {plano.o_que || acao.titulo}
        </h3>
        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
          <span>
            Área: <strong className="text-[#292D30]">{areaNome}</strong>
          </span>
          <span>•</span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#526B60]" />
            Concluída em{" "}
            {new Date(acao.updated_at).toLocaleDateString("pt-BR")}
          </span>
        </div>

        {acao.evidencia_conclusao && (
          <div className="p-3 rounded-lg bg-[#F8F9F8] border border-gray-200 text-xs text-gray-700 leading-relaxed">
            <span className="font-bold text-[#292D30] block mb-0.5">
              Evidência de conclusão no Kanban:
            </span>
            {acao.evidencia_conclusao}
          </div>
        )}

        {dataVerificacao && avaliadorNome && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F4F5F3] border border-gray-200 text-xs text-gray-600">
            <UserCheck className="w-3.5 h-3.5 text-[#526B60] shrink-0" />
            <span>
              Última verificação por{" "}
              <strong className="text-[#292D30]">{avaliadorNome}</strong> em{" "}
              {new Date(dataVerificacao).toLocaleDateString("pt-BR")}
            </span>
          </div>
        )}
      </div>

      {/* 1. Resultado da Verificação */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wide text-gray-600">
          1. Resultado da Verificação *
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setResultado("eficaz");
              setErrorMsg(null);
            }}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
              resultado === "eficaz"
                ? "border-[#526B60] bg-[#EAF0ED] ring-1 ring-[#526B60]"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <CheckCircle2
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                resultado === "eficaz" ? "text-[#526B60]" : "text-gray-400"
              }`}
            />
            <div>
              <p className="text-sm font-bold text-[#292D30]">Eficaz</p>
              <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                Resultado comprovado e padronizado na rotina.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setResultado("necessita_ajuste");
              setErrorMsg(null);
            }}
            className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
              resultado === "necessita_ajuste"
                ? "border-[#C64B45] bg-[#FBECEB] ring-1 ring-[#C64B45]"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <AlertTriangle
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                resultado === "necessita_ajuste"
                  ? "text-[#C64B45]"
                  : "text-gray-400"
              }`}
            />
            <div>
              <p className="text-sm font-bold text-[#292D30]">
                Necessita ajuste
              </p>
              <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                Problema voltou ou ganho ficou abaixo do esperado.
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* 2. Evidência / Parecer Técnico */}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-wide text-gray-600">
          2. Evidência / Parecer Técnico *
        </label>
        <textarea
          rows={4}
          value={parecer}
          onChange={(e) => {
            setParecer(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder="Descreva o ganho observado na prática (economia, redução de tempo/refugo, segurança) ou o motivo pelo qual a solução precisa de ajustes..."
          className="w-full p-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-xl focus:outline-none focus:border-[#526B60] focus:ring-2 focus:ring-[#526B60]/20"
        />
        {errorMsg && (
          <p className="text-xs font-medium text-[#C64B45]">{errorMsg}</p>
        )}
      </div>
    </Modal>
  );
}

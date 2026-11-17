"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Calendar,
  CheckCircle2,
  FolderKanban,
  User,
  XCircle,
  MapPin,
} from "lucide-react";
import type { AcaoKanban, Area, StatusSubmissao, Submissao } from "@/types/database";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { formatCodigoAcao } from "@/features/kanban/kanban.utils";

const STATUS_BADGE_MAP: Record<
  StatusSubmissao,
  { label: string; variant: BadgeVariant }
> = {
  sem_acao: { label: "Sem ação", variant: "warning" },
  em_andamento: { label: "Em andamento", variant: "neutral" },
  solucionado: { label: "Solucionado", variant: "success" },
  recusado: { label: "Recusado", variant: "critical" },
};

interface RelatoDetalheModalProps {
  relato: Submissao | null;
  autorNome: string;
  justificativaRecusa: string | null;
  areasAtivas: Area[];
  areasMap: Record<string, string>;
  acoesAbertas: AcaoKanban[];
  acoesMap: Record<string, AcaoKanban>;
  perguntasMap: Record<string, string>;
  processing: boolean;
  onClose: () => void;
  onSaveTriagem: (
    relato: Submissao,
    changes: { novaAreaId: string; novaAcaoId: string }
  ) => Promise<void>;
  onRequestNovaAcao: (relato: Submissao) => void;
  onMarkSolucionado: (relato: Submissao) => Promise<void>;
  onRecusarRelato: (relatoId: string, justificativa: string) => Promise<void>;
}

function getStr(
  respostas: Record<string, unknown>,
  keys: string[]
): string | null {
  for (const k of keys) {
    const val = respostas[k];
    if (val !== null && val !== undefined && String(val).trim() !== "") {
      return String(val).trim();
    }
  }
  return null;
}

export function RelatoDetalheModal({
  relato,
  autorNome,
  justificativaRecusa,
  areasAtivas,
  areasMap,
  acoesAbertas,
  acoesMap,
  processing,
  onClose,
  onSaveTriagem,
  onRequestNovaAcao,
  onMarkSolucionado,
  onRecusarRelato,
}: RelatoDetalheModalProps) {
  const [areaDraft, setAreaDraft] = useState("");
  const [acaoDraft, setAcaoDraft] = useState("");
  const [savingTriagem, setSavingTriagem] = useState(false);

  const [showRecusaBox, setShowRecusaBox] = useState(false);
  const [justificativaInput, setJustificativaInput] = useState("");
  const [savingRecusa, setSavingRecusa] = useState(false);

  useEffect(() => {
    if (relato) {
      setAreaDraft(relato.area_destino_id ?? "");
      setAcaoDraft(relato.acao_id ?? "");
      setShowRecusaBox(false);
      setJustificativaInput("");
    }
  }, [relato]);

  const dadosEstruturados = useMemo(() => {
    if (!relato) return null;
    const r = relato.respostas_dinamicas ?? {};

    const assunto =
      getStr(r, [
        "Qual é o assunto da sua proposta?",
        "Em qual assunto sua ideia está relacionada?",
      ]) ??
      (relato.tipo === "ideia" ? "Inovação" : "Melhoria");

    const tituloIdeia = getStr(r, ["Qual é o nome da sua ideia?"]);

    const localMaquina = getStr(r, [
      "Em qual área acontece ou está relacionado esse problema?",
    ]);

    const descricao =
      getStr(r, [
        "Como funciona atualmente? O que poderia melhorar?",
        "Descreva sua ideia.",
      ]) ?? "Sem descrição detalhada informada.";

    const sugestao = getStr(r, [
      "Você tem alguma sugestão de como melhorar?",
      "Você conhece alguma ferramenta, tecnologia ou referência que poderia ajudar nessa ideia?",
    ]);

    const impacto = getStr(r, [
      "Qual é o principal impacto desse problema?",
      "Qual é o principal benefício que essa ideia poderia trazer?",
    ]);

    const viabilidade = getStr(r, [
      "Como você imagina que essa ideia poderia ser colocada em prática?",
    ]);

    const areaIndicadaEnvio = getStr(r, [
      "Qual área deve ser responsável pela avaliação dessa proposta?",
      "Qual área poderia avaliar ou apoiar essa ideia?",
    ]);

    const contato = getStr(r, ["Contato"]);

    return {
      assunto: tituloIdeia ? `${assunto} — ${tituloIdeia}` : assunto,
      localMaquina,
      descricao,
      sugestao,
      impacto,
      viabilidade,
      areaIndicadaEnvio,
      contato,
    };
  }, [relato]);

  if (!relato || !dadosEstruturados) return null;

  const isInovacao = relato.tipo === "ideia";
  const statusInfo = STATUS_BADGE_MAP[relato.status];
  const acaoVinculada = relato.acao_id ? acoesMap[relato.acao_id] : null;
  const podeEditarTriagem =
    relato.status !== "solucionado" && relato.status !== "recusado";

  const hasChanges =
    areaDraft !== (relato.area_destino_id ?? "") ||
    (acaoDraft !== (relato.acao_id ?? "") && acaoDraft !== "__CRIAR_NOVA__");

  async function handleSalvarAlteracoes() {
    if (!relato) return;
    setSavingTriagem(true);
    try {
      await onSaveTriagem(relato, {
        novaAreaId: areaDraft,
        novaAcaoId: acaoDraft,
      });
    } finally {
      setSavingTriagem(false);
    }
  }

  async function handleConfirmRecusa(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!relato || !justificativaInput.trim()) return;
    setSavingRecusa(true);
    try {
      await onRecusarRelato(relato.id, justificativaInput.trim());
      setShowRecusaBox(false);
      setJustificativaInput("");
    } finally {
      setSavingRecusa(false);
    }
  }

  return (
    <Modal
      open={Boolean(relato)}
      onClose={onClose}
      maxWidth="2xl"
      zIndexClassName="z-50"
      backdropClassName="bg-black/45 backdrop-blur-[1px]"
      bodyClassName="p-6 overflow-y-auto overscroll-contain space-y-5 flex-1"
      title={
        <>
          <span className="px-2.5 py-1 text-xs font-bold rounded bg-[#292D30] text-white">
            #{relato.codigo}
          </span>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded border ${
              isInovacao
                ? "bg-[#526B60]/10 text-[#526B60] border-[#526B60]/25"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            {isInovacao ? "Inovação" : "Melhoria"}
          </span>
          <Badge variant="neutral">
            {relato.area_destino_id
              ? areasMap[relato.area_destino_id] ?? "Área"
              : "Geral"}
          </Badge>
          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
        </>
      }
      footer={
        podeEditarTriagem ? (
          <div className="border-t border-gray-200 bg-gray-50 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowRecusaBox((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              Recusar Relato
            </button>

            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onClose}
              >
                Cancelar
              </Button>
              <button
                type="button"
                disabled={savingTriagem || processing || !hasChanges}
                onClick={handleSalvarAlteracoes}
                className="inline-flex items-center justify-center bg-[#526B60] hover:bg-[#43584F] text-white text-xs font-semibold px-5 py-2 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {savingTriagem ? "Salvando..." : "Salvar Alterações"}
              </button>
            </div>
          </div>
        ) : (
          <div className="border-t border-gray-200 bg-gray-50 px-6 py-3.5 flex items-center justify-end shrink-0">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
            >
              Fechar
            </Button>
          </div>
        )
      }
    >
      {/* Destaque Principal (O que importa primeiro) */}
      <div className="bg-[#F4F5F3] border border-gray-200 rounded-xl p-4">
        <h3 className="text-base font-bold text-[#292D30] leading-snug">
          {dadosEstruturados.assunto}
        </h3>

        {dadosEstruturados.localMaquina && (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 mt-1">
            <MapPin className="w-3.5 h-3.5 text-[#526B60] shrink-0" />
            <span>{dadosEstruturados.localMaquina}</span>
          </p>
        )}

        <p className="text-sm text-[#292D30] leading-relaxed mt-2.5 whitespace-pre-line">
          {dadosEstruturados.descricao}
        </p>

        {dadosEstruturados.sugestao && (
          <div className="bg-white border border-gray-200 rounded-lg p-3 mt-3">
            <span className="block text-xs font-bold uppercase text-[#526B60] mb-1">
              Sugestão do Colaborador
            </span>
            <p className="text-sm text-[#292D30] leading-relaxed whitespace-pre-line">
              {dadosEstruturados.sugestao}
            </p>
          </div>
        )}
      </div>

      {/* Informações Secundárias Compactas (Grid 2 Colunas) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div className="p-2.5 rounded-lg bg-white border border-gray-200">
          <span className="block font-semibold text-gray-500">
            Identificação / Contato
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#292D30] mt-0.5">
            <User className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            {autorNome}
            {dadosEstruturados.contato ? ` • ${dadosEstruturados.contato}` : ""}
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-white border border-gray-200">
          <span className="block font-semibold text-gray-500">
            Data de Registro
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#292D30] mt-0.5">
            <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            {new Date(relato.created_at).toLocaleDateString("pt-BR")}
          </span>
        </div>

        {dadosEstruturados.impacto && (
          <div className="p-2.5 rounded-lg bg-white border border-gray-200">
            <span className="block font-semibold text-gray-500">
              {isInovacao ? "Benefício Esperado" : "Impacto"}
            </span>
            <span className="font-medium text-[#292D30] mt-0.5 block">
              {dadosEstruturados.impacto}
            </span>
          </div>
        )}

        {(dadosEstruturados.areaIndicadaEnvio || dadosEstruturados.viabilidade) && (
          <div className="p-2.5 rounded-lg bg-white border border-gray-200">
            <span className="block font-semibold text-gray-500">
              {dadosEstruturados.areaIndicadaEnvio
                ? "Área indicada no envio"
                : "Viabilidade"}
            </span>
            <span className="font-medium text-[#292D30] mt-0.5 block">
              {dadosEstruturados.areaIndicadaEnvio ??
                dadosEstruturados.viabilidade}
            </span>
          </div>
        )}
      </div>

      {/* Ação Vinculada Atual */}
      {acaoVinculada && (
        <div className="p-3 rounded-lg bg-[#EAF0ED]/70 border border-[#526B60]/30 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <FolderKanban className="w-4 h-4 text-[#526B60] shrink-0" />
            <span className="font-bold text-[#292D30] shrink-0">
              {formatCodigoAcao(acaoVinculada.codigo)}
            </span>
            <span className="text-[#292D30] truncate">
              • {acaoVinculada.titulo}
            </span>
          </div>

          {relato.status === "em_andamento" && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={processing}
              onClick={() => onMarkSolucionado(relato)}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Marcar Solucionado
            </Button>
          )}
        </div>
      )}

      {/* Justificativa de Recusa se já recusado */}
      {relato.status === "recusado" && justificativaRecusa && (
        <div className="p-3 rounded-lg bg-critico-light border border-critico/30 text-xs text-critico">
          <span className="font-semibold block">
            Justificativa da Recusa:
          </span>
          <span>{justificativaRecusa}</span>
        </div>
      )}

      {/* Seção de Triagem e Encaminhamento */}
      {podeEditarTriagem && (
        <div className="pt-4 border-t border-gray-200 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Triagem e Encaminhamento
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#292D30]">
                Área Responsável
              </label>
              <select
                value={areaDraft}
                onChange={(e) => setAreaDraft(e.target.value)}
                className="w-full h-9 px-3 text-xs bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
              >
                <option value="">Selecione a área destino</option>
                {areasAtivas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#292D30]">
                Vincular a uma Ação do Kanban
              </label>
              <select
                value={acaoDraft}
                disabled={processing}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "__CRIAR_NOVA__") {
                    onRequestNovaAcao(relato);
                    return;
                  }
                  setAcaoDraft(val);
                }}
                className="w-full h-9 px-3 text-xs bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
              >
                <option value="">
                  {relato.acao_id
                    ? "Trocar Ação Vinculada..."
                    : "Selecione uma ação existente..."}
                </option>
                <option
                  value="__CRIAR_NOVA__"
                  className="font-semibold text-[#526B60]"
                >
                  + Criar Nova Ação no Kanban
                </option>
                {acoesAbertas.map((acao) => (
                  <option key={acao.id} value={acao.id}>
                    {formatCodigoAcao(acao.codigo)} • {acao.titulo}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Caixa de Justificativa de Recusa (abre apenas ao clicar no botão do rodapé) */}
          {showRecusaBox && (
            <form
              onSubmit={handleConfirmRecusa}
              className="p-3.5 rounded-lg bg-red-50 border border-red-200 space-y-3"
            >
              <label className="block text-xs font-semibold text-red-700">
                Justificativa da Recusa *
              </label>
              <textarea
                rows={2}
                required
                value={justificativaInput}
                onChange={(e) => setJustificativaInput(e.target.value)}
                placeholder="Informe o motivo técnico para arquivar este relato"
                className="w-full p-2.5 text-xs bg-white text-[#292D30] border border-red-200 rounded-md focus:outline-none focus:border-red-400"
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowRecusaBox(false)}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  size="sm"
                  disabled={savingRecusa || !justificativaInput.trim()}
                >
                  {savingRecusa ? "Recusando..." : "Confirmar Recusa"}
                </Button>
              </div>
            </form>
          )}
        </div>
      )}
    </Modal>
  );
}

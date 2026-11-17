"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Square,
  Pencil,
  Plus,
  RotateCcw,
  ArrowRight,
  CheckCircle2,
  Trash2,
  Sparkles,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

export interface ChecklistItemOs {
  id: string;
  texto: string;
}

export interface EtapaOs {
  id: string;
  titulo: string;
  entraQuando: string;
  checklist: ChecklistItemOs[];
  saiQuando: string;
  proximoDestino: string;
  statusValidacao: "validado" | "a_validar";
}

const STORAGE_KEY = "gr_fluxo_os_etapas_v1";

const DEFAULT_ETAPAS_OS: EtapaOs[] = [
  {
    id: "os-etapa-1",
    titulo: "Pedido",
    entraQuando: "O cliente fez o pedido",
    checklist: [
      { id: "os-1-1", texto: "Medida da peça" },
      { id: "os-1-2", texto: "Quantidade" },
      { id: "os-1-3", texto: "Material" },
      { id: "os-1-4", texto: "Prazo desejado" },
      { id: "os-1-5", texto: "Contato do cliente" },
    ],
    saiQuando: "Pedido completo registrado",
    proximoDestino: "segue para 2. Orçamento e desenho",
    statusValidacao: "validado",
  },
  {
    id: "os-etapa-2",
    titulo: "Orçamento e desenho",
    entraQuando: "Pedido completo",
    checklist: [
      { id: "os-2-1", texto: "Desenho feito e na revisão certa" },
      { id: "os-2-2", texto: "Orçamento aprovado pelo cliente" },
      { id: "os-2-3", texto: "Prazo confirmado" },
      { id: "os-2-4", texto: "OS aberta" },
    ],
    saiQuando: "OS aberta com desenho e plano",
    proximoDestino: "segue para 3. Produção",
    statusValidacao: "a_validar",
  },
  {
    id: "os-etapa-3",
    titulo: "Produção",
    entraQuando: "OS com desenho e plano",
    checklist: [
      { id: "os-3-1", texto: "Material separado" },
      { id: "os-3-2", texto: "Desenho com quem vai fazer" },
      { id: "os-3-3", texto: "Peça conferida com o desenho" },
    ],
    saiQuando: "Peça pronta e conferida",
    proximoDestino: "segue para 4. Entrega",
    statusValidacao: "a_validar",
  },
  {
    id: "os-etapa-4",
    titulo: "Entrega",
    entraQuando: "Peça pronta e conferida",
    checklist: [
      { id: "os-4-1", texto: "Peça embalada" },
      { id: "os-4-2", texto: "Nota emitida" },
      { id: "os-4-3", texto: "Cliente avisado" },
      { id: "os-4-4", texto: "Passo a passo registrado" },
    ],
    saiQuando: "Cliente recebeu",
    proximoDestino: "fim do fluxo",
    statusValidacao: "a_validar",
  },
];

interface FluxoOsInterativoProps {
  hideHeader?: boolean;
  canEdit?: boolean;
}

export function FluxoOsInterativo({
  hideHeader = false,
  canEdit = false,
}: FluxoOsInterativoProps) {
  const [etapas, setEtapas] = useState<EtapaOs[]>(DEFAULT_ETAPAS_OS);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);

  // Modal de edição / criação
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitulo, setDraftTitulo] = useState("");
  const [draftEntraQuando, setDraftEntraQuando] = useState("");
  const [draftSaiQuando, setDraftSaiQuando] = useState("");
  const [draftProximoDestino, setDraftProximoDestino] = useState("");
  const [draftStatusValidacao, setDraftStatusValidacao] = useState<
    "validado" | "a_validar"
  >("a_validar");
  const [draftChecklist, setDraftChecklist] = useState<ChecklistItemOs[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEtapas(parsed);
        }
      }
    } catch {
      // Fallback para etapas padrão
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(etapas));
    } catch {
      // Ignora erro de storage
    }
  }, [etapas, hydrated]);

  const simulacao = useMemo(() => {
    let totalItens = 0;
    let itensConferidos = 0;
    let etapaAtualIdx = -1;

    etapas.forEach((etapa, idx) => {
      const totalEtapa = etapa.checklist.length;
      const feitosEtapa = etapa.checklist.filter(
        (item) => checkedIds[item.id]
      ).length;
      totalItens += totalEtapa;
      itensConferidos += feitosEtapa;

      if (etapaAtualIdx === -1 && feitosEtapa < totalEtapa) {
        etapaAtualIdx = idx;
      }
    });

    const progressoPercent =
      totalItens > 0 ? Math.round((itensConferidos / totalItens) * 100) : 0;
    const fluxoConcluido = totalItens > 0 && itensConferidos === totalItens;

    return {
      totalItens,
      itensConferidos,
      progressoPercent,
      etapaAtualIdx,
      fluxoConcluido,
    };
  }, [etapas, checkedIds]);

  function toggleChecklistItem(itemId: string) {
    setCheckedIds((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  }

  function handleResetSimulacao() {
    setCheckedIds({});
  }

  function openEditModal(etapa: EtapaOs) {
    if (!canEdit) return;
    setEditingId(etapa.id);
    setDraftTitulo(etapa.titulo);
    setDraftEntraQuando(etapa.entraQuando);
    setDraftSaiQuando(etapa.saiQuando);
    setDraftProximoDestino(etapa.proximoDestino);
    setDraftStatusValidacao(etapa.statusValidacao);
    setDraftChecklist(etapa.checklist.map((c) => ({ ...c })));
    setModalOpen(true);
  }

  function openNewEtapaModal() {
    if (!canEdit) return;
    const proximoNum = etapas.length + 1;
    setEditingId(null);
    setDraftTitulo("");
    setDraftEntraQuando("");
    setDraftSaiQuando("");
    setDraftProximoDestino(`segue para ${proximoNum + 1}. Próxima etapa`);
    setDraftStatusValidacao("a_validar");
    setDraftChecklist([
      { id: `item-${Date.now()}-1`, texto: "Conferência inicial" },
    ]);
    setModalOpen(true);
  }

  function handleAddChecklistRow() {
    setDraftChecklist((prev) => [
      ...prev,
      { id: `item-${Date.now()}-${prev.length + 1}`, texto: "" },
    ]);
  }

  function handleUpdateChecklistRow(id: string, texto: string) {
    setDraftChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, texto } : item))
    );
  }

  function handleRemoveChecklistRow(id: string) {
    setDraftChecklist((prev) => prev.filter((item) => item.id !== id));
  }

  function handleSaveModal(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!draftTitulo.trim()) return;

    const checklistLimpo = draftChecklist
      .map((c) => ({ ...c, texto: c.texto.trim() }))
      .filter((c) => c.texto !== "");

    if (editingId) {
      setEtapas((prev) =>
        prev.map((et) =>
          et.id === editingId
            ? {
                ...et,
                titulo: draftTitulo.trim(),
                entraQuando: draftEntraQuando.trim() || "Etapa anterior",
                checklist: checklistLimpo,
                saiQuando: draftSaiQuando.trim() || "Etapa concluída",
                proximoDestino: draftProximoDestino.trim() || "próxima etapa",
                statusValidacao: draftStatusValidacao,
              }
            : et
        )
      );
    } else {
      const novaEtapa: EtapaOs = {
        id: `os-etapa-${Date.now()}`,
        titulo: draftTitulo.trim(),
        entraQuando: draftEntraQuando.trim() || "Etapa anterior concluída",
        checklist: checklistLimpo,
        saiQuando: draftSaiQuando.trim() || "Critério de saída atendido",
        proximoDestino: draftProximoDestino.trim() || "fim do fluxo",
        statusValidacao: draftStatusValidacao,
      };
      setEtapas((prev) => [...prev, novaEtapa]);
    }

    setModalOpen(false);
  }

  function handleDeleteEtapa() {
    if (!editingId || etapas.length <= 1) return;
    setEtapas((prev) => prev.filter((et) => et.id !== editingId));
    setModalOpen(false);
  }

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Cabeçalho Institucional Exclusivo para Impressão A4 */}
      <div className="hidden print:flex items-center justify-between border-b-2 border-[#292D30] pb-2.5 mb-3">
        <div className="flex items-center gap-3">
          <img
            src="/logopreta.png"
            alt="Logo da empresa"
            className="h-10 w-auto object-contain"
          />
          <div className="h-7 w-px bg-gray-300" />
          <div>
            <h2 className="text-base font-extrabold tracking-tight text-[#292D30] leading-tight">
              FLUXO PADRÃO DA ORDEM DE SERVIÇO (OS)
            </h2>
            <p className="text-[11px] text-gray-600">
              Padrão Operacional · Do Pedido à Entrega
            </p>
          </div>
        </div>
        <div className="text-right text-[11px] text-gray-600">
          <p className="font-semibold text-[#292D30]">Emissão para Fábrica</p>
          <p>{new Date().toLocaleDateString("pt-BR")}</p>
        </div>
      </div>

      {/* Cabeçalho + Barra de Simulação Interativa da OS */}
      <div className="bg-white border border-gray-300/85 shadow-sm rounded-2xl p-6 space-y-5 print:hidden">
        {!hideHeader && (
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold text-[#292D30]">Fluxo da OS</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              O caminho completo do serviço na fábrica, do pedido à entrega.
              Cada etapa possui critérios claros de entrada, checklist de
              conferência e saída — e evolui continuamente com as melhorias
              propostas pela equipe.
            </p>
          </div>
        )}

        {/* Simulador Interativo: OS #1042 */}
        <div className="p-4 rounded-xl bg-[#F4F5F3] border border-gray-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-md bg-[#292D30] text-white text-xs font-bold">
                Simulador Interativo: OS #1042
              </span>
              {simulacao.fluxoConcluido ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EAF0ED] text-[#526B60] border border-[#526B60]/30 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  OS concluída e entregue ao cliente
                </span>
              ) : (
                <span className="text-xs font-semibold text-[#292D30]">
                  Etapa atual:{" "}
                  <span className="text-[#526B60]">
                    {simulacao.etapaAtualIdx + 1}.{" "}
                    {etapas[simulacao.etapaAtualIdx]?.titulo}
                  </span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#292D30]">
                {simulacao.itensConferidos}/{simulacao.totalItens} itens (
                {simulacao.progressoPercent}%)
              </span>
              <button
                type="button"
                onClick={handleResetSimulacao}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-[#292D30] border border-gray-300 hover:bg-gray-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#526B60]" />
                Reiniciar simulação
              </button>
            </div>
          </div>

          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#526B60] transition-all duration-300"
              style={{ width: `${simulacao.progressoPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Grade Sequencial das Etapas da OS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 print:grid print:grid-cols-4 print:gap-3 print:w-full print:h-[calc(100vh-28mm)]">
        {etapas.map((etapa, index) => {
          const totalEtapa = etapa.checklist.length;
          const feitosEtapa = etapa.checklist.filter(
            (item) => checkedIds[item.id]
          ).length;
          const etapaCompleta = totalEtapa > 0 && feitosEtapa === totalEtapa;

          return (
            <div
              key={etapa.id}
              className="bg-white border border-gray-300/85 border-t-4 border-t-[#526B60] shadow-sm rounded-2xl p-5 flex flex-col justify-between gap-4 print:rounded-xl print:p-3 print:shadow-none print:border-gray-400 print:h-full print:break-inside-avoid"
            >
              <div className="space-y-4 print:space-y-2.5">
                {/* Cabeçalho do Card da Etapa */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-[#292D30] text-white text-xs font-bold flex items-center justify-center shrink-0 print:w-6 print:h-6 print:text-[11px]">
                      {index + 1}
                    </span>
                    <h4 className="text-base font-bold text-[#292D30] leading-snug print:text-sm">
                      {etapa.titulo}
                    </h4>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-bold shrink-0 print:hidden ${
                      etapaCompleta
                        ? "bg-[#EAF0ED] text-[#526B60]"
                        : "bg-[#F4F5F3] text-gray-600"
                    }`}
                  >
                    {feitosEtapa}/{totalEtapa}
                  </span>
                </div>

                {/* ENTRA QUANDO */}
                <div className="space-y-1">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 print:text-[10px]">
                    Entra quando
                  </span>
                  <p className="text-xs font-medium text-[#292D30] bg-[#F8F9F8] border border-gray-200 rounded-lg px-3 py-2 print:px-2.5 print:py-1.5 print:text-[11px]">
                    {etapa.entraQuando}
                  </p>
                </div>

                {/* O QUE CONFERIR */}
                <div className="space-y-2 print:space-y-1.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 print:text-[10px]">
                    O que conferir
                  </span>
                  <ul className="space-y-1.5 print:hidden">
                    {etapa.checklist.map((item) => {
                      const marcado = Boolean(checkedIds[item.id]);
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => toggleChecklistItem(item.id)}
                            className={`w-full flex items-start gap-2 text-left px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                              marcado
                                ? "bg-[#EAF0ED]/70 border-[#526B60]/30 text-[#292D30] font-medium"
                                : "bg-white border-gray-200 text-gray-700 hover:bg-[#F8F9F8]"
                            }`}
                          >
                            {marcado ? (
                              <CheckSquare className="w-4 h-4 text-[#526B60] shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                            )}
                            <span
                              className={
                                marcado ? "line-through text-gray-500" : ""
                              }
                            >
                              {item.texto}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Checklist Limpo para Impressão Física (☐ vazios) */}
                  <ul className="hidden print:block space-y-1.5">
                    {etapa.checklist.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start gap-2 text-[11px] text-[#292D30] leading-snug border-b border-gray-100 pb-1"
                      >
                        <span className="font-bold text-xs leading-none mt-0.5">
                          ☐
                        </span>
                        <span>{item.texto}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* SAI QUANDO */}
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 print:text-[10px]">
                    Sai quando
                  </span>
                  <div
                    className={`rounded-lg px-3 py-2 border text-xs transition-colors print:px-2.5 print:py-1.5 print:text-[11px] print:bg-[#F4F5F3] print:border-gray-300 print:text-[#292D30] ${
                      etapaCompleta
                        ? "bg-[#EAF0ED] border-[#526B60]/40 text-[#526B60]"
                        : "bg-[#F8F9F8] border-gray-200 text-[#292D30]"
                    }`}
                  >
                    <p className="font-semibold">{etapa.saiQuando}</p>
                    <p className="text-[11px] mt-0.5 opacity-90 print:font-semibold print:text-[#526B60]">
                      → {etapa.proximoDestino}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rodapé do Card (Oculto na Impressão) */}
              <div className="pt-3 border-t border-gray-200 flex items-center justify-between gap-2 print:hidden">
                {etapa.statusValidacao === "validado" ? (
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#EAF0ED] text-[#526B60] border border-[#526B60]/30">
                    Validado
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#FDF6EB] text-[#D49A42] border border-[#D49A42]/30">
                    Versão inicial · a validar
                  </span>
                )}

                {canEdit && (
                  <button
                    type="button"
                    onClick={() => openEditModal(etapa)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-gray-600 hover:text-[#292D30] hover:bg-[#F4F5F3] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Editar
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Botão + Adicionar etapa (Apenas Gestor / Diretoria) */}
      {canEdit && (
        <div className="flex justify-center print:hidden">
          <button
            type="button"
            onClick={openNewEtapaModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white text-[#292D30] border border-gray-300 hover:border-[#526B60] hover:text-[#526B60] shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Adicionar etapa
          </button>
        </div>
      )}

      {/* Atalho Contextual para o Programa de Melhorias */}
      <div className="bg-white border border-gray-300/85 shadow-sm rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-10 h-10 rounded-xl bg-[#526B60]/10 text-[#526B60] flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-[#292D30]">
            Identificou algum gargalo ou falha recorrente em uma dessas etapas
            da OS?
          </p>
        </div>

        <Link
          href="/nova-submissao"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#526B60] hover:bg-[#465C52] text-white transition-colors shrink-0"
        >
          Propor Melhoria nesta Etapa
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Modal de Edição / Adição de Etapa */}
      {canEdit && (
        <Modal
          open={modalOpen}
        onClose={() => setModalOpen(false)}
        maxWidth="lg"
        title={
          <h3 className="text-base font-bold text-[#292D30]">
            {editingId ? "Editar Etapa da OS" : "Adicionar Nova Etapa da OS"}
          </h3>
        }
      >
        <form onSubmit={handleSaveModal} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                Título da Etapa *
              </label>
              <input
                type="text"
                required
                value={draftTitulo}
                onChange={(e) => setDraftTitulo(e.target.value)}
                placeholder="Ex: Tratamento Superficial / Pintura"
                className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                Status de Validação
              </label>
              <select
                value={draftStatusValidacao}
                onChange={(e) =>
                  setDraftStatusValidacao(
                    e.target.value as "validado" | "a_validar"
                  )
                }
                className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              >
                <option value="validado">Validado</option>
                <option value="a_validar">Versão inicial · a validar</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
              Entra quando
            </label>
            <input
              type="text"
              value={draftEntraQuando}
              onChange={(e) => setDraftEntraQuando(e.target.value)}
              placeholder="Ex: Peça usinada e conferida"
              className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600">
                O que conferir (Checklist)
              </label>
              <button
                type="button"
                onClick={handleAddChecklistRow}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#526B60] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar item
              </button>
            </div>
            <div className="space-y-2">
              {draftChecklist.map((item, idx) => (
                <div key={item.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item.texto}
                    onChange={(e) =>
                      handleUpdateChecklistRow(item.id, e.target.value)
                    }
                    placeholder={`Item de conferência ${idx + 1}`}
                    className="flex-1 h-9 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveChecklistRow(item.id)}
                    aria-label="Remover item"
                    className="p-2 rounded-lg text-gray-400 hover:text-[#C64B45] hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                Sai quando
              </label>
              <input
                type="text"
                value={draftSaiQuando}
                onChange={(e) => setDraftSaiQuando(e.target.value)}
                placeholder="Ex: Peça pintada e seca"
                className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                Destino seguinte (→)
              </label>
              <input
                type="text"
                value={draftProximoDestino}
                onChange={(e) => setDraftProximoDestino(e.target.value)}
                placeholder="Ex: segue para 4. Entrega"
                className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-gray-200 flex items-center justify-between gap-3">
            {editingId && etapas.length > 1 ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleDeleteEtapa}
                className="text-[#C64B45] border-[#C64B45]/30 hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Excluir etapa
              </Button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Salvar Etapa
              </Button>
            </div>
          </div>
        </form>
        </Modal>
      )}
    </div>
  );
}

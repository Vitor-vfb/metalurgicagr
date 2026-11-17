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
  Building2,
  Search,
  Copy,
  Printer,
  Layers,
  AlertTriangle,
} from "lucide-react";
import type { EtapaProcessoItem, ProcessoFluxo } from "@/types/database";
import {
  AREAS_PROCESSOS_PADRAO,
  FLUXO_PADRAO_PREVIEW,
  atualizarFluxoProcesso,
  criarFluxoProcesso,
  excluirFluxoProcesso,
  listarFluxosProcessos,
  renumerarEtapas,
  restaurarFluxoPadraoProcesso,
} from "@/services/processos.service";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { NovoFluxoModal } from "./NovoFluxoModal";

type TipoFluxoFiltro = "todos" | "padrao" | "personalizados";

interface FluxoOsInterativoProps {
  canEdit?: boolean;
  usuarioId?: string | null;
  usuarioNome?: string | null;
}

export function FluxoOsInterativo({
  canEdit = false,
  usuarioId = null,
  usuarioNome = null,
}: FluxoOsInterativoProps) {
  const [fluxos, setFluxos] = useState<ProcessoFluxo[]>([
    FLUXO_PADRAO_PREVIEW,
  ]);
  const [selectedFluxoId, setSelectedFluxoId] = useState<string>(
    FLUXO_PADRAO_PREVIEW.id
  );
  const [areasOpcoes, setAreasOpcoes] = useState<string[]>(
    AREAS_PROCESSOS_PADRAO
  );
  const [loading, setLoading] = useState(true);
  const [savingFlow, setSavingFlow] = useState(false);
  const [tabelaPendente, setTabelaPendente] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Filtros da Biblioteca de Fluxos
  const [busca, setBusca] = useState("");
  const [filtroArea, setFiltroArea] = useState<string>("todas");
  const [filtroTipo, setFiltroTipo] = useState<TipoFluxoFiltro>("todos");

  // Simulador do fluxo ativo
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  // Modal de Novo Fluxo / Duplicar
  const [novoModalOpen, setNovoModalOpen] = useState(false);
  const [baseFluxoDuplicar, setBaseFluxoDuplicar] =
    useState<ProcessoFluxo | null>(null);

  // Modal de edição / criação de etapa individual no fluxo ativo
  const [etapaModalOpen, setEtapaModalOpen] = useState(false);
  const [editingEtapaId, setEditingEtapaId] = useState<string | null>(null);
  const [draftTitulo, setDraftTitulo] = useState("");
  const [draftArea, setDraftArea] = useState("Produção");
  const [draftPosicao, setDraftPosicao] = useState<string>("end");
  const [draftMarcoEntrada, setDraftMarcoEntrada] = useState("");
  const [draftMarcoSaida, setDraftMarcoSaida] = useState("");
  const [draftStatusValidacao, setDraftStatusValidacao] = useState<
    "validado" | "a_validar"
  >("a_validar");
  const [draftChecklist, setDraftChecklist] = useState<
    { id: string; texto: string }[]
  >([]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await listarFluxosProcessos();
        setFluxos(res.fluxos);
        setAreasOpcoes(res.areasOpcoes);
        setTabelaPendente(res.tabelaPendente);
        if (res.erroBanco) {
          setFeedbackMsg({ type: "error", text: res.erroBanco });
        }
        if (res.fluxos.length > 0) {
          setSelectedFluxoId(res.fluxos[0].id);
        }
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const fluxoAtivo = useMemo(() => {
    return (
      fluxos.find((f) => f.id === selectedFluxoId) ??
      fluxos[0] ??
      FLUXO_PADRAO_PREVIEW
    );
  }, [fluxos, selectedFluxoId]);

  const etapas = fluxoAtivo.etapas;

  const areasPresentesNosFluxos = useMemo(() => {
    const set = new Set<string>();
    fluxos.forEach((f) => {
      if (f.categoria_ou_area && f.categoria_ou_area !== "Geral / Ponta a Ponta") {
        set.add(f.categoria_ou_area);
      }
      f.etapas.forEach((e) => {
        if (e.area_responsavel && e.area_responsavel !== "Não se aplica") {
          set.add(e.area_responsavel);
        }
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [fluxos]);

  const fluxosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return fluxos.filter((f) => {
      if (filtroTipo === "padrao" && !f.is_padrao) return false;
      if (filtroTipo === "personalizados" && f.is_padrao) return false;

      if (filtroArea !== "todas") {
        const matchCat = f.categoria_ou_area === filtroArea;
        const matchEtapa = f.etapas.some(
          (e) => e.area_responsavel === filtroArea
        );
        if (!matchCat && !matchEtapa) return false;
      }

      if (q) {
        const matchTitulo = f.titulo.toLowerCase().includes(q);
        const matchDesc = f.descricao.toLowerCase().includes(q);
        const matchEtapa = f.etapas.some(
          (e) =>
            e.titulo.toLowerCase().includes(q) ||
            e.area_responsavel.toLowerCase().includes(q)
        );
        if (!matchTitulo && !matchDesc && !matchEtapa) return false;
      }

      return true;
    });
  }, [fluxos, busca, filtroArea, filtroTipo]);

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

  function handleSelectFluxo(id: string) {
    setSelectedFluxoId(id);
    setCheckedIds({});
  }

  function toggleChecklistItem(itemId: string) {
    setCheckedIds((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  }

  function handleResetSimulacao() {
    setCheckedIds({});
  }

  async function persistirEtapasNoFluxoAtivo(
    novasEtapas: EtapaProcessoItem[]
  ) {
    setFeedbackMsg(null);
    const otimista: ProcessoFluxo = {
      ...fluxoAtivo,
      etapas: renumerarEtapas(novasEtapas),
      updated_at: new Date().toISOString(),
    };
    try {
      const salvo = await atualizarFluxoProcesso(otimista);
      setFluxos((prev) =>
        prev.map((f) => (f.id === salvo.id ? salvo : f))
      );
      setFeedbackMsg({
        type: "success",
        text: "Alterações salvas no Supabase com sucesso.",
      });
    } catch (err) {
      setFeedbackMsg({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Erro ao salvar alterações no banco de dados.",
      });
    }
  }

  async function handleSaveNovoFluxo(input: {
    titulo: string;
    descricao: string;
    categoria_ou_area: string;
    etapas: EtapaProcessoItem[];
  }) {
    setSavingFlow(true);
    setFeedbackMsg(null);
    try {
      const salvo = await criarFluxoProcesso({
        ...input,
        criado_por_id: usuarioId,
        criado_por_nome: usuarioNome,
      });
      setFluxos((prev) => [prev[0], salvo, ...prev.slice(1)].filter(Boolean));
      setSelectedFluxoId(salvo.id);
      setCheckedIds({});
      setNovoModalOpen(false);
      setBaseFluxoDuplicar(null);
      setFeedbackMsg({
        type: "success",
        text: `Fluxo "${salvo.titulo}" salvo no Supabase.`,
      });
    } finally {
      setSavingFlow(false);
    }
  }

  async function handleDeleteFluxo(fluxo: ProcessoFluxo) {
    if (!canEdit || fluxo.is_padrao) return;
    const ok = window.confirm(
      `Tem certeza que deseja excluir o fluxo "${fluxo.titulo}"?`
    );
    if (!ok) return;

    setFeedbackMsg(null);
    try {
      await excluirFluxoProcesso(fluxo.id);
      const restantes = fluxos.filter((f) => f.id !== fluxo.id);
      setFluxos(restantes);
      if (selectedFluxoId === fluxo.id && restantes.length > 0) {
        setSelectedFluxoId(restantes[0].id);
        setCheckedIds({});
      }
      setFeedbackMsg({
        type: "success",
        text: `Fluxo "${fluxo.titulo}" excluído com sucesso.`,
      });
    } catch (err) {
      setFeedbackMsg({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Não foi possível excluir o fluxo.",
      });
    }
  }

  function openEditModal(etapa: EtapaProcessoItem) {
    if (!canEdit) return;
    const idx = etapas.findIndex((e) => e.id === etapa.id);
    setEditingEtapaId(etapa.id);
    setDraftTitulo(etapa.titulo);
    setDraftArea(etapa.area_responsavel || "Produção");
    setDraftPosicao(idx <= 0 ? "start" : `after:${etapas[idx - 1].id}`);
    setDraftMarcoEntrada(etapa.marco_entrada);
    setDraftMarcoSaida(etapa.marco_saida);
    setDraftStatusValidacao(etapa.status_validacao);
    setDraftChecklist(etapa.checklist.map((c) => ({ ...c })));
    setEtapaModalOpen(true);
  }

  function openNewEtapaModal(afterEtapaId?: string) {
    if (!canEdit) return;
    setEditingEtapaId(null);
    setDraftTitulo("");
    setDraftArea(areasOpcoes[0] ?? "Produção");
    setDraftPosicao(afterEtapaId ? `after:${afterEtapaId}` : "end");
    setDraftMarcoEntrada("");
    setDraftMarcoSaida("");
    setDraftStatusValidacao("a_validar");
    setDraftChecklist([
      { id: `item-${Date.now()}-1`, texto: "Conferência inicial" },
    ]);
    setEtapaModalOpen(true);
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

  function inserirNaPosicao(
    listaBase: EtapaProcessoItem[],
    etapaItem: EtapaProcessoItem,
    posicao: string
  ): EtapaProcessoItem[] {
    if (posicao === "start") {
      return [etapaItem, ...listaBase];
    }
    if (posicao.startsWith("after:")) {
      const targetId = posicao.slice("after:".length);
      const targetIdx = listaBase.findIndex((e) => e.id === targetId);
      if (targetIdx !== -1) {
        const copy = [...listaBase];
        copy.splice(targetIdx + 1, 0, etapaItem);
        return copy;
      }
    }
    return [...listaBase, etapaItem];
  }

  async function handleSaveEtapaModal(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canEdit || !draftTitulo.trim()) return;

    const checklistLimpo = draftChecklist
      .map((c) => ({ ...c, texto: c.texto.trim() }))
      .filter((c) => c.texto !== "");

    let proximas: EtapaProcessoItem[];
    if (editingEtapaId) {
      const atual = etapas.find((et) => et.id === editingEtapaId);
      if (!atual) return;
      const editada: EtapaProcessoItem = {
        ...atual,
        titulo: draftTitulo.trim(),
        area_responsavel: draftArea,
        marco_entrada: draftMarcoEntrada.trim() || "Etapa anterior concluída",
        checklist: checklistLimpo,
        marco_saida: draftMarcoSaida.trim() || "Critério de saída atendido",
        status_validacao: draftStatusValidacao,
      };
      const semAtual = etapas.filter((et) => et.id !== editingEtapaId);
      proximas = inserirNaPosicao(semAtual, editada, draftPosicao);
    } else {
      const novaEtapa: EtapaProcessoItem = {
        id: `etapa-${Date.now()}`,
        numero: etapas.length + 1,
        titulo: draftTitulo.trim(),
        area_responsavel: draftArea,
        marco_entrada: draftMarcoEntrada.trim() || "Etapa anterior concluída",
        checklist: checklistLimpo,
        marco_saida: draftMarcoSaida.trim() || "Critério de saída atendido",
        status_validacao: draftStatusValidacao,
      };
      proximas = inserirNaPosicao(etapas, novaEtapa, draftPosicao);
    }

    setEtapaModalOpen(false);
    await persistirEtapasNoFluxoAtivo(proximas);
  }

  async function handleDeleteEtapaById(id: string) {
    if (!canEdit || etapas.length <= 1) return;
    const alvo = etapas.find((e) => e.id === id);
    const ok = window.confirm(
      `Tem certeza que deseja excluir a etapa "${
        alvo?.titulo ?? ""
      }"? As etapas restantes serão renumeradas automaticamente.`
    );
    if (!ok) return;
    const proximas = etapas.filter((et) => et.id !== id);
    if (etapaModalOpen && editingEtapaId === id) {
      setEtapaModalOpen(false);
    }
    await persistirEtapasNoFluxoAtivo(proximas);
  }

  async function handleRestaurarPadrao() {
    if (!canEdit || !fluxoAtivo.is_padrao) return;
    const ok = window.confirm(
      "Tem certeza que deseja restaurar as etapas originais? Todas as alterações e etapas extras serão substituídas pelo fluxo padrão."
    );
    if (!ok) return;
    setFeedbackMsg(null);
    try {
      const restaurado = await restaurarFluxoPadraoProcesso(fluxoAtivo.id);
      setFluxos((prev) =>
        prev.map((f) => (f.id === restaurado.id ? restaurado : f))
      );
      setSelectedFluxoId(restaurado.id);
      setCheckedIds({});
      setFeedbackMsg({
        type: "success",
        text: "Fluxo padrão restaurado com sucesso no Supabase.",
      });
    } catch (err) {
      setFeedbackMsg({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Não foi possível restaurar o fluxo padrão.",
      });
    }
  }

  const areasDisponiveisModal = useMemo(() => {
    if (!draftArea || areasOpcoes.includes(draftArea)) return areasOpcoes;
    return [draftArea, ...areasOpcoes];
  }, [areasOpcoes, draftArea]);

  return (
    <div className="space-y-6 print:space-y-0">
      {tabelaPendente && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-start gap-2.5 print:hidden">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">
              Tabela processos_fluxos ainda não encontrada no Supabase
            </p>
            <p className="mt-0.5">
              Exibindo o modelo padrão em modo de visualização. Execute o script{" "}
              <code className="font-mono font-semibold">
                supabase/processos_fluxos.sql
              </code>{" "}
              no SQL Editor do Supabase para habilitar a gravação compartilhada
              em tempo real.
            </p>
          </div>
        </div>
      )}

      {feedbackMsg && (
        <div
          className={`px-4 py-2.5 rounded-xl border text-xs font-medium print:hidden ${
            feedbackMsg.type === "success"
              ? "bg-[#EAF0ED] border-[#526B60]/30 text-[#526B60]"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {feedbackMsg.text}
        </div>
      )}

      {/* 1. BIBLIOTECA DE FLUXOS MAPEADOS (Oculta na impressão) */}
      <section className="bg-white border border-gray-300/85 shadow-sm rounded-2xl p-6 space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#292D30] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#526B60]" />
              Fluxos Mapeados
            </h2>
            <p className="text-xs text-gray-600 mt-0.5">
              Selecione um processo abaixo para visualizar etapas, simular
              checklists ou imprimir em A4
            </p>
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={() => {
                setBaseFluxoDuplicar(null);
                setNovoModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#526B60] hover:bg-[#465C52] text-white shadow-xs transition-colors cursor-pointer self-start sm:self-center shrink-0"
            >
              <Plus className="w-4 h-4" />
              Novo Fluxo de Processo
            </button>
          )}
        </div>

        {/* Barra de Busca e Filtros */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar processo por nome, etapa ou palavra-chave..."
              className="w-full h-9 pl-9 pr-3 text-xs bg-[#F8F9F8] focus:bg-white text-[#292D30] border border-gray-200 rounded-lg focus:outline-none focus:border-[#526B60]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex bg-[#F4F5F3] border border-gray-200 rounded-lg p-0.5">
              {(
                [
                  { id: "todos", label: "Todos" },
                  { id: "padrao", label: "Fluxo Padrão" },
                  { id: "personalizados", label: "Fluxos Personalizados" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFiltroTipo(opt.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    filtroTipo === opt.id
                      ? "bg-[#292D30] text-white"
                      : "text-gray-600 hover:text-[#292D30]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <select
              value={filtroArea}
              onChange={(e) => setFiltroArea(e.target.value)}
              aria-label="Filtrar por área envolvida"
              className="h-9 px-2.5 text-xs font-medium bg-[#F8F9F8] text-[#292D30] border border-gray-200 rounded-lg focus:outline-none focus:border-[#526B60]"
            >
              <option value="todas">Todas as áreas</option>
              {areasPresentesNosFluxos.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Cards Compactos dos Fluxos Salvos */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            <div className="h-28 t-skeleton rounded-xl" />
            <div className="h-28 t-skeleton rounded-xl" />
          </div>
        ) : fluxosFiltrados.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#F8F9F8] border border-gray-200 text-center space-y-2">
            <p className="text-xs font-medium text-gray-600">
              Nenhum fluxo encontrado para os filtros selecionados.
            </p>
            <button
              type="button"
              onClick={() => {
                setBusca("");
                setFiltroArea("todas");
                setFiltroTipo("todos");
              }}
              className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-gray-300 text-[#292D30] hover:bg-gray-50 cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {fluxosFiltrados.map((f) => {
              const isSelected = f.id === fluxoAtivo.id;
              const areasDoFluxo = Array.from(
                new Set(
                  f.etapas
                    .map((e) => e.area_responsavel)
                    .filter((a) => a && a !== "Não se aplica")
                )
              );

              return (
                <div
                  key={f.id}
                  onClick={() => handleSelectFluxo(f.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? "bg-[#EAF0ED]/50 border-[#526B60] ring-2 ring-[#526B60]/20"
                      : "bg-[#F8F9F8] border-gray-200 hover:border-gray-300 hover:bg-white"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#292D30] leading-snug">
                        {f.titulo}
                      </h3>
                      {f.is_padrao && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#526B60] text-white shrink-0">
                          Modelo Padrão
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                      {f.descricao}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-gray-200/80 flex items-center justify-between gap-2 text-[11px] text-gray-500">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="font-semibold text-[#292D30]">
                        {f.etapas.length}{" "}
                        {f.etapas.length === 1 ? "etapa" : "etapas"}
                      </span>
                      <span>•</span>
                      <span className="truncate">
                        {areasDoFluxo.length > 0
                          ? areasDoFluxo.slice(0, 2).join(", ") +
                            (areasDoFluxo.length > 2
                              ? ` +${areasDoFluxo.length - 2}`
                              : "")
                          : f.categoria_ou_area}
                      </span>
                    </div>

                    {canEdit && (
                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setBaseFluxoDuplicar(f);
                            setNovoModalOpen(true);
                          }}
                          title="Duplicar fluxo"
                          className="p-1.5 rounded-md text-gray-500 hover:text-[#526B60] hover:bg-white transition-colors cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {!f.is_padrao && (
                          <button
                            type="button"
                            onClick={() => handleDeleteFluxo(f)}
                            title="Excluir fluxo"
                            className="p-1.5 rounded-md text-gray-400 hover:text-[#C64B45] hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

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
            <h2 className="text-base font-extrabold tracking-tight text-[#292D30] leading-tight uppercase">
              {fluxoAtivo.titulo}
            </h2>
            <p className="text-[11px] text-gray-600">{fluxoAtivo.descricao}</p>
          </div>
        </div>
        <div className="text-right text-[11px] text-gray-600">
          <p className="font-semibold text-[#292D30]">Mapeamento de Processos</p>
          <p>{new Date().toLocaleDateString("pt-BR")}</p>
        </div>
      </div>

      {/* 2. CABEÇALHO DO FLUXO SELECIONADO + SIMULADOR INTERATIVO */}
      <div className="bg-white border border-gray-300/85 shadow-sm rounded-2xl p-6 space-y-5 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-bold text-[#292D30]">
                {fluxoAtivo.titulo}
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  fluxoAtivo.is_padrao
                    ? "bg-[#EAF0ED] text-[#526B60] border border-[#526B60]/30"
                    : "bg-[#F4F5F3] text-[#292D30] border border-gray-200"
                }`}
              >
                {fluxoAtivo.is_padrao
                  ? "Modelo Padrão"
                  : "Fluxo Personalizado"}
              </span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              {fluxoAtivo.descricao}
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white text-[#292D30] border border-gray-300 hover:border-[#526B60] hover:bg-gray-50 shadow-xs transition-colors cursor-pointer shrink-0"
          >
            <Printer className="w-4 h-4 text-[#526B60]" />
            Imprimir Fluxo A4
          </button>
        </div>

        {/* Simulador Interativo Dinâmico */}
        <div className="p-4 rounded-xl bg-[#F4F5F3] border border-gray-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-md bg-[#292D30] text-white text-xs font-bold">
                Simulador Interativo: {fluxoAtivo.titulo}
              </span>
              {simulacao.fluxoConcluido ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EAF0ED] text-[#526B60] border border-[#526B60]/30 text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Fluxo 100% concluído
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

      {/* 3. GRADE SEQUENCIAL DAS ETAPAS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 print:grid print:grid-flow-col print:auto-cols-fr print:gap-3 print:w-full print:h-[calc(100vh-28mm)]">
        {etapas.map((etapa, index) => {
          const totalEtapa = etapa.checklist.length;
          const feitosEtapa = etapa.checklist.filter(
            (item) => checkedIds[item.id]
          ).length;
          const etapaCompleta = totalEtapa > 0 && feitosEtapa === totalEtapa;

          const proximaEtapa = etapas[index + 1];
          const destinoTexto = proximaEtapa
            ? `segue para ${index + 2}. ${proximaEtapa.titulo}`
            : "fim do fluxo";

          return (
            <div
              key={etapa.id}
              className="bg-white border border-gray-300/85 border-t-4 border-t-[#526B60] shadow-sm rounded-2xl p-5 flex flex-col justify-between gap-4 print:rounded-xl print:p-3 print:shadow-none print:border-gray-400 print:h-full print:break-inside-avoid"
            >
              <div className="space-y-4 print:space-y-2.5">
                {/* Cabeçalho do Card da Etapa */}
                <div className="space-y-2 print:space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-[#292D30] text-white text-xs font-bold flex items-center justify-center shrink-0 print:w-6 print:h-6 print:text-[11px]">
                        {index + 1}
                      </span>
                      <h4 className="text-base font-bold text-[#292D30] leading-snug print:text-sm">
                        {etapa.titulo}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 print:hidden">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          etapaCompleta
                            ? "bg-[#EAF0ED] text-[#526B60]"
                            : "bg-[#F4F5F3] text-gray-600"
                        }`}
                      >
                        {feitosEtapa}/{totalEtapa}
                      </span>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => openNewEtapaModal(etapa.id)}
                          title={`Inserir etapa após ${index + 1}. ${etapa.titulo}`}
                          aria-label={`Inserir etapa após ${etapa.titulo}`}
                          className="p-1 rounded-md text-gray-400 hover:text-[#526B60] hover:bg-[#EAF0ED] transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Badge da Área Responsável */}
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#F4F5F3] border border-gray-200 text-[11px] font-medium text-gray-700 print:text-[10px] print:px-2">
                    <Building2 className="w-3 h-3 text-[#526B60] shrink-0" />
                    <span>Área: {etapa.area_responsavel}</span>
                  </div>
                </div>

                {/* MARCO DE ENTRADA */}
                <div className="space-y-1">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 print:text-[10px]">
                    Marco de Entrada
                  </span>
                  <p className="text-xs font-medium text-[#292D30] bg-[#F8F9F8] border border-gray-200 rounded-lg px-3 py-2 print:px-2.5 print:py-1.5 print:text-[11px]">
                    {etapa.marco_entrada}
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

                {/* MARCO DE SAÍDA */}
                <div className="space-y-1.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 print:text-[10px]">
                    Marco de Saída
                  </span>
                  <div
                    className={`rounded-lg px-3 py-2 border text-xs transition-colors print:px-2.5 print:py-1.5 print:text-[11px] print:bg-[#F4F5F3] print:border-gray-300 print:text-[#292D30] ${
                      etapaCompleta
                        ? "bg-[#EAF0ED] border-[#526B60]/40 text-[#526B60]"
                        : "bg-[#F8F9F8] border-gray-200 text-[#292D30]"
                    }`}
                  >
                    <p className="font-semibold">{etapa.marco_saida}</p>
                    <p className="text-[11px] mt-0.5 opacity-90 print:font-semibold print:text-[#526B60]">
                      → {destinoTexto}
                    </p>
                  </div>
                </div>
              </div>

              {/* Rodapé do Card (Oculto na Impressão) */}
              <div className="pt-3 border-t border-gray-200 flex items-center justify-between gap-2 print:hidden">
                {etapa.status_validacao === "validado" ? (
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#EAF0ED] text-[#526B60] border border-[#526B60]/30">
                    Validado
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#FDF6EB] text-[#D49A42] border border-[#D49A42]/30">
                    Versão inicial · a validar
                  </span>
                )}

                {canEdit && (
                  <div className="flex items-center gap-1">
                    {etapas.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteEtapaById(etapa.id)}
                        title="Excluir etapa"
                        aria-label={`Excluir etapa ${etapa.titulo}`}
                        className="p-1.5 rounded-md text-gray-400 hover:text-[#C64B45] hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditModal(etapa)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-gray-600 hover:text-[#292D30] hover:bg-[#F4F5F3] transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Botões de Governança do Fluxo Ativo (Apenas Gestor / Diretoria) */}
      {canEdit && (
        <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
          <button
            type="button"
            onClick={() => openNewEtapaModal()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-white text-[#292D30] border border-gray-300 hover:border-[#526B60] hover:text-[#526B60] shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Adicionar etapa neste fluxo
          </button>

          {fluxoAtivo.is_padrao && (
            <button
              type="button"
              onClick={handleRestaurarPadrao}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-[#F4F5F3] text-gray-700 border border-gray-300 hover:bg-gray-200/70 hover:text-[#292D30] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-gray-500" />
              Restaurar fluxo padrão
            </button>
          )}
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
            do processo?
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
          open={etapaModalOpen}
          onClose={() => setEtapaModalOpen(false)}
          maxWidth="lg"
          title={
            <h3 className="text-base font-bold text-[#292D30]">
              {editingEtapaId ? "Editar Etapa" : "Adicionar Nova Etapa"}
            </h3>
          }
        >
          <form onSubmit={handleSaveEtapaModal} className="space-y-4">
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
                  Área Responsável
                </label>
                <select
                  value={draftArea}
                  onChange={(e) => setDraftArea(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                >
                  <option value="Não se aplica">Não se aplica</option>
                  {areasDisponiveisModal
                    .filter((area) => area !== "Não se aplica")
                    .map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                  Posição no fluxo
                </label>
                <select
                  value={draftPosicao}
                  onChange={(e) => setDraftPosicao(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                >
                  <option value="start">No início — Etapa 1</option>
                  {etapas
                    .filter((e) => e.id !== editingEtapaId)
                    .map((e, i) => (
                      <option key={e.id} value={`after:${e.id}`}>
                        Após Etapa {i + 1} ({e.titulo})
                      </option>
                    ))}
                  <option value="end">No final do fluxo</option>
                </select>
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
                Marco de Entrada
              </label>
              <input
                type="text"
                value={draftMarcoEntrada}
                onChange={(e) => setDraftMarcoEntrada(e.target.value)}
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

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                Marco de Saída
              </label>
              <input
                type="text"
                value={draftMarcoSaida}
                onChange={(e) => setDraftMarcoSaida(e.target.value)}
                placeholder="Ex: Peça pintada e seca"
                className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              />
            </div>

            <div className="pt-3 border-t border-gray-200 flex items-center justify-between gap-3">
              {editingEtapaId && etapas.length > 1 ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => handleDeleteEtapaById(editingEtapaId)}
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
                  onClick={() => setEtapaModalOpen(false)}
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

      {/* Modal de Criação / Duplicação de Novo Fluxo */}
      {canEdit && (
        <NovoFluxoModal
          open={novoModalOpen}
          baseFluxo={baseFluxoDuplicar}
          areasOpcoes={areasOpcoes}
          saving={savingFlow}
          onClose={() => {
            setNovoModalOpen(false);
            setBaseFluxoDuplicar(null);
          }}
          onSave={handleSaveNovoFluxo}
        />
      )}
    </div>
  );
}

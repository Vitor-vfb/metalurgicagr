"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { AlertCircle, CheckCircle2, XCircle, ChevronDown } from "lucide-react";
import type {
  AcaoKanban,
  Area,
  EtapaKanban,
  ModeloPriorizacao,
  ParecerTecnico,
  PerfilUsuario,
  Plano5W2H,
  StatusAcaoKanban,
  Submissao,
  TipoAcaoKanban,
  Usuario,
} from "@/types/database";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  filterAndSortUsuariosByArea,
  formatUsuarioResponsavelOption,
} from "./acaoResponsavelUtils";
import {
  calculateGutScore,
  calculateImpactoEsforcoScore,
  formatCodigoAcao,
  getGutBadgeConfig,
  getImpactoEsforcoBadgeConfig,
  ModalTab,
  normalize5W2H,
  resolveTipoFinalEtapa,
  validateTransition,
} from "./kanban.utils";

interface AcaoDetalheModalProps {
  open: boolean;
  acao: AcaoKanban | null;
  initialOptions?: {
    targetStatus?: StatusAcaoKanban;
    tab?: ModalTab;
    missingFields?: string[];
    validationMessage?: string;
  };
  etapas: EtapaKanban[];
  etapasMap: Record<string, EtapaKanban>;
  areasAtivas: Area[];
  areasMap: Record<string, string>;
  usuarios: Usuario[];
  usuariosMap: Record<string, Usuario>;
  submissoes: Submissao[];
  perfil: PerfilUsuario | null;
  saving: boolean;
  onClose: () => void;
  onSave: (params: {
    acao: AcaoKanban;
    novoStatus: StatusAcaoKanban;
    payload: {
      titulo: string;
      descricao: string | null;
      tipo: TipoAcaoKanban;
      status: StatusAcaoKanban;
      area_responsavel_id: string | null;
      responsavel_id: string | null;
      gut_gravidade: number | null;
      gut_urgencia: number | null;
      gut_tendencia: number | null;
      plano_5w2h: Plano5W2H;
      prazo: string | null;
      evidencia_conclusao: string | null;
      justificativa_recusa: string | null;
    };
    parecerObj: ParecerTecnico | null;
  }) => Promise<void>;
  onVincularRelato: (relatoId: string) => Promise<void>;
}

export function AcaoDetalheModal({
  open,
  acao,
  initialOptions,
  etapas,
  etapasMap,
  areasAtivas,
  areasMap,
  usuarios,
  usuariosMap,
  submissoes,
  perfil,
  saving,
  onClose,
  onSave,
  onVincularRelato,
}: AcaoDetalheModalProps) {
  const [modalTab, setModalTab] = useState<ModalTab>("detalhes_gut");
  const [highlightedFields, setHighlightedFields] = useState<string[]>([]);
  const [modalValidationMsg, setModalValidationMsg] = useState<string | null>(
    null
  );

  // Aba 1: Detalhes & GUT
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [tipo, setTipo] = useState<TipoAcaoKanban>("melhoria_processo");
  const [status, setStatus] = useState<StatusAcaoKanban>("em_analise");
  const [areaResponsavelId, setAreaResponsavelId] = useState("");
  const [responsavelId, setResponsavelId] = useState("");

  const usuariosResponsavelFiltrados = useMemo(
    () =>
      filterAndSortUsuariosByArea(usuarios, areaResponsavelId, areasAtivas),
    [usuarios, areaResponsavelId, areasAtivas]
  );

  function handleAreaResponsavelChange(novaAreaId: string) {
    setAreaResponsavelId(novaAreaId);
    if (responsavelId) {
      const usuariosNovaArea = filterAndSortUsuariosByArea(
        usuarios,
        novaAreaId,
        areasAtivas
      );
      if (!usuariosNovaArea.some((u) => u.id === responsavelId)) {
        setResponsavelId("");
      }
    }
  }
  const [gutG, setGutG] = useState<number | null>(null);
  const [gutU, setGutU] = useState<number | null>(null);
  const [gutT, setGutT] = useState<number | null>(null);
  const [modeloPriorizacao, setModeloPriorizacao] =
    useState<ModeloPriorizacao>("gut");
  const [impacto, setImpacto] = useState<number | null>(null);
  const [esforco, setEsforco] = useState<number | null>(null);

  // Aba 2: 5W2H & Entrega
  const [oQue, setOQue] = useState("");
  const [porQue, setPorQue] = useState("");
  const [onde, setOnde] = useState("");
  const [quem, setQuem] = useState("");
  const [como, setComo] = useState("");
  const [quanto, setQuanto] = useState("");
  const [quantoModo, setQuantoModo] = useState<"valor" | "nao_se_enquadra">(
    "valor"
  );
  const [quantoMenuOpen, setQuantoMenuOpen] = useState(false);
  const quantoContainerRef = useRef<HTMLDivElement>(null);
  const [prazo, setPrazo] = useState("");
  const [evidenciaConclusao, setEvidenciaConclusao] = useState("");
  const [justificativaRecusa, setJustificativaRecusa] = useState("");

  // Aba 3: Parecer Técnico & Relatos
  const [parecerGestorId, setParecerGestorId] = useState("");
  const [parecerPergunta, setParecerPergunta] = useState("");
  const [parecerResposta, setParecerResposta] = useState("");
  const [parecerViavel, setParecerViavel] = useState<boolean | null>(null);
  const [relatoParaVincularId, setRelatoParaVincularId] = useState("");

  useEffect(() => {
    if (!open || !acao) return;

    const p5w2h = normalize5W2H(acao.plano_5w2h);
    const relatosDaAcao = submissoes.filter((s) => s.acao_id === acao.id);
    const parecerExistente =
      p5w2h.parecer_tecnico ??
      relatosDaAcao.find((s) => s.parecer_tecnico)?.parecer_tecnico ??
      null;

    setTitulo(acao.titulo);
    setDescricao(acao.descricao ?? "");
    setTipo(acao.tipo);
    setStatus(initialOptions?.targetStatus ?? acao.status);
    setAreaResponsavelId(acao.area_responsavel_id ?? "");
    setResponsavelId(acao.responsavel_id ?? "");
    setGutG(acao.gut_gravidade);
    setGutU(acao.gut_urgencia);
    setGutT(acao.gut_tendencia);

    const hasGut = Boolean(
      acao.gut_gravidade && acao.gut_urgencia && acao.gut_tendencia
    );
    const savedModelo = acao.modelo_priorizacao ?? p5w2h.modelo_priorizacao;
    if (savedModelo) {
      setModeloPriorizacao(savedModelo);
    } else if (acao.tipo === "inovacao" && !hasGut) {
      setModeloPriorizacao("impacto_esforco");
    } else {
      setModeloPriorizacao("gut");
    }
    setImpacto(acao.impacto ?? p5w2h.impacto ?? null);
    setEsforco(acao.esforco ?? p5w2h.esforco ?? null);

    setOQue(p5w2h.o_que);
    setPorQue(p5w2h.por_que);
    setOnde(p5w2h.onde);
    setQuem(p5w2h.quem);
    setComo(p5w2h.como);
    const rawQuanto = p5w2h.quanto.trim();
    if (
      rawQuanto.toLowerCase() === "não se enquadra" ||
      rawQuanto.toLowerCase() === "nao se enquadra"
    ) {
      setQuantoModo("nao_se_enquadra");
      setQuanto("Não se enquadra");
    } else {
      setQuantoModo("valor");
      setQuanto(rawQuanto.replace(/^R\$\s*/i, ""));
    }
    setQuantoMenuOpen(false);
    setPrazo(acao.prazo ?? "");
    setEvidenciaConclusao(acao.evidencia_conclusao ?? "");
    setJustificativaRecusa(acao.justificativa_recusa ?? "");

    setParecerGestorId(parecerExistente?.gestor_id ?? "");
    setParecerPergunta(parecerExistente?.pergunta ?? "");
    setParecerResposta(parecerExistente?.resposta ?? "");
    setParecerViavel(
      parecerExistente?.viavel !== undefined ? parecerExistente.viavel : null
    );
    setRelatoParaVincularId("");

    setHighlightedFields(initialOptions?.missingFields ?? []);
    setModalValidationMsg(initialOptions?.validationMessage ?? null);
    setModalTab(initialOptions?.tab ?? "detalhes_gut");
  }, [open, acao, initialOptions, submissoes]);

  useEffect(() => {
    if (!quantoMenuOpen) return;
    function handleOutsideClick(e: MouseEvent) {
      if (
        quantoContainerRef.current &&
        !quantoContainerRef.current.contains(e.target as Node)
      ) {
        setQuantoMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [quantoMenuOpen]);

  if (!open || !acao) return null;

  function hasFieldHighlight(fieldName: string): boolean {
    return highlightedFields.includes(fieldName);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!acao || !titulo.trim()) return;

    const validation = validateTransition(status, etapasMap, {
      tipo,
      modelo_priorizacao: modeloPriorizacao,
      responsavel_id: responsavelId || null,
      gut_gravidade: gutG,
      gut_urgencia: gutU,
      gut_tendencia: gutT,
      impacto,
      esforco,
      o_que: oQue,
      por_que: porQue,
      onde,
      quem,
      como,
      quanto,
      prazo: prazo || null,
      evidencia_conclusao: evidenciaConclusao || null,
      justificativa_recusa: justificativaRecusa || null,
    });

    if (!validation.valid) {
      setHighlightedFields(validation.missingFields);
      setModalValidationMsg(validation.message);
      setModalTab(validation.targetTab);
      return;
    }

    let parecerObj: ParecerTecnico | null = null;
    if (parecerGestorId || parecerPergunta.trim() || parecerResposta.trim()) {
      const gestorInfo = parecerGestorId
        ? usuariosMap[parecerGestorId]
        : undefined;
      const parecerAnterior = normalize5W2H(acao.plano_5w2h).parecer_tecnico;

      parecerObj = {
        solicitado_em:
          parecerAnterior?.solicitado_em ?? new Date().toISOString(),
        solicitante_id: parecerAnterior?.solicitante_id ?? perfil?.id,
        solicitante_nome: parecerAnterior?.solicitante_nome ?? perfil?.nome,
        gestor_id: parecerGestorId || undefined,
        gestor_nome: gestorInfo?.nome,
        area_parecer_id: gestorInfo?.area_id ?? undefined,
        pergunta: parecerPergunta.trim() || undefined,
        resposta: parecerResposta.trim() || undefined,
        viavel: parecerViavel,
        respondido_em: parecerResposta.trim()
          ? new Date().toISOString()
          : parecerAnterior?.respondido_em,
      };
    }

    const prevPlano = normalize5W2H(acao.plano_5w2h);

    const quantoFinal =
      quantoModo === "nao_se_enquadra"
        ? "Não se enquadra"
        : quanto.trim()
        ? `R$ ${quanto.trim().replace(/^R\$\s*/i, "")}`
        : "";

    const planoPayload: Plano5W2H = {
      o_que: oQue.trim(),
      por_que: porQue.trim(),
      onde: onde.trim(),
      quando: prazo || "",
      quem: quem.trim(),
      como: como.trim(),
      quanto: quantoFinal,
      parecer_tecnico: parecerObj,
      pontos_creditados: prevPlano.pontos_creditados,
      modelo_priorizacao:
        tipo === "inovacao" ? modeloPriorizacao : "gut",
      impacto: tipo === "inovacao" ? impacto : null,
      esforco: tipo === "inovacao" ? esforco : null,
      score_impacto_esforco:
        tipo === "inovacao"
          ? calculateImpactoEsforcoScore(impacto, esforco)
          : null,
    };

    await onSave({
      acao,
      novoStatus: status,
      payload: {
        titulo: titulo.trim(),
        descricao: descricao.trim() || null,
        tipo,
        status,
        area_responsavel_id: areaResponsavelId || null,
        responsavel_id: responsavelId || null,
        gut_gravidade: gutG,
        gut_urgencia: gutU,
        gut_tendencia: gutT,
        plano_5w2h: planoPayload,
        prazo: prazo || null,
        evidencia_conclusao: evidenciaConclusao.trim() || null,
        justificativa_recusa: justificativaRecusa.trim() || null,
      },
      parecerObj,
    });
  }

  const liveGutScore = calculateGutScore(gutG, gutU, gutT);
  const liveGutBadge = getGutBadgeConfig(liveGutScore);
  const liveIEBadge = getImpactoEsforcoBadgeConfig(impacto, esforco);
  const usandoImpactoEsforco =
    tipo === "inovacao" && modeloPriorizacao === "impacto_esforco";
  const relatosVinculadosModal = submissoes.filter(
    (s) => s.acao_id === acao.id
  );
  const relatosDisponiveisParaVincular = submissoes.filter(
    (s) => !s.acao_id && s.status !== "recusado"
  );

function getRelatoStr(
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

  return (
    <Modal
      open={open && Boolean(acao)}
      onClose={onClose}
      maxWidth="3xl"
      bodyClassName="flex-1 overflow-y-auto flex flex-col"
      title={
        <>
          <span className="px-2.5 py-1 text-xs font-bold rounded bg-[#292D30] text-white">
            {formatCodigoAcao(acao.codigo)}
          </span>
          <h2 className="text-lg font-bold text-[#292D30]">{acao.titulo}</h2>
        </>
      }
      subHeader={
        <>
          {/* Abas Internas do Modal */}
          <div className="px-6 pt-3 border-b border-gray-200 bg-[#F4F5F3]/70 flex items-center gap-4 shrink-0 overflow-x-auto">
            <button
              type="button"
              onClick={() => setModalTab("detalhes_gut")}
              className={`px-2 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                modalTab === "detalhes_gut"
                  ? "border-[#526B60] text-[#526B60]"
                  : "border-transparent text-gray-500 hover:text-[#292D30]"
              }`}
            >
              1. Detalhes & Matriz GUT
            </button>
            <button
              type="button"
              onClick={() => setModalTab("plano_5w2h")}
              className={`px-2 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                modalTab === "plano_5w2h"
                  ? "border-[#526B60] text-[#526B60]"
                  : "border-transparent text-gray-500 hover:text-[#292D30]"
              }`}
            >
              2. Plano 5W2H & Entrega
            </button>
            <button
              type="button"
              onClick={() => setModalTab("parecer_relatos")}
              className={`px-2 py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                modalTab === "parecer_relatos"
                  ? "border-[#526B60] text-[#526B60]"
                  : "border-transparent text-gray-500 hover:text-[#292D30]"
              }`}
            >
              3. Parecer Técnico & Relatos ({relatosVinculadosModal.length})
            </button>
          </div>

          {/* Alerta de Trava de Qualidade */}
          {modalValidationMsg && (
            <div className="mx-6 mt-4 px-4 py-3 rounded-md bg-alerta-light border border-alerta/40 flex items-start gap-2.5 text-xs text-grafite shrink-0">
              <AlertCircle className="w-4 h-4 text-alerta shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-alerta">
                  Requisito Obrigatório de Passagem de Etapa
                </p>
                <p className="mt-0.5">{modalValidationMsg}</p>
              </div>
            </div>
          )}
        </>
      }
    >
      {/* Corpo do Formulário */}
      <form
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto p-6 space-y-5"
      >
          {/* ABA 1: DETALHES & MATRIZ GUT */}
          {modalTab === "detalhes_gut" && (
            <div className="space-y-5">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                      Título da Ação *
                    </label>
                    <input
                      type="text"
                      required
                      value={titulo}
                      onChange={(e) => setTitulo(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                      Etapa no Kanban
                    </label>
                    <select
                      value={status}
                      onChange={(e) => {
                        setStatus(e.target.value as StatusAcaoKanban);
                        setModalValidationMsg(null);
                        setHighlightedFields([]);
                      }}
                      className="w-full h-10 px-3 text-sm font-medium bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                    >
                      {etapas.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.titulo}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                    Descrição Técnica
                  </label>
                  <textarea
                    rows={2}
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                    className="w-full p-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                      Tipo de Ação
                    </label>
                    <select
                      value={tipo}
                      onChange={(e) => {
                        const novoTipo = e.target.value as TipoAcaoKanban;
                        setTipo(novoTipo);
                        if (novoTipo === "melhoria_processo") {
                          setModeloPriorizacao("gut");
                        } else if (!gutG && !gutU && !gutT) {
                          setModeloPriorizacao("impacto_esforco");
                        }
                      }}
                      className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                    >
                      <option value="melhoria_processo">
                        Melhoria de Processo
                      </option>
                      <option value="inovacao">Inovação</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                      Área Responsável
                    </label>
                    <select
                      value={areaResponsavelId}
                      onChange={(e) =>
                        handleAreaResponsavelChange(e.target.value)
                      }
                      className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                    >
                      <option value="">Selecionar área</option>
                      {areasAtivas.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                      Responsável{" "}
                      {status !== "em_analise" &&
                      resolveTipoFinalEtapa(status, etapasMap) !== "recusado"
                        ? "*"
                        : ""}
                    </label>
                    <select
                      value={responsavelId}
                      onChange={(e) => setResponsavelId(e.target.value)}
                      className={`w-full h-10 px-3 text-sm bg-white text-[#292D30] border rounded-lg focus:outline-none ${
                        hasFieldHighlight("responsavel_id")
                          ? "border-[#D49A42] ring-2 ring-[#D49A42]/30"
                          : "border-gray-300 focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                      }`}
                    >
                      <option value="">Selecionar responsável</option>
                      {areaResponsavelId.trim() !== "" &&
                      usuariosResponsavelFiltrados.length === 0 ? (
                        <option value="" disabled>
                          Nenhum usuário cadastrado nesta área
                        </option>
                      ) : (
                        usuariosResponsavelFiltrados.map((u) => (
                          <option key={u.id} value={u.id}>
                            {formatUsuarioResponsavelOption(u)}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>
              </div>

              {/* Bloco Destacado: Matriz de Priorização (GUT ou Impacto × Esforço) */}
              <div
                className={`bg-[#F4F5F3] border rounded-xl p-4 space-y-4 ${
                  hasFieldHighlight("gut_gravidade") ||
                  hasFieldHighlight("gut_urgencia") ||
                  hasFieldHighlight("gut_tendencia") ||
                  hasFieldHighlight("impacto") ||
                  hasFieldHighlight("esforco")
                    ? "border-[#D49A42] ring-2 ring-[#D49A42]/20"
                    : "border-gray-200"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-3">
                  <div className="space-y-1.5">
                    {tipo === "inovacao" && (
                      <div className="inline-flex bg-white border border-gray-200 rounded-lg p-0.5">
                        <button
                          type="button"
                          onClick={() => setModeloPriorizacao("impacto_esforco")}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            modeloPriorizacao === "impacto_esforco"
                              ? "bg-[#526B60] text-white"
                              : "text-gray-600 hover:text-[#292D30]"
                          }`}
                        >
                          Impacto × Esforço
                        </button>
                        <button
                          type="button"
                          onClick={() => setModeloPriorizacao("gut")}
                          className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                            modeloPriorizacao === "gut"
                              ? "bg-[#526B60] text-white"
                              : "text-gray-600 hover:text-[#292D30]"
                          }`}
                        >
                          Matriz GUT
                        </button>
                      </div>
                    )}

                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#292D30]">
                        {usandoImpactoEsforco
                          ? "Matriz Impacto × Esforço (Inovação)"
                          : "Matriz de Priorização GUT (G × U × T)"}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {usandoImpactoEsforco
                          ? "Avalie o impacto esperado (maior é melhor) e o esforço de execução (menor é melhor)"
                          : "Selecione notas de 1 (baixa) a 5 (extrema)"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <span className="text-xs font-medium text-gray-600">
                      {usandoImpactoEsforco
                        ? liveIEBadge.prioridadeTexto
                        : liveGutBadge.prioridadeTexto}
                    </span>
                    <span
                      className={`px-2.5 py-1 text-xs font-bold rounded border ${
                        usandoImpactoEsforco
                          ? liveIEBadge.className
                          : liveGutBadge.className
                      }`}
                    >
                      {usandoImpactoEsforco
                        ? liveIEBadge.label
                        : liveGutBadge.label}
                    </span>
                  </div>
                </div>

                {usandoImpactoEsforco ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1">
                        Impacto (1 a 5)
                      </label>
                      <p className="text-[11px] text-gray-500 mb-2">
                        1 = baixo ganho · 5 = ganho transformador
                      </p>
                      <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setImpacto(n)}
                            className={`h-9 rounded-md border text-xs font-bold transition-colors cursor-pointer ${
                              impacto === n
                                ? "bg-[#292D30] text-white border-[#292D30] shadow-xs"
                                : "bg-white text-[#292D30] border-gray-300 hover:bg-gray-100"
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1">
                        Esforço (1 a 5)
                      </label>
                      <p className="text-[11px] text-gray-500 mb-2">
                        1 = rápido / baixo custo · 5 = alta complexidade
                      </p>
                      <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setEsforco(n)}
                            className={`h-9 rounded-md border text-xs font-bold transition-colors cursor-pointer ${
                              esforco === n
                                ? "bg-[#292D30] text-white border-[#292D30] shadow-xs"
                                : "bg-white text-[#292D30] border-gray-300 hover:bg-gray-100"
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                        Gravidade (G)
                      </label>
                      <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setGutG(n)}
                            className={`h-9 rounded-md border text-xs font-bold transition-colors cursor-pointer ${
                              gutG === n
                                ? "bg-[#292D30] text-white border-[#292D30] shadow-xs"
                                : "bg-white text-[#292D30] border-gray-300 hover:bg-gray-100"
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                        Urgência (U)
                      </label>
                      <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setGutU(n)}
                            className={`h-9 rounded-md border text-xs font-bold transition-colors cursor-pointer ${
                              gutU === n
                                ? "bg-[#292D30] text-white border-[#292D30] shadow-xs"
                                : "bg-white text-[#292D30] border-gray-300 hover:bg-gray-100"
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                        Tendência (T)
                      </label>
                      <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setGutT(n)}
                            className={`h-9 rounded-md border text-xs font-bold transition-colors cursor-pointer ${
                              gutT === n
                                ? "bg-[#292D30] text-white border-[#292D30] shadow-xs"
                                : "bg-white text-[#292D30] border-gray-300 hover:bg-gray-100"
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ABA 2: PLANO 5W2H & ENTREGA */}
          {modalTab === "plano_5w2h" && (
            <div className="space-y-5">
              {/* Cabeçalho do Plano 5W2H com Tooltip (?) */}
              <div className="flex items-center justify-between border-b border-gray-200 pb-2.5">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#292D30]">
                    Plano de Ação 5W2H
                  </h3>

                  <div className="relative group inline-flex items-center">
                    <span
                      tabIndex={0}
                      aria-label="Guia rápido 5W2H"
                      className="w-5 h-5 rounded-full bg-gray-200 hover:bg-[#526B60] hover:text-white text-[#292D30] text-xs font-bold inline-flex items-center justify-center cursor-help transition-colors"
                    >
                      ?
                    </span>

                    <div className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute left-0 top-7 z-30 w-80 sm:w-96 p-3.5 rounded-xl bg-[#292D30] text-white shadow-xl text-xs space-y-1.5">
                      <p className="font-bold text-white border-b border-white/15 pb-1 mb-1">
                        Guia Rápido — 7 Pontos do 5W2H
                      </p>
                      <p>
                        <strong>What (O quê):</strong> Qual ação será executada.
                      </p>
                      <p>
                        <strong>Why (Por quê):</strong> Problema resolvido ou
                        ganho esperado.
                      </p>
                      <p>
                        <strong>Where (Onde):</strong> Setor, linha ou máquina.
                      </p>
                      <p>
                        <strong>Who (Quem):</strong> Equipe ou pessoas
                        envolvidas.
                      </p>
                      <p>
                        <strong>How (Como):</strong> Etapas práticas de
                        execução.
                      </p>
                      <p>
                        <strong>How much (Quanto custa):</strong> Orçamento
                        estimado.
                      </p>
                      <p>
                        <strong>When (Quando):</strong> Prazo final de entrega.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                    O quê será feito? (What)
                  </label>
                  <input
                    type="text"
                    value={oQue}
                    onChange={(e) => setOQue(e.target.value)}
                    className={`w-full h-10 px-3 text-sm bg-white text-[#292D30] border rounded-lg focus:outline-none ${
                      hasFieldHighlight("o_que")
                        ? "border-[#D49A42] ring-2 ring-[#D49A42]/30"
                        : "border-gray-300 focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                    Por quê será feito? (Why)
                  </label>
                  <input
                    type="text"
                    value={porQue}
                    onChange={(e) => setPorQue(e.target.value)}
                    className={`w-full h-10 px-3 text-sm bg-white text-[#292D30] border rounded-lg focus:outline-none ${
                      hasFieldHighlight("por_que")
                        ? "border-[#D49A42] ring-2 ring-[#D49A42]/30"
                        : "border-gray-300 focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                    Onde será executado? (Where)
                  </label>
                  <input
                    type="text"
                    value={onde}
                    onChange={(e) => setOnde(e.target.value)}
                    className={`w-full h-10 px-3 text-sm bg-white text-[#292D30] border rounded-lg focus:outline-none ${
                      hasFieldHighlight("onde")
                        ? "border-[#D49A42] ring-2 ring-[#D49A42]/30"
                        : "border-gray-300 focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                    Quem participará? (Who)
                  </label>
                  <input
                    type="text"
                    value={quem}
                    onChange={(e) => setQuem(e.target.value)}
                    className={`w-full h-10 px-3 text-sm bg-white text-[#292D30] border rounded-lg focus:outline-none ${
                      hasFieldHighlight("quem")
                        ? "border-[#D49A42] ring-2 ring-[#D49A42]/30"
                        : "border-gray-300 focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                    }`}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                    Como será executado? (How)
                  </label>
                  <textarea
                    rows={2}
                    value={como}
                    onChange={(e) => setComo(e.target.value)}
                    className={`w-full p-2.5 text-sm bg-white text-[#292D30] border rounded-lg focus:outline-none ${
                      hasFieldHighlight("como")
                        ? "border-[#D49A42] ring-2 ring-[#D49A42]/30"
                        : "border-gray-300 focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                    Quanto custa? (How much)
                  </label>
                  <div ref={quantoContainerRef} className="relative">
                    <div
                      className={`flex items-center h-10 rounded-lg border overflow-hidden transition-colors ${
                        hasFieldHighlight("quanto")
                          ? "border-[#D49A42] ring-2 ring-[#D49A42]/30"
                          : "border-gray-300 focus-within:border-[#526B60] focus-within:ring-1 focus-within:ring-[#526B60]"
                      } ${
                        quantoModo === "nao_se_enquadra"
                          ? "bg-[#F4F5F3]"
                          : "bg-white"
                      }`}
                    >
                      {quantoModo === "valor" && (
                        <span className="h-full px-3 flex items-center bg-[#F4F5F3] text-xs font-bold text-gray-600 border-r border-gray-200 select-none shrink-0">
                          R$
                        </span>
                      )}

                      <input
                        type="text"
                        inputMode={
                          quantoModo === "valor" ? "numeric" : undefined
                        }
                        readOnly={quantoModo === "nao_se_enquadra"}
                        value={
                          quantoModo === "nao_se_enquadra"
                            ? "Não se enquadra"
                            : quanto
                        }
                        onChange={(e) => {
                          if (quantoModo !== "valor") return;
                          const digits = e.target.value.replace(/\D/g, "");
                          if (!digits) {
                            setQuanto("");
                            return;
                          }
                          const num = Number(digits) / 100;
                          setQuanto(
                            num.toLocaleString("pt-BR", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })
                          );
                        }}
                        placeholder={quantoModo === "valor" ? "0,00" : ""}
                        className={`flex-1 min-w-0 h-full px-3 text-sm focus:outline-none ${
                          quantoModo === "nao_se_enquadra"
                            ? "bg-[#F4F5F3] text-gray-600 font-medium cursor-default"
                            : "bg-white text-[#292D30]"
                        }`}
                      />

                      <button
                        type="button"
                        onClick={() => setQuantoMenuOpen((prev) => !prev)}
                        title="Alterar tipo de custo"
                        aria-label="Alterar tipo de custo"
                        className="h-full px-2.5 flex items-center justify-center text-gray-500 hover:text-[#292D30] hover:bg-gray-100 border-l border-gray-200 transition-colors cursor-pointer shrink-0"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-150 ${
                            quantoMenuOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>

                    {quantoMenuOpen && (
                      <div className="absolute right-0 top-11 z-30 w-56 bg-white border border-gray-200 rounded-xl shadow-lg py-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setQuantoModo("valor");
                            if (
                              quanto.trim().toLowerCase() ===
                                "não se enquadra" ||
                              quanto.trim().toLowerCase() === "nao se enquadra"
                            ) {
                              setQuanto("");
                            }
                            setQuantoMenuOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                            quantoModo === "valor"
                              ? "bg-[#526B60]/10 text-[#526B60] font-semibold"
                              : "text-[#292D30] hover:bg-gray-50"
                          }`}
                        >
                          Informar valor (R$)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setQuantoModo("nao_se_enquadra");
                            setQuanto("Não se enquadra");
                            setQuantoMenuOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                            quantoModo === "nao_se_enquadra"
                              ? "bg-[#526B60]/10 text-[#526B60] font-semibold"
                              : "text-[#292D30] hover:bg-gray-50"
                          }`}
                        >
                          Não se enquadra (Sem custo)
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                    Quando / Prazo Final (When)
                  </label>
                  <input
                    type="date"
                    value={prazo}
                    onChange={(e) => setPrazo(e.target.value)}
                    className={`w-full h-10 px-3 text-sm bg-white text-[#292D30] border rounded-lg focus:outline-none ${
                      hasFieldHighlight("prazo")
                        ? "border-[#D49A42] ring-2 ring-[#D49A42]/30"
                        : "border-gray-300 focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                    }`}
                  />
                </div>
              </div>

              {/* Card Destacado: Registro de Encerramento */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#292D30]">
                    Registro de Encerramento (Concluído ou Recusado)
                  </h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Preencha apenas ao finalizar a ação como Concluída ou
                    Recusada.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                      Evidência / Resultado Obtido
                    </label>
                    <textarea
                      rows={3}
                      value={evidenciaConclusao}
                      onChange={(e) => setEvidenciaConclusao(e.target.value)}
                      placeholder="Descreva os resultados mensuráveis e evidências da conclusão"
                      className={`w-full p-2.5 text-sm bg-white text-[#292D30] border rounded-lg focus:outline-none ${
                        hasFieldHighlight("evidencia_conclusao")
                          ? "border-[#526B60] ring-2 ring-[#526B60]/30"
                          : "border-gray-300 focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
                      }`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                      Justificativa de Recusa
                    </label>
                    <textarea
                      rows={3}
                      value={justificativaRecusa}
                      onChange={(e) => setJustificativaRecusa(e.target.value)}
                      placeholder="Preencha apenas caso a ação seja inviável ou recusada"
                      className={`w-full p-2.5 text-sm bg-white text-[#292D30] border rounded-lg focus:outline-none ${
                        hasFieldHighlight("justificativa_recusa")
                          ? "border-[#C64B45] ring-2 ring-[#C64B45]/30"
                          : "border-gray-300 focus:border-[#C64B45] focus:ring-1 focus:ring-[#C64B45]"
                      }`}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ABA 3: PARECER TÉCNICO ENTRE ÁREAS & RELATOS VINCULADOS */}
          {modalTab === "parecer_relatos" && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-[#F4F5F3] border border-gray-200 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#292D30]">
                  Parecer de Viabilidade Técnica entre Áreas
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                      Gestor / Especialista Consultado
                    </label>
                    <select
                      value={parecerGestorId}
                      onChange={(e) => setParecerGestorId(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                    >
                      <option value="">
                        Selecionar responsável pelo parecer
                      </option>
                      {usuarios.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.nome}{" "}
                          {u.area_id && areasMap[u.area_id]
                            ? `(${areasMap[u.area_id]})`
                            : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                      Avaliação de Viabilidade
                    </label>
                    <div className="flex items-center gap-2 h-10">
                      <button
                        type="button"
                        onClick={() => setParecerViavel(true)}
                        className={`flex-1 h-10 rounded-lg border text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          parecerViavel === true
                            ? "bg-[#526B60] text-white border-[#526B60]"
                            : "bg-white text-[#292D30] border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Viável
                      </button>
                      <button
                        type="button"
                        onClick={() => setParecerViavel(false)}
                        className={`flex-1 h-10 rounded-lg border text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          parecerViavel === false
                            ? "bg-[#C64B45] text-white border-[#C64B45]"
                            : "bg-white text-[#292D30] border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <XCircle className="w-4 h-4" />
                        Inviável
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                      Solicitação / Pergunta Técnica
                    </label>
                    <textarea
                      rows={2}
                      value={parecerPergunta}
                      onChange={(e) => setParecerPergunta(e.target.value)}
                      placeholder="Descreva a dúvida técnica para avaliação"
                      className="w-full p-2.5 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                      Resposta / Parecer do Gestor
                    </label>
                    <textarea
                      rows={2}
                      value={parecerResposta}
                      onChange={(e) => setParecerResposta(e.target.value)}
                      placeholder="Registre o parecer técnico de viabilidade"
                      className="w-full p-2.5 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                    />
                  </div>
                </div>
              </div>

              {/* Relatos Vinculados */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#292D30]">
                    Relatos e Ideias Vinculados (
                    {relatosVinculadosModal.length})
                  </h3>

                  {relatosDisponiveisParaVincular.length > 0 && (
                    <div className="flex items-center gap-2">
                      <select
                        value={relatoParaVincularId}
                        onChange={(e) =>
                          setRelatoParaVincularId(e.target.value)
                        }
                        className="h-9 px-2.5 text-xs bg-white text-[#292D30] border border-gray-300 rounded-lg"
                      >
                        <option value="">Vincular relato aberto...</option>
                        {relatosDisponiveisParaVincular.map((r) => (
                          <option key={r.id} value={r.id}>
                            #{r.codigo} (
                            {r.tipo === "ideia" ? "Inovação" : "Melhoria"})
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={!relatoParaVincularId}
                        onClick={async () => {
                          if (!relatoParaVincularId) return;
                          await onVincularRelato(relatoParaVincularId);
                          setRelatoParaVincularId("");
                        }}
                      >
                        Vincular
                      </Button>
                    </div>
                  )}
                </div>

                {relatosVinculadosModal.length === 0 ? (
                  <div className="p-6 text-center text-sm text-gray-500 bg-[#F4F5F3] rounded-xl border border-gray-200">
                    Nenhum relato vinculado a esta ação.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {relatosVinculadosModal.map((rel) => {
                      const r = rel.respostas_dinamicas ?? {};
                      const assunto =
                        getRelatoStr(r, [
                          "Qual é o assunto da sua proposta?",
                          "Em qual assunto sua ideia está relacionada?",
                          "Qual é o nome da sua ideia?",
                        ]) ??
                        (rel.tipo === "ideia" ? "Inovação" : "Melhoria");

                      const descricaoRel =
                        getRelatoStr(r, [
                          "Como funciona atualmente? O que poderia melhorar?",
                          "Descreva sua ideia.",
                          "Você tem alguma sugestão de como melhorar?",
                        ]) ?? "Sem descrição detalhada informada.";

                      const localRel = getRelatoStr(r, [
                        "Em qual área acontece ou está relacionado esse problema?",
                      ]);

                      const impactoRel = getRelatoStr(r, [
                        "Qual é o principal impacto desse problema?",
                        "Qual é o principal benefício que essa ideia poderia trazer?",
                      ]);

                      const areaIndicadaRel = getRelatoStr(r, [
                        "Qual área deve ser responsável pela avaliação dessa proposta?",
                        "Qual área poderia avaliar ou apoiar essa ideia?",
                      ]);

                      const identificacaoRel = rel.anonimo
                        ? "Anônimo"
                        : rel.nome_identificado || "Identificado";

                      return (
                        <div
                          key={rel.id}
                          className="p-4 rounded-xl bg-white border border-gray-200 space-y-3 shadow-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-0.5 text-xs font-bold rounded bg-[#292D30] text-white">
                                #{rel.codigo}
                              </span>
                              <Badge
                                variant={
                                  rel.tipo === "ideia" ? "success" : "warning"
                                }
                              >
                                {rel.tipo === "ideia"
                                  ? "Inovação"
                                  : "Melhoria"}
                              </Badge>
                            </div>
                            <span className="text-xs text-gray-500">
                              {new Date(rel.created_at).toLocaleDateString(
                                "pt-BR"
                              )}
                            </span>
                          </div>

                          {/* Destaque Principal: Assunto + Descrição */}
                          <div className="bg-[#F4F5F3]/70 rounded-lg p-3 border border-gray-200/80 space-y-1">
                            <p className="text-sm font-semibold text-[#292D30]">
                              {assunto}
                            </p>
                            <p className="text-sm text-[#292D30] leading-relaxed whitespace-pre-line">
                              {descricaoRel}
                            </p>
                          </div>

                          {/* Metadados Secundários Compactos */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            {localRel && (
                              <div className="px-2.5 py-1.5 rounded bg-gray-50 border border-gray-200">
                                <span className="font-semibold text-gray-500">
                                  Local:{" "}
                                </span>
                                <span className="text-[#292D30]">
                                  {localRel}
                                </span>
                              </div>
                            )}
                            {impactoRel && (
                              <div className="px-2.5 py-1.5 rounded bg-gray-50 border border-gray-200">
                                <span className="font-semibold text-gray-500">
                                  Impacto:{" "}
                                </span>
                                <span className="text-[#292D30]">
                                  {impactoRel}
                                </span>
                              </div>
                            )}
                            <div className="px-2.5 py-1.5 rounded bg-gray-50 border border-gray-200">
                              <span className="font-semibold text-gray-500">
                                Identificação:{" "}
                              </span>
                              <span className="text-[#292D30]">
                                {identificacaoRel}
                              </span>
                            </div>
                            {areaIndicadaRel && (
                              <div className="px-2.5 py-1.5 rounded bg-gray-50 border border-gray-200">
                                <span className="font-semibold text-gray-500">
                                  Área indicada:{" "}
                                </span>
                                <span className="text-[#292D30]">
                                  {areaIndicadaRel}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Rodapé do Modal */}
          <div className="pt-4 border-t border-borda flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={saving || !titulo.trim()}
            >
              {saving ? "Salvando..." : "Salvar Ação"}
            </Button>
          </div>
      </form>
    </Modal>
  );
}

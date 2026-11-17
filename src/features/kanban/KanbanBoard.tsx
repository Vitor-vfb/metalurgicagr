"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Plus, SlidersHorizontal, AlertCircle, Check } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import {
  atualizarAcaoKanban,
  criarAcaoKanban,
  criarEtapaKanban,
  DEFAULT_ETAPAS_KANBAN,
  editarEtapaKanban,
  excluirEtapaKanban,
  listarDadosQuadroKanban,
  moverEtapaAcao,
  sincronizarEfeitoDominoRelatos,
} from "@/services/kanban.service";
import { vincularRelatoAcao } from "@/services/relatos.service";
import type {
  AcaoKanban,
  Area,
  EtapaKanban,
  ParecerTecnico,
  Plano5W2H,
  StatusAcaoKanban,
  Submissao,
  TipoAcaoKanban,
  TipoFinalEtapaKanban,
  Usuario,
} from "@/types/database";
import { Button } from "@/components/ui/Button";
import {
  formatCodigoAcao,
  ModalTab,
  normalize5W2H,
  resolveTipoFinalEtapa,
  validateTransition,
} from "./kanban.utils";
import { KanbanColumn } from "./KanbanColumn";
import { EtapaKanbanModal } from "./EtapaKanbanModal";
import { NovaAcaoModal } from "./NovaAcaoModal";
import { AcaoDetalheModal } from "./AcaoDetalheModal";

export function KanbanBoard() {
  const {
    perfilUsuario: perfil,
    loadingUser,
    isDiretoria,
    podeGerenciarEtapasKanban,
  } = useUser();

  const [etapas, setEtapas] = useState<EtapaKanban[]>(DEFAULT_ETAPAS_KANBAN);
  const [etapasFromDb, setEtapasFromDb] = useState(false);
  const [acoes, setAcoes] = useState<AcaoKanban[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [submissoes, setSubmissoes] = useState<Submissao[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros superiores
  const [filtroAreaId, setFiltroAreaId] = useState<string>("todas");
  const [filtroTipo, setFiltroTipo] = useState<"todos" | TipoAcaoKanban>(
    "todos"
  );

  // Drag and Drop state
  const [draggedAcaoId, setDraggedAcaoId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] =
    useState<StatusAcaoKanban | null>(null);

  // Feedback visual
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Modal de Nova Ação
  const [novaAcaoOpen, setNovaAcaoOpen] = useState(false);
  const [savingNovaAcao, setSavingNovaAcao] = useState(false);

  // Modal de Detalhe da Ação
  const [detalheOpen, setDetalheOpen] = useState(false);
  const [editingAcao, setEditingAcao] = useState<AcaoKanban | null>(null);
  const [detalheOptions, setDetalheOptions] = useState<
    | {
        targetStatus?: StatusAcaoKanban;
        tab?: ModalTab;
        missingFields?: string[];
        validationMessage?: string;
      }
    | undefined
  >(undefined);
  const [savingDetalhe, setSavingDetalhe] = useState(false);

  // Modal de Etapa do Kanban
  const [etapaModalOpen, setEtapaModalOpen] = useState(false);
  const [savingEtapa, setSavingEtapa] = useState(false);

  const showFeedback = useCallback(
    (type: "success" | "error", message: string) => {
      setFeedback({ type, message });
      setTimeout(() => {
        setFeedback((prev) => (prev?.message === message ? null : prev));
      }, 4000);
    },
    []
  );

  const fetchAll = useCallback(async () => {
    if (loadingUser) return;
    setLoading(true);
    try {
      const dados = await listarDadosQuadroKanban(perfil);
      setEtapas(dados.etapas);
      setEtapasFromDb(dados.etapasFromDb);
      setAcoes(dados.acoes);
      setAreas(dados.areas);
      setUsuarios(dados.usuarios);
      setSubmissoes(dados.submissoes);
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao carregar Kanban."
      );
    } finally {
      setLoading(false);
    }
  }, [perfil, loadingUser, showFeedback]);

  useEffect(() => {
    if (!loadingUser) {
      fetchAll();
    }
  }, [fetchAll, loadingUser]);

  const areasMap = useMemo(() => {
    const map: Record<string, string> = {};
    areas.forEach((a) => {
      map[a.id] = a.nome;
    });
    return map;
  }, [areas]);

  const usuariosMap = useMemo(() => {
    const map: Record<string, Usuario> = {};
    usuarios.forEach((u) => {
      map[u.id] = u;
    });
    return map;
  }, [usuarios]);

  const etapasMap = useMemo(() => {
    const map: Record<string, EtapaKanban> = {};
    etapas.forEach((e) => {
      map[e.slug] = e;
    });
    return map;
  }, [etapas]);

  function openEditAcaoModal(
    acao: AcaoKanban,
    options?: {
      targetStatus?: StatusAcaoKanban;
      tab?: ModalTab;
      missingFields?: string[];
      validationMessage?: string;
    }
  ) {
    setEditingAcao(acao);
    setDetalheOptions(options);
    setDetalheOpen(true);
  }

  async function handleDropOnColumn(targetStatus: StatusAcaoKanban) {
    setDragOverStatus(null);
    if (!draggedAcaoId) return;

    const acao = acoes.find((a) => a.id === draggedAcaoId);
    setDraggedAcaoId(null);

    if (!acao || acao.status === targetStatus) return;

    const p5w2h = normalize5W2H(acao.plano_5w2h);
    const check = validateTransition(targetStatus, etapasMap, {
      tipo: acao.tipo,
      modelo_priorizacao:
        acao.modelo_priorizacao ?? p5w2h.modelo_priorizacao,
      responsavel_id: acao.responsavel_id,
      gut_gravidade: acao.gut_gravidade,
      gut_urgencia: acao.gut_urgencia,
      gut_tendencia: acao.gut_tendencia,
      impacto: acao.impacto ?? p5w2h.impacto,
      esforco: acao.esforco ?? p5w2h.esforco,
      o_que: p5w2h.o_que,
      por_que: p5w2h.por_que,
      onde: p5w2h.onde,
      quem: p5w2h.quem,
      como: p5w2h.como,
      quanto: p5w2h.quanto,
      prazo: acao.prazo,
      evidencia_conclusao: acao.evidencia_conclusao,
      justificativa_recusa: acao.justificativa_recusa,
    });

    if (!check.valid) {
      openEditAcaoModal(acao, {
        targetStatus,
        tab: check.targetTab,
        missingFields: check.missingFields,
        validationMessage: check.message,
      });
      return;
    }

    setAcoes((prev) =>
      prev.map((a) => (a.id === acao.id ? { ...a, status: targetStatus } : a))
    );

    try {
      await moverEtapaAcao({
        acao,
        novoStatus: targetStatus,
        tipoFinalNovo: resolveTipoFinalEtapa(targetStatus, etapasMap),
        tipoFinalAnterior: resolveTipoFinalEtapa(acao.status, etapasMap),
        relatosVinculados: submissoes.filter((s) => s.acao_id === acao.id),
        usuariosMap,
      });

      showFeedback(
        "success",
        `Ação ${formatCodigoAcao(acao.codigo)} movida para ${
          etapasMap[targetStatus]?.titulo ?? targetStatus
        }.`
      );
      await fetchAll();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao mover ação."
      );
      await fetchAll();
    }
  }

  async function handleCreateNovaAcao(input: {
    titulo: string;
    descricao: string | null;
    tipo: TipoAcaoKanban;
    area_responsavel_id: string | null;
    responsavel_id: string | null;
  }) {
    setSavingNovaAcao(true);
    try {
      const novaAcao = await criarAcaoKanban({
        titulo: input.titulo,
        descricao: input.descricao,
        tipo: input.tipo,
        status: etapas[0]?.slug ?? "em_analise",
        area_responsavel_id: input.area_responsavel_id,
        responsavel_id: input.responsavel_id,
      });

      setNovaAcaoOpen(false);
      showFeedback(
        "success",
        `Ação ${formatCodigoAcao(novaAcao.codigo)} criada com sucesso.`
      );
      await fetchAll();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao criar ação."
      );
    } finally {
      setSavingNovaAcao(false);
    }
  }

  async function handleSaveDetalhe(params: {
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
  }) {
    setSavingDetalhe(true);
    try {
      const prevPlano = normalize5W2H(params.acao.plano_5w2h);
      const creditouAgora = await sincronizarEfeitoDominoRelatos({
        acaoId: params.acao.id,
        tipoFinalNovo: resolveTipoFinalEtapa(params.novoStatus, etapasMap),
        tipoFinalAnterior: resolveTipoFinalEtapa(params.acao.status, etapasMap),
        justificativaRecusa: params.payload.justificativa_recusa,
        jaCreditouPontos: prevPlano.pontos_creditados,
        relatosVinculados: submissoes.filter(
          (s) => s.acao_id === params.acao.id
        ),
        usuariosMap,
      });

      params.payload.plano_5w2h.pontos_creditados = creditouAgora;

      await atualizarAcaoKanban(
        params.acao.id,
        params.payload,
        params.parecerObj
      );

      setDetalheOpen(false);
      showFeedback(
        "success",
        `Ação ${formatCodigoAcao(params.acao.codigo)} atualizada com sucesso.`
      );
      await fetchAll();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao salvar alterações."
      );
    } finally {
      setSavingDetalhe(false);
    }
  }

  async function handleVincularRelatoModal(relatoId: string) {
    if (!editingAcao) return;
    try {
      const tipoFinal = resolveTipoFinalEtapa(editingAcao.status, etapasMap);
      const novoStatusSub =
        tipoFinal === "concluido"
          ? "solucionado"
          : tipoFinal === "recusado"
          ? "recusado"
          : "em_andamento";

      await vincularRelatoAcao(relatoId, editingAcao.id, novoStatusSub);
      showFeedback("success", "Relato vinculado à ação.");
      await fetchAll();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao vincular relato."
      );
    }
  }

  async function handleSaveEtapa(
    targetEtapa: EtapaKanban | null,
    input: {
      titulo: string;
      cor_topo: string;
      ordem: number;
      tipo_final: TipoFinalEtapaKanban;
    }
  ) {
    setSavingEtapa(true);
    try {
      if (targetEtapa && etapasFromDb) {
        await editarEtapaKanban(targetEtapa.id, input);
        showFeedback("success", "Etapa atualizada com sucesso.");
      } else {
        await criarEtapaKanban({
          ...input,
          existingSlugs: Object.keys(etapasMap),
        });
        showFeedback("success", "Nova etapa adicionada ao Kanban.");
      }
      await fetchAll();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao salvar etapa."
      );
    } finally {
      setSavingEtapa(false);
    }
  }

  async function handleDeleteEtapa(etapa: EtapaKanban) {
    const cardsNaColuna = acoes.filter((a) => a.status === etapa.slug);
    if (cardsNaColuna.length > 0) {
      showFeedback(
        "error",
        `Não é possível excluir "${etapa.titulo}" porque existem ${cardsNaColuna.length} ação(ões) nesta coluna. Mova os cards antes.`
      );
      return;
    }

    if (!etapasFromDb) {
      showFeedback(
        "error",
        "Execute o script supabase/etapas_kanban.sql para gerenciar colunas no banco."
      );
      return;
    }

    try {
      await excluirEtapaKanban(etapa.id);
      showFeedback("success", `Etapa "${etapa.titulo}" excluída.`);
      await fetchAll();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao excluir etapa."
      );
    }
  }

  const acoesVisiveis = acoes.filter((acao) => {
    if (perfil?.role === "gestor") {
      const pertenceArea =
        Boolean(perfil.area_id) &&
        acao.area_responsavel_id === perfil.area_id;
      const ehResponsavel = acao.responsavel_id === perfil.id;
      if (!pertenceArea && !ehResponsavel) return false;
    } else if (filtroAreaId !== "todas") {
      if (filtroAreaId === "sem_area") {
        if (acao.area_responsavel_id !== null) return false;
      } else if (acao.area_responsavel_id !== filtroAreaId) {
        return false;
      }
    }

    if (filtroTipo !== "todos" && acao.tipo !== filtroTipo) {
      return false;
    }

    return true;
  });

  const areasAtivas = areas.filter((a) => a.ativa);
  const maxOrdemEtapa = etapas.reduce(
    (max, item) => (item.ordem > max ? item.ordem : max),
    0
  );

  return (
    <div className="w-full flex-1 min-h-0 flex flex-col">
      {/* Cabeçalho e Filtros */}
      <div className="shrink-0 mb-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-grafite">Quadro Kanban</h1>
          <p className="text-xs text-grafite-muted mt-0.5">
            {perfil?.role === "gestor"
              ? `Departamento: ${
                  perfil.area_nome ??
                  (perfil.area_id
                    ? areasMap[perfil.area_id] ?? "Carregando..."
                    : "Não vinculado")
                }`
              : "Priorização GUT, Plano de Ação 5W2H e acompanhamento de entregas"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isDiretoria && (
            <select
              value={filtroAreaId}
              onChange={(e) => setFiltroAreaId(e.target.value)}
              className="h-9 px-3 text-xs bg-superficie text-grafite border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-primaria/30"
            >
              <option value="todas">Todas as Áreas</option>
              <option value="sem_area">Sem Área Definida</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome}
                </option>
              ))}
            </select>
          )}

          <div className="inline-flex bg-superficie border border-borda rounded-md p-1">
            <button
              type="button"
              onClick={() => setFiltroTipo("todos")}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                filtroTipo === "todos"
                  ? "bg-primaria text-white"
                  : "text-grafite hover:bg-fundo"
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setFiltroTipo("melhoria_processo")}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                filtroTipo === "melhoria_processo"
                  ? "bg-primaria text-white"
                  : "text-grafite hover:bg-fundo"
              }`}
            >
              Melhoria de Processo
            </button>
            <button
              type="button"
              onClick={() => setFiltroTipo("inovacao")}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                filtroTipo === "inovacao"
                  ? "bg-primaria text-white"
                  : "text-grafite hover:bg-fundo"
              }`}
            >
              Inovação
            </button>
          </div>

          {podeGerenciarEtapasKanban && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setEtapaModalOpen(true)}
            >
              <SlidersHorizontal className="w-4 h-4 text-primaria" />
              Editar Etapas
            </Button>
          )}

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setNovaAcaoOpen(true)}
          >
            <Plus className="w-4 h-4" />
            Nova Ação
          </Button>
        </div>
      </div>

      {feedback && (
        <div
          className={`shrink-0 mb-3 flex items-center gap-2 px-4 py-2.5 rounded-md border text-xs font-medium ${
            feedback.type === "success"
              ? "bg-primaria-light text-primaria border-primaria/30"
              : "bg-critico-light text-critico border-critico/30"
          }`}
        >
          {feedback.type === "success" ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Quadro Kanban Horizontal Dinâmico */}
      {loading ? (
        <div className="flex-1 min-h-0 flex items-stretch gap-4 overflow-x-auto overflow-y-hidden pb-1">
          {DEFAULT_ETAPAS_KANBAN.map((col) => (
            <div
              key={col.slug}
              style={{ borderTopColor: col.cor_topo }}
              className="t-skeleton flex-1 min-w-[270px] bg-[#ECEEEB] border border-gray-200/90 border-t-4 rounded-xl h-full"
            />
          ))}
        </div>
      ) : (
        <div className="t-reveal flex-1 min-h-0 flex items-stretch gap-4 overflow-x-auto overflow-y-hidden pb-1">
          {etapas.map((col) => {
            const cardsColuna = acoesVisiveis
              .filter((a) => a.status === col.slug)
              .sort((a, b) => (b.gut_score ?? 0) - (a.gut_score ?? 0));

            return (
              <KanbanColumn
                key={col.id}
                etapa={col}
                cards={cardsColuna}
                submissoes={submissoes}
                areasMap={areasMap}
                usuariosMap={usuariosMap}
                isDragTarget={dragOverStatus === col.slug}
                draggedAcaoId={draggedAcaoId}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverStatus !== col.slug) {
                    setDragOverStatus(col.slug);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverStatus === col.slug) {
                    setDragOverStatus(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDropOnColumn(col.slug);
                }}
                onDragStartCard={(acaoId) => setDraggedAcaoId(acaoId)}
                onDragEndCard={() => {
                  setDraggedAcaoId(null);
                  setDragOverStatus(null);
                }}
                onClickCard={(acao) => openEditAcaoModal(acao)}
              />
            );
          })}
        </div>
      )}

      {/* Modais */}
      <NovaAcaoModal
        open={novaAcaoOpen}
        areasAtivas={areasAtivas}
        usuarios={usuarios}
        defaultAreaId={
          perfil?.role === "gestor" && perfil.area_id ? perfil.area_id : ""
        }
        saving={savingNovaAcao}
        onClose={() => setNovaAcaoOpen(false)}
        onCreate={handleCreateNovaAcao}
      />

      <AcaoDetalheModal
        open={detalheOpen}
        acao={editingAcao}
        initialOptions={detalheOptions}
        etapas={etapas}
        etapasMap={etapasMap}
        areasAtivas={areasAtivas}
        areasMap={areasMap}
        usuarios={usuarios}
        usuariosMap={usuariosMap}
        submissoes={submissoes}
        perfil={perfil}
        saving={savingDetalhe}
        onClose={() => setDetalheOpen(false)}
        onSave={handleSaveDetalhe}
        onVincularRelato={handleVincularRelatoModal}
      />

      <EtapaKanbanModal
        open={etapaModalOpen}
        etapas={etapas}
        acoes={acoes}
        etapasFromDb={etapasFromDb}
        defaultOrdem={maxOrdemEtapa + 1}
        saving={savingEtapa}
        onClose={() => setEtapaModalOpen(false)}
        onSaveEtapa={handleSaveEtapa}
        onDeleteEtapa={handleDeleteEtapa}
      />
    </div>
  );
}

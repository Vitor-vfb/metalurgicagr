"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { AlertCircle, Check } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import {
  listarDadosTriagemRelatos,
  marcarRelatoSolucionado,
  recusarRelato,
  transferirAreaRelato,
  vincularRelatoAcao,
} from "@/services/relatos.service";
import { criarAcaoKanban } from "@/services/kanban.service";
import type {
  Area,
  AcaoKanban,
  StatusSubmissao,
  Submissao,
  TipoAcaoKanban,
  TipoFormulario,
} from "@/types/database";
import { Card } from "@/components/ui/Card";
import { formatCodigoAcao } from "@/features/kanban/kanban.utils";
import { NovaAcaoModal } from "@/features/kanban/NovaAcaoModal";
import { RelatoCompactCard } from "./RelatoCompactCard";
import { RelatoDetalheModal } from "./RelatoDetalheModal";

type FiltroTipo = "todos" | TipoFormulario;

interface ColunaConfig {
  status: StatusSubmissao;
  titulo: string;
  topBorderClass: string;
  countBadgeClass: string;
}

const COLUNAS: ColunaConfig[] = [
  {
    status: "sem_acao",
    titulo: "Sem ação",
    topBorderClass: "border-t-4 border-t-alerta",
    countBadgeClass: "bg-alerta-light text-alerta border-alerta/30",
  },
  {
    status: "em_andamento",
    titulo: "Com ação em andamento",
    topBorderClass: "border-t-4 border-t-grafite",
    countBadgeClass: "bg-fundo text-grafite border-borda",
  },
  {
    status: "solucionado",
    titulo: "Solucionados",
    topBorderClass: "border-t-4 border-t-primaria",
    countBadgeClass: "bg-primaria-light text-primaria border-primaria/30",
  },
  {
    status: "recusado",
    titulo: "Recusados",
    topBorderClass: "border-t-4 border-t-critico",
    countBadgeClass: "bg-critico-light text-critico border-critico/30",
  },
];

export function RelatosBoard() {
  const { perfilUsuario: perfil, loadingUser, isDiretoria } = useUser();

  const [submissoes, setSubmissoes] = useState<Submissao[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [acoes, setAcoes] = useState<AcaoKanban[]>([]);
  const [perguntasMap, setPerguntasMap] = useState<Record<string, string>>({});
  const [usuariosMap, setUsuariosMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Filtros
  const [filtroAreaId, setFiltroAreaId] = useState<string>("todas");
  const [filtroTipo, setFiltroTipo] = useState<FiltroTipo>("todos");

  // Feedback discreto
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Modais
  const [selectedRelato, setSelectedRelato] = useState<Submissao | null>(null);
  const [criarAcaoRelato, setCriarAcaoRelato] = useState<Submissao | null>(
    null
  );
  const [savingNovaAcao, setSavingNovaAcao] = useState(false);

  const showFeedback = useCallback(
    (type: "success" | "error", message: string) => {
      setFeedback({ type, message });
      setTimeout(() => {
        setFeedback((prev) => (prev?.message === message ? null : prev));
      }, 3500);
    },
    []
  );

  const fetchAll = useCallback(async () => {
    if (loadingUser) return;
    setLoading(true);
    try {
      const dados = await listarDadosTriagemRelatos(perfil);
      setSubmissoes(dados.submissoes);
      setAreas(dados.areas);
      setAcoes(dados.acoes);
      setPerguntasMap(dados.perguntasMap);
      setUsuariosMap(dados.usuariosMap);

      setSelectedRelato((prev) =>
        prev
          ? dados.submissoes.find((s) => s.id === prev.id) ?? null
          : null
      );
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao carregar relatos."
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

  const areasAtivas = useMemo(() => areas.filter((a) => a.ativa), [areas]);
  const areasMap = useMemo(() => {
    const map: Record<string, string> = {};
    areas.forEach((a) => {
      map[a.id] = a.nome;
    });
    return map;
  }, [areas]);

  const acoesAbertas = useMemo(
    () =>
      acoes.filter((a) => a.status !== "concluido" && a.status !== "recusado"),
    [acoes]
  );

  const acoesMap = useMemo(() => {
    const map: Record<string, AcaoKanban> = {};
    acoes.forEach((a) => {
      map[a.id] = a;
    });
    return map;
  }, [acoes]);

  async function handleSalvarTriagem(
    relato: Submissao,
    changes: { novaAreaId: string; novaAcaoId: string }
  ) {
    setProcessingId(relato.id);
    try {
      const areaMudou =
        Boolean(changes.novaAreaId) &&
        changes.novaAreaId !== (relato.area_destino_id ?? "");
      const acaoMudou =
        Boolean(changes.novaAcaoId) &&
        changes.novaAcaoId !== "__CRIAR_NOVA__" &&
        changes.novaAcaoId !== (relato.acao_id ?? "");

      if (areaMudou) {
        await transferirAreaRelato(relato.id, changes.novaAreaId);
      }

      if (acaoMudou) {
        await vincularRelatoAcao(relato.id, changes.novaAcaoId);
      }

      if (areaMudou || acaoMudou) {
        showFeedback(
          "success",
          `Alterações do protocolo #${relato.codigo} salvas com sucesso.`
        );
        await fetchAll();
      }
      setSelectedRelato(null);
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao salvar alterações."
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function handleCreateNovaAcao(input: {
    titulo: string;
    descricao: string | null;
    tipo: TipoAcaoKanban;
    area_responsavel_id: string | null;
    responsavel_id: string | null;
  }) {
    if (!criarAcaoRelato) return;
    setSavingNovaAcao(true);
    try {
      const acaoCriada = await criarAcaoKanban({
        titulo: input.titulo,
        descricao:
          input.descricao ??
          `Originada a partir do protocolo #${criarAcaoRelato.codigo}`,
        tipo: input.tipo,
        status: "em_analise",
        area_responsavel_id: input.area_responsavel_id,
        responsavel_id: input.responsavel_id,
      });

      await vincularRelatoAcao(criarAcaoRelato.id, acaoCriada.id);
      setCriarAcaoRelato(null);
      showFeedback(
        "success",
        `Ação ${formatCodigoAcao(acaoCriada.codigo)} criada e vinculada ao relato #${criarAcaoRelato.codigo}.`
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

  async function handleMarkSolucionado(relato: Submissao) {
    setProcessingId(relato.id);
    try {
      await marcarRelatoSolucionado(relato.id);
      showFeedback(
        "success",
        `Protocolo #${relato.codigo} marcado como Solucionado.`
      );
      await fetchAll();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao solucionar relato."
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function handleRecusarRelato(relatoId: string, justificativa: string) {
    try {
      await recusarRelato(relatoId, justificativa);
      showFeedback("success", "Relato movido para Recusados.");
      await fetchAll();
    } catch (err) {
      showFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao recusar relato."
      );
    }
  }

  const relatosFiltrados = submissoes.filter((s) => {
    if (perfil?.role === "gestor") {
      if (perfil.area_id && s.area_destino_id !== perfil.area_id) {
        return false;
      }
    } else if (filtroAreaId !== "todas") {
      if (filtroAreaId === "sem_area") {
        if (s.area_destino_id !== null) return false;
      } else if (s.area_destino_id !== filtroAreaId) {
        return false;
      }
    }

    if (filtroTipo !== "todos" && s.tipo !== filtroTipo) {
      return false;
    }

    return true;
  });

  function resolveAutorNome(s: Submissao): string {
    if (s.anonimo) return "Anônimo";
    if (s.nome_identificado && s.nome_identificado.trim()) {
      return s.nome_identificado;
    }
    if (s.autor_id && usuariosMap[s.autor_id]) {
      return usuariosMap[s.autor_id];
    }
    return "Anônimo";
  }

  function resolveResumoRelato(s: Submissao): {
    assunto: string;
    resumo: string;
  } {
    const r = s.respostas_dinamicas ?? {};

    const assuntoRaw =
      r["Qual é o assunto da sua proposta?"] ??
      r["Em qual assunto sua ideia está relacionada?"] ??
      r["Qual é o nome da sua ideia?"] ??
      null;

    const assunto =
      assuntoRaw && String(assuntoRaw).trim()
        ? String(assuntoRaw).trim()
        : s.tipo === "ideia"
        ? "Inovação"
        : "Melhoria";

    const chavesDescricaoPrioritarias = [
      "Como funciona atualmente? O que poderia melhorar?",
      "Descreva sua ideia.",
      "Qual é o nome da sua ideia?",
      "Você tem alguma sugestão de como melhorar?",
      "Em qual área acontece ou está relacionado esse problema?",
    ];

    for (const chave of chavesDescricaoPrioritarias) {
      const val = r[chave];
      if (val !== null && val !== undefined && String(val).trim() !== "") {
        const texto = String(val).trim();
        if (texto !== assunto) {
          return { assunto, resumo: texto };
        }
      }
    }

    const chavesIgnoradas = [
      "identificar",
      "contato",
      "ramal",
      "email",
      "e-mail",
      "telefone",
      "whatsapp",
      "área deve ser responsável",
      "assunto",
    ];
    const valoresIgnorados = new Set([
      "não, prefiro enviar anonimamente",
      "sim, quero me identificar",
      "não sei / preciso de orientação",
    ]);

    const fallback = Object.entries(r).find(([k, v]) => {
      if (k.startsWith("_")) return false;
      if (v === null || v === undefined) return false;
      const texto = String(v).trim();
      if (!texto || texto === assunto) return false;
      const keyLower = k.toLowerCase();
      if (chavesIgnoradas.some((ig) => keyLower.includes(ig))) return false;
      if (valoresIgnorados.has(texto.toLowerCase())) return false;
      return true;
    });

    return {
      assunto,
      resumo: fallback ? String(fallback[1]).trim() : "Sem descrição registrada",
    };
  }

  function resolveJustificativaRecusa(s: Submissao): string | null {
    if (s.justificativa_recusa) return s.justificativa_recusa;
    const raw = s.respostas_dinamicas?._justificativa_recusa;
    return typeof raw === "string" ? raw : null;
  }

  return (
    <div className="w-full flex-1 min-h-0 flex flex-col">
      {/* Cabeçalho e Filtros */}
      <div className="shrink-0 mb-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-grafite">
            Relatos e Ideias
          </h1>
          <p className="text-xs text-grafite-muted mt-0.5">
            {perfil?.role === "gestor"
              ? `Departamento: ${
                  perfil.area_nome ??
                  (perfil.area_id
                    ? areasMap[perfil.area_id] ?? "Carregando..."
                    : "Não vinculado")
                }`
              : "Triagem geral, transferência entre departamentos e vínculo com ações do Kanban"}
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
              onClick={() => setFiltroTipo("problema")}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                filtroTipo === "problema"
                  ? "bg-primaria text-white"
                  : "text-grafite hover:bg-fundo"
              }`}
            >
              Melhorias
            </button>
            <button
              type="button"
              onClick={() => setFiltroTipo("ideia")}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                filtroTipo === "ideia"
                  ? "bg-primaria text-white"
                  : "text-grafite hover:bg-fundo"
              }`}
            >
              Inovação
            </button>
          </div>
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

      {/* Aviso se Gestor ainda não estiver vinculado a uma área */}
      {!loadingUser &&
      !loading &&
      perfil?.role === "gestor" &&
      !perfil.area_id ? (
        <Card
          padding="lg"
          className="text-center space-y-2 border-t-4 border-t-alerta"
        >
          <AlertCircle className="w-6 h-6 text-alerta mx-auto" />
          <p className="text-sm font-medium text-grafite">
            Seu usuário ainda não possui uma área vinculada. Peça à Diretoria
            para vincular seu departamento na aba Administração.
          </p>
        </Card>
      ) : loading ? (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLUNAS.map((col) => (
            <div
              key={col.status}
              className={`t-skeleton bg-[#ECEEEB] border border-gray-200/80 rounded-xl p-3 h-full min-h-0 ${col.topBorderClass}`}
            />
          ))}
        </div>
      ) : (
        <div className="t-reveal flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLUNAS.map((col) => {
            const itensColuna = relatosFiltrados.filter(
              (r) => r.status === col.status
            );

            return (
              <div
                key={col.status}
                className={`bg-[#ECEEEB] border border-gray-200/80 rounded-xl p-3 flex flex-col h-full min-h-0 ${col.topBorderClass}`}
              >
                <div className="pb-3 mb-2.5 border-b border-gray-300/70 flex items-center justify-between shrink-0">
                  <h2 className="text-sm font-semibold text-grafite">
                    {col.titulo}
                  </h2>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded border ${col.countBadgeClass}`}
                  >
                    {itensColuna.length}
                  </span>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2.5">
                  {itensColuna.length === 0 ? (
                    <div className="py-12 text-center text-xs text-grafite-muted">
                      Nenhum relato nesta etapa.
                    </div>
                  ) : (
                    itensColuna.map((relato) => {
                      const { assunto, resumo } = resolveResumoRelato(relato);
                      return (
                        <RelatoCompactCard
                          key={relato.id}
                          relato={relato}
                          autorNome={resolveAutorNome(relato)}
                          nomeArea={
                            relato.area_destino_id
                              ? areasMap[relato.area_destino_id] ?? "Área"
                              : "Geral"
                          }
                          assunto={assunto}
                          resumo={resumo}
                          onClick={() => setSelectedRelato(relato)}
                        />
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Detalhado do Relato */}
      <RelatoDetalheModal
        relato={selectedRelato}
        autorNome={selectedRelato ? resolveAutorNome(selectedRelato) : ""}
        justificativaRecusa={
          selectedRelato ? resolveJustificativaRecusa(selectedRelato) : null
        }
        areasAtivas={areasAtivas}
        areasMap={areasMap}
        acoesAbertas={acoesAbertas}
        acoesMap={acoesMap}
        perguntasMap={perguntasMap}
        processing={
          selectedRelato !== null && processingId === selectedRelato.id
        }
        onClose={() => setSelectedRelato(null)}
        onSaveTriagem={handleSalvarTriagem}
        onRequestNovaAcao={(relato) => setCriarAcaoRelato(relato)}
        onMarkSolucionado={handleMarkSolucionado}
        onRecusarRelato={handleRecusarRelato}
      />

      {/* Modal de Criar Nova Ação a partir do Relato */}
      <NovaAcaoModal
        open={criarAcaoRelato !== null}
        areasAtivas={areasAtivas}
        usuarios={[]}
        defaultAreaId={criarAcaoRelato?.area_destino_id ?? ""}
        defaultTipo={
          criarAcaoRelato?.tipo === "ideia" ? "inovacao" : "melhoria_processo"
        }
        subtituloHeader={
          criarAcaoRelato
            ? `Nova Ação (Relato #${criarAcaoRelato.codigo})`
            : undefined
        }
        saving={savingNovaAcao}
        onClose={() => setCriarAcaoRelato(null)}
        onCreate={handleCreateNovaAcao}
      />
    </div>
  );
}

"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Calendar,
  FolderKanban,
  Eye,
  CheckCircle2,
  ArrowRight,
  Clock,
  Building2,
} from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import {
  listarDadosMeuPainel,
  type AcaoResumo,
} from "@/services/submissoes.service";
import type {
  AcaoKanban,
  EtapaKanban,
  StatusSubmissao,
  Submissao,
} from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import {
  formatCodigoAcao,
  getAcaoPriorizacao,
  getBadgeStyleForColor,
  normalize5W2H,
} from "@/features/kanban/kanban.utils";
import { formatSentenceCase } from "@/features/painel/painel.utils";

type ProgramaFiltro = "todas" | "melhorias" | "inovacao";
type StatusFiltro = "todos" | StatusSubmissao;
type PendenciaPrazoFiltro = "todas" | "atrasadas" | "em_breve" | "sem_prazo";
type PendenciaTipoFiltro = "todos" | "melhoria_processo" | "inovacao";
type PendenciaOrdem = "prazo" | "prioridade" | "recentes";

function getDiffDiasPrazo(prazo: string | null): number | null {
  if (!prazo) return null;
  const dataPrazo = new Date(`${prazo}T00:00:00`);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return Math.round((dataPrazo.getTime() - hoje.getTime()) / 86400000);
}

function getNormalizedPriorityScore(acao: AcaoKanban): number {
  const prio = getAcaoPriorizacao(acao);
  if (!prio.score || prio.score <= 0) return 0;
  if (prio.modelo === "impacto_esforco") {
    return (prio.score / 25) * 100;
  }
  return (prio.score / 125) * 100;
}

const statusMap: Record<
  StatusSubmissao,
  { label: string; variant: BadgeVariant }
> = {
  sem_acao: { label: "Sem ação", variant: "warning" },
  em_andamento: { label: "Em andamento", variant: "neutral" },
  solucionado: { label: "Solucionado", variant: "success" },
  recusado: { label: "Recusado", variant: "critical" },
};

function extractResumo(s: Submissao): string {
  const respostas = s.respostas_dinamicas ?? {};
  const prioridadeChaves = [
    "Qual é o assunto da sua proposta?",
    "Em qual assunto sua ideia está relacionada?",
    "Descreva brevemente o problema",
    "Descreva sua ideia",
  ];

  for (const chave of prioridadeChaves) {
    const val = respostas[chave];
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      const texto = String(val).trim();
      return texto.length > 70 ? `${texto.slice(0, 70)}...` : texto;
    }
  }

  for (const [k, v] of Object.entries(respostas)) {
    if (k.startsWith("_")) continue;
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      const texto = String(v).trim();
      return texto.length > 70 ? `${texto.slice(0, 70)}...` : texto;
    }
  }

  return "Sem resumo informado";
}

function getPrazoUrgenciaPill(prazo: string | null): {
  label: string;
  className: string;
} {
  if (!prazo) {
    return {
      label: "Sem prazo definido",
      className: "bg-gray-100 text-gray-600 border-gray-200",
    };
  }

  const dataPrazo = new Date(`${prazo}T00:00:00`);
  const dataFormatada = dataPrazo.toLocaleDateString("pt-BR");
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const diffDias = Math.round(
    (dataPrazo.getTime() - hoje.getTime()) / 86400000
  );

  if (diffDias < 0) {
    return {
      label: `${dataFormatada} · ${Math.abs(diffDias)}d atrasado`,
      className: "bg-red-50 text-red-700 border-red-200",
    };
  }

  if (diffDias <= 3) {
    return {
      label:
        diffDias === 0
          ? `${dataFormatada} · Vence hoje`
          : `${dataFormatada} · Vence em ${diffDias}d`,
      className: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }

  return {
    label: `${dataFormatada} · No prazo`,
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
}

export default function MinhasContribuicoesPage() {
  const { perfilUsuario } = useUser();
  const [contribuicoesPessoais, setContribuicoesPessoais] = useState<
    Submissao[]
  >([]);
  const [relatosArea, setRelatosArea] = useState<Submissao[]>([]);
  const [pendenciasPessoais, setPendenciasPessoais] = useState<AcaoKanban[]>(
    []
  );
  const [acoesArea, setAcoesArea] = useState<AcaoKanban[]>([]);
  const [escopoAcoes, setEscopoAcoes] = useState<"pessoais" | "area">(
    "pessoais"
  );
  const [escopoRelatos, setEscopoRelatos] = useState<"pessoais" | "area">(
    "pessoais"
  );
  const [etapasMap, setEtapasMap] = useState<Record<string, EtapaKanban>>({});
  const [areasMap, setAreasMap] = useState<Record<string, string>>({});
  const [acoesMap, setAcoesMap] = useState<Record<string, AcaoResumo>>({});
  const [loading, setLoading] = useState(true);

  const [filtroPrograma, setFiltroPrograma] =
    useState<ProgramaFiltro>("todas");
  const [filtroStatus, setFiltroStatus] = useState<StatusFiltro>("todos");
  const [pendFiltroPrazo, setPendFiltroPrazo] =
    useState<PendenciaPrazoFiltro>("todas");
  const [pendFiltroTipo, setPendFiltroTipo] =
    useState<PendenciaTipoFiltro>("todos");
  const [pendFiltroEtapa, setPendFiltroEtapa] = useState<string>("todas");
  const [pendOrdem, setPendOrdem] = useState<PendenciaOrdem>("prazo");
  const [selectedItem, setSelectedItem] = useState<Submissao | null>(null);
  const [selectedPendencia, setSelectedPendencia] = useState<AcaoKanban | null>(
    null
  );

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        if (!perfilUsuario?.id) {
          setContribuicoesPessoais([]);
          setRelatosArea([]);
          setPendenciasPessoais([]);
          setAcoesArea([]);
          return;
        }

        const res = await listarDadosMeuPainel({
          id: perfilUsuario.id,
          nome: perfilUsuario.nome,
          area_id: perfilUsuario.area_id,
        });

        setAreasMap(res.areasMap);
        setAcoesMap(res.acoesMap);
        setEtapasMap(res.etapasMap);
        setContribuicoesPessoais(res.submissoesPessoais);
        setRelatosArea(res.relatosArea);
        setPendenciasPessoais(res.pendenciasPessoais);
        setAcoesArea(res.acoesArea);

        // Comportamento inteligente: se o colaborador tiver 0 itens pessoais mas houver itens na área, abre direto a visão da área
        if (
          res.pendenciasPessoais.length === 0 &&
          res.acoesArea.length > 0
        ) {
          setEscopoAcoes("area");
        } else {
          setEscopoAcoes("pessoais");
        }

        if (
          res.submissoesPessoais.length === 0 &&
          res.relatosArea.length > 0
        ) {
          setEscopoRelatos("area");
        } else {
          setEscopoRelatos("pessoais");
        }
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [perfilUsuario]);

  const areaUsuarioNome = useMemo(() => {
    if (perfilUsuario?.area_nome) return perfilUsuario.area_nome;
    if (perfilUsuario?.area_id && areasMap[perfilUsuario.area_id]) {
      return areasMap[perfilUsuario.area_id];
    }
    return null;
  }, [perfilUsuario, areasMap]);

  const pendencias =
    escopoAcoes === "area" ? acoesArea : pendenciasPessoais;
  const contribuicoes =
    escopoRelatos === "area" ? relatosArea : contribuicoesPessoais;

  const podeAcessarKanban =
    perfilUsuario?.role === "diretoria" || perfilUsuario?.role === "gestor";

  const pendCounts = useMemo(() => {
    let atrasadas = 0;
    let emBreve = 0;
    let semPrazo = 0;
    for (const acao of pendencias) {
      const diff = getDiffDiasPrazo(acao.prazo);
      if (diff === null) {
        semPrazo += 1;
      } else if (diff < 0) {
        atrasadas += 1;
      } else if (diff <= 7) {
        emBreve += 1;
      }
    }
    return {
      todas: pendencias.length,
      atrasadas,
      em_breve: emBreve,
      sem_prazo: semPrazo,
    };
  }, [pendencias]);

  const etapasPendenciaOpcoes = useMemo(() => {
    const lista = Object.values(etapasMap)
      .filter(
        (e) =>
          e.tipo_final !== "concluido" &&
          e.tipo_final !== "recusado" &&
          e.slug !== "concluido" &&
          e.slug !== "recusado"
      )
      .sort((a, b) => a.ordem - b.ordem);
    if (lista.length > 0) return lista;
    return [
      { slug: "em_analise", titulo: "Triagem" },
      { slug: "aprovado", titulo: "Aprovado" },
      { slug: "em_execucao", titulo: "Em execução" },
      { slug: "em_verificacao", titulo: "Em verificação" },
    ];
  }, [etapasMap]);

  const pendenciasFiltradas = useMemo(() => {
    const filtradas = pendencias.filter((acao) => {
      if (pendFiltroTipo !== "todos" && acao.tipo !== pendFiltroTipo) {
        return false;
      }
      if (pendFiltroEtapa !== "todas" && acao.status !== pendFiltroEtapa) {
        return false;
      }
      if (pendFiltroPrazo !== "todas") {
        const diff = getDiffDiasPrazo(acao.prazo);
        if (pendFiltroPrazo === "atrasadas" && (diff === null || diff >= 0)) {
          return false;
        }
        if (
          pendFiltroPrazo === "em_breve" &&
          (diff === null || diff < 0 || diff > 7)
        ) {
          return false;
        }
        if (pendFiltroPrazo === "sem_prazo" && diff !== null) {
          return false;
        }
      }
      return true;
    });

    return [...filtradas].sort((a, b) => {
      if (pendOrdem === "recentes") {
        return b.codigo - a.codigo;
      }
      if (pendOrdem === "prioridade") {
        const diffPrio =
          getNormalizedPriorityScore(b) - getNormalizedPriorityScore(a);
        if (diffPrio !== 0) return diffPrio;
        return b.codigo - a.codigo;
      }
      // Padrão: "prazo" (atrasadas e mais próximas primeiro; sem prazo por último)
      if (!a.prazo && !b.prazo) return b.codigo - a.codigo;
      if (!a.prazo) return 1;
      if (!b.prazo) return -1;
      const cmp = a.prazo.localeCompare(b.prazo);
      return cmp !== 0 ? cmp : b.codigo - a.codigo;
    });
  }, [
    pendencias,
    pendFiltroPrazo,
    pendFiltroTipo,
    pendFiltroEtapa,
    pendOrdem,
  ]);

  function handleLimparFiltrosPendencias() {
    setPendFiltroPrazo("todas");
    setPendFiltroTipo("todos");
    setPendFiltroEtapa("todas");
  }

  const kpis = useMemo(() => {
    return {
      pendencias: pendenciasPessoais.length,
      total: contribuicoesPessoais.length,
      semAcao: contribuicoesPessoais.filter((s) => s.status === "sem_acao")
        .length,
      emAndamento: contribuicoesPessoais.filter(
        (s) => s.status === "em_andamento"
      ).length,
      concluidas: contribuicoesPessoais.filter(
        (s) => s.status === "solucionado"
      ).length,
    };
  }, [contribuicoesPessoais, pendenciasPessoais]);

  const kpisArea = useMemo(() => {
    return {
      pendencias: acoesArea.length,
      total: relatosArea.length,
      semAcao: relatosArea.filter((s) => s.status === "sem_acao").length,
      emAndamento: relatosArea.filter((s) => s.status === "em_andamento")
        .length,
      concluidas: relatosArea.filter((s) => s.status === "solucionado").length,
    };
  }, [relatosArea, acoesArea]);

  const contribuicoesFiltradas = useMemo(() => {
    return contribuicoes.filter((s) => {
      if (filtroPrograma === "melhorias" && s.tipo !== "problema") return false;
      if (filtroPrograma === "inovacao" && s.tipo !== "ideia") return false;
      if (filtroStatus !== "todos" && s.status !== filtroStatus) return false;
      return true;
    });
  }, [contribuicoes, filtroPrograma, filtroStatus]);

  const acaoVinculadaModal = selectedItem?.acao_id
    ? acoesMap[selectedItem.acao_id] ?? null
    : null;

  return (
    <div className="t-reveal w-full max-w-[1800px] mx-auto space-y-6">
      {/* Cabeçalho com Ação */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-[#292D30]">Meu Painel</h1>
            {areaUsuarioNome && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-gray-200 text-xs font-semibold text-[#526B60] shadow-2xs">
                <Building2 className="w-3.5 h-3.5" />
                Setor: {areaUsuarioNome}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600">
            Visão geral das suas pendências de execução e histórico de
            contribuições enviadas
          </p>
        </div>

        <Link
          href="/nova-submissao"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md text-xs font-semibold bg-primaria text-white hover:bg-primaria-hover transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          Nova Contribuição
        </Link>
      </div>

      {/* 5 Cards de KPI no Topo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card
          padding="sm"
          className="border-t-[3px] border-t-[#D49A42] bg-amber-50/40 space-y-1.5"
        >
          <span className="block text-xs font-semibold uppercase tracking-wider text-amber-800">
            Pendências sob Minha Resp.
          </span>
          <p className="text-2xl font-bold text-[#292D30]">
            {loading ? "—" : kpis.pendencias}
          </p>
          {areaUsuarioNome && !loading && (
            <p className="text-[11px] text-amber-900/80 font-medium truncate">
              {kpisArea.pendencias} na sua área: {areaUsuarioNome}
            </p>
          )}
        </Card>

        <Card
          padding="sm"
          className="border-t-[3px] border-t-[#292D30] space-y-1.5"
        >
          <span className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
            Total Enviado
          </span>
          <p className="text-2xl font-bold text-grafite">
            {loading ? "—" : kpis.total}
          </p>
          {areaUsuarioNome && !loading && (
            <p className="text-[11px] text-gray-500 font-medium truncate">
              {kpisArea.total} na sua área: {areaUsuarioNome}
            </p>
          )}
        </Card>

        <Card
          padding="sm"
          className="border-t-[3px] border-t-[#D49A42] space-y-1.5"
        >
          <span className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
            Aguardando Triagem
          </span>
          <p className="text-2xl font-bold text-alerta">
            {loading ? "—" : kpis.semAcao}
          </p>
          {areaUsuarioNome && !loading && (
            <p className="text-[11px] text-gray-500 font-medium truncate">
              {kpisArea.semAcao} na sua área: {areaUsuarioNome}
            </p>
          )}
        </Card>

        <Card
          padding="sm"
          className="border-t-[3px] border-t-[#292D30] space-y-1.5"
        >
          <span className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
            Em Andamento
          </span>
          <p className="text-2xl font-bold text-grafite">
            {loading ? "—" : kpis.emAndamento}
          </p>
          {areaUsuarioNome && !loading && (
            <p className="text-[11px] text-gray-500 font-medium truncate">
              {kpisArea.emAndamento} na sua área: {areaUsuarioNome}
            </p>
          )}
        </Card>

        <Card
          padding="sm"
          className="border-t-[3px] border-t-[#526B60] space-y-1.5"
        >
          <span className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
            Concluídas
          </span>
          <p className="text-2xl font-bold text-primaria">
            {loading ? "—" : kpis.concluidas}
          </p>
          {areaUsuarioNome && !loading && (
            <p className="text-[11px] text-gray-500 font-medium truncate">
              {kpisArea.concluidas} na sua área: {areaUsuarioNome}
            </p>
          )}
        </Card>
      </div>

      {/* Seção Superior: Minhas Pendências e Atividades Futuras */}
      <section className="bg-white border border-gray-300/85 shadow-sm rounded-2xl p-6 mb-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-gray-200 pb-3">
          <div>
            <h2 className="text-lg font-bold text-[#292D30]">
              {escopoAcoes === "area"
                ? `Ações em Andamento na Minha Área${
                    areaUsuarioNome ? ` (${areaUsuarioNome})` : ""
                  }`
                : "Minhas Pendências e Atividades Futuras"}
            </h2>
            <p className="text-xs text-gray-600 mt-0.5">
              {escopoAcoes === "area"
                ? "Acompanhamento de todas as ações do Kanban vinculadas ao seu setor"
                : "Ações do Kanban atribuídas a você como responsável ou participante"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {perfilUsuario?.area_id && (
              <div className="inline-flex bg-[#F4F5F3] border border-gray-200 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setEscopoAcoes("pessoais")}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    escopoAcoes === "pessoais"
                      ? "bg-[#526B60] text-white"
                      : "text-gray-700 hover:text-[#292D30]"
                  }`}
                >
                  Minhas Pendências ({pendenciasPessoais.length})
                </button>
                <button
                  type="button"
                  onClick={() => setEscopoAcoes("area")}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    escopoAcoes === "area"
                      ? "bg-[#526B60] text-white"
                      : "text-gray-700 hover:text-[#292D30]"
                  }`}
                >
                  Ações da Minha Área ({acoesArea.length})
                </button>
              </div>
            )}

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F5F3] border border-gray-200 text-xs font-semibold text-[#292D30]">
              <Clock className="w-3.5 h-3.5 text-[#526B60]" />
              {loading
                ? "Carregando..."
                : `${pendencias.length} ${
                    pendencias.length === 1 ? "item" : "itens"
                  }`}
            </span>
          </div>
        </div>

        {!loading && pendencias.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 pb-3 border-b border-gray-100">
            {/* Pílulas de Filtro Rápido por Situação/Prazo */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPendFiltroPrazo("todas")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  pendFiltroPrazo === "todas"
                    ? "bg-[#292D30] text-white"
                    : "bg-[#F4F5F3] text-gray-700 hover:bg-gray-200/70"
                }`}
              >
                <span>Todas</span>
                <span className="opacity-80">({pendCounts.todas})</span>
              </button>

              <button
                type="button"
                onClick={() => setPendFiltroPrazo("atrasadas")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  pendFiltroPrazo === "atrasadas"
                    ? "bg-[#C64B45] text-white"
                    : pendCounts.atrasadas > 0
                    ? "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100/70"
                    : "bg-[#F4F5F3] text-gray-600 hover:bg-gray-200/70"
                }`}
              >
                <span>Em atraso</span>
                <span className="opacity-85">({pendCounts.atrasadas})</span>
              </button>

              <button
                type="button"
                onClick={() => setPendFiltroPrazo("em_breve")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  pendFiltroPrazo === "em_breve"
                    ? "bg-[#526B60] text-white"
                    : "bg-[#F4F5F3] text-gray-700 hover:bg-gray-200/70"
                }`}
              >
                <span>Vencem em breve</span>
                <span className="opacity-80">({pendCounts.em_breve})</span>
              </button>

              <button
                type="button"
                onClick={() => setPendFiltroPrazo("sem_prazo")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  pendFiltroPrazo === "sem_prazo"
                    ? "bg-[#292D30] text-white"
                    : "bg-[#F4F5F3] text-gray-700 hover:bg-gray-200/70"
                }`}
              >
                <span>Sem prazo definido</span>
                <span className="opacity-80">({pendCounts.sem_prazo})</span>
              </button>
            </div>

            {/* Filtros Complementares e Ordenação à Direita */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={pendFiltroTipo}
                onChange={(e) =>
                  setPendFiltroTipo(e.target.value as PendenciaTipoFiltro)
                }
                aria-label="Filtrar por tipo"
                className="h-8 px-2.5 text-xs font-medium bg-[#F8F9F8] text-[#292D30] border border-gray-200 rounded-lg focus:outline-none focus:border-[#526B60]"
              >
                <option value="todos">Todos os tipos</option>
                <option value="melhoria_processo">Melhoria</option>
                <option value="inovacao">Inovação</option>
              </select>

              <select
                value={pendFiltroEtapa}
                onChange={(e) => setPendFiltroEtapa(e.target.value)}
                aria-label="Filtrar por etapa do Kanban"
                className="h-8 px-2.5 text-xs font-medium bg-[#F8F9F8] text-[#292D30] border border-gray-200 rounded-lg focus:outline-none focus:border-[#526B60]"
              >
                <option value="todas">Todas as etapas</option>
                {etapasPendenciaOpcoes.map((et) => (
                  <option key={et.slug} value={et.slug}>
                    {formatSentenceCase(et.titulo)}
                  </option>
                ))}
              </select>

              <select
                value={pendOrdem}
                onChange={(e) =>
                  setPendOrdem(e.target.value as PendenciaOrdem)
                }
                aria-label="Ordenar pendências"
                className="h-8 px-2.5 text-xs font-medium bg-[#F8F9F8] text-[#292D30] border border-gray-200 rounded-lg focus:outline-none focus:border-[#526B60]"
              >
                <option value="prazo">Prazo (mais urgente primeiro)</option>
                <option value="prioridade">Maior prioridade</option>
                <option value="recentes">Mais recentes</option>
              </select>
            </div>
          </div>
        )}

        {loading ? (
          <div className="py-6 text-center text-sm text-grafite-muted">
            Carregando pendências...
          </div>
        ) : pendencias.length === 0 ? (
          <div className="py-8 px-4 rounded-xl bg-[#F8F9F8] border border-gray-200 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-[#526B60] mx-auto" />
            <p className="text-sm font-semibold text-[#292D30]">
              Nenhuma pendência atribuída a você no momento
            </p>
            <p className="text-xs text-gray-500">
              Quando você for designado como responsável ou participante de uma
              ação no Kanban, ela aparecerá aqui.
            </p>
          </div>
        ) : pendenciasFiltradas.length === 0 ? (
          <div className="py-8 px-4 rounded-xl bg-[#F8F9F8] border border-gray-200 text-center space-y-2.5">
            <p className="text-sm font-medium text-gray-600">
              Nenhuma pendência encontrada para este filtro
            </p>
            <button
              type="button"
              onClick={handleLimparFiltrosPendencias}
              className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-[#292D30] border border-gray-300 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {pendenciasFiltradas.map((acao) => {
              const plano = normalize5W2H(acao.plano_5w2h);
              const etapaInfo = etapasMap[acao.status];
              const etapaTitulo = formatSentenceCase(
                etapaInfo?.titulo ?? acao.status.replace(/_/g, " ")
              );
              const etapaBadgeClass = getBadgeStyleForColor(
                etapaInfo?.cor_topo ?? "#292D30"
              );
              const prazoPill = getPrazoUrgenciaPill(acao.prazo);
              const priorizacao = getAcaoPriorizacao(acao);

              return (
                <div
                  key={acao.id}
                  className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 text-xs font-bold rounded bg-[#292D30] text-white">
                        {formatCodigoAcao(acao.codigo)}
                      </span>
                      <Badge
                        variant={
                          acao.tipo === "inovacao" ? "success" : "neutral"
                        }
                      >
                        {acao.tipo === "inovacao" ? "Inovação" : "Melhoria"}
                      </Badge>
                      <span
                        className={`px-2 py-0.5 text-[11px] font-semibold rounded border ${priorizacao.className}`}
                      >
                        {priorizacao.label}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-[#292D30] leading-snug">
                      {plano.o_que || acao.titulo}
                    </p>
                    {plano.o_que && plano.o_que !== acao.titulo && (
                      <p className="text-xs text-gray-500 truncate">
                        Ação: {acao.titulo}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <span
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md border ${etapaBadgeClass}`}
                    >
                      {etapaTitulo}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border ${prazoPill.className}`}
                    >
                      <Calendar className="w-3 h-3" />
                      {prazoPill.label}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedPendencia(acao)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F4F5F3] hover:bg-gray-200/70 text-[#292D30] border border-gray-200 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#526B60]" />
                      Ver
                    </button>

                    {podeAcessarKanban && (
                      <Link
                        href="/kanban"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#526B60] hover:bg-[#465C52] text-white transition-colors"
                      >
                        Abrir no Kanban
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Seção Inferior: Minhas Contribuições Enviadas / Relatos da Minha Área */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#292D30]">
              {escopoRelatos === "area"
                ? `Relatos e Contribuições da Minha Área${
                    areaUsuarioNome ? ` (${areaUsuarioNome})` : ""
                  }`
                : "Minhas Contribuições Enviadas"}
            </h2>
          </div>

          {perfilUsuario?.area_id && (
            <div className="inline-flex bg-white border border-gray-200 rounded-lg p-0.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setEscopoRelatos("pessoais")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  escopoRelatos === "pessoais"
                    ? "bg-[#526B60] text-white"
                    : "text-gray-700 hover:text-[#292D30]"
                }`}
              >
                Enviadas por Mim ({contribuicoesPessoais.length})
              </button>
              <button
                type="button"
                onClick={() => setEscopoRelatos("area")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  escopoRelatos === "area"
                    ? "bg-[#526B60] text-white"
                    : "text-gray-700 hover:text-[#292D30]"
                }`}
              >
                Relatos da Minha Área ({relatosArea.length})
              </button>
            </div>
          )}
        </div>

        {/* Barra de Filtros Rápidos */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex bg-superficie border border-borda rounded-md p-1 self-start">
          {(
            [
              { id: "todas", label: "Todas" },
              { id: "melhorias", label: "Melhorias" },
              { id: "inovacao", label: "Inovação" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFiltroPrograma(opt.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                filtroPrograma === opt.id
                  ? "bg-primaria text-white"
                  : "text-grafite hover:bg-fundo"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <select
          value={filtroStatus}
          onChange={(e) => setFiltroStatus(e.target.value as StatusFiltro)}
          className="h-9 px-3 text-xs bg-superficie text-grafite border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-primaria/30 self-start sm:self-auto"
        >
          <option value="todos">Todos os Status</option>
          <option value="sem_acao">Sem ação</option>
          <option value="em_andamento">Em andamento</option>
          <option value="solucionado">Solucionado</option>
          <option value="recusado">Recusado</option>
        </select>
      </div>

      {/* Tabela Enriquecida e Clicável */}
      <Card padding="none" className="overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-grafite-muted">
            Carregando contribuições...
          </div>
        ) : contribuicoesFiltradas.length === 0 ? (
          <div className="p-10 text-center text-sm text-grafite-muted">
            {contribuicoes.length === 0
              ? "Nenhuma contribuição identificada vinculada ao seu usuário."
              : "Nenhuma contribuição encontrada para os filtros selecionados."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-borda bg-fundo/60">
                  <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-grafite-muted">
                    Protocolo
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-grafite-muted">
                    Assunto / Resumo
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-grafite-muted">
                    Tipo
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-grafite-muted">
                    Área Destino
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-grafite-muted">
                    Data
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-grafite-muted">
                    Status
                  </th>
                  <th className="py-3 px-4 text-xs font-semibold uppercase tracking-wider text-grafite-muted text-right">
                    Detalhes
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borda text-sm">
                {contribuicoesFiltradas.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedItem(s)}
                    className="hover:bg-fundo/60 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 font-bold text-grafite whitespace-nowrap">
                      #{s.codigo}
                    </td>
                    <td className="py-3.5 px-4 text-grafite max-w-md truncate font-medium">
                      {extractResumo(s)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <Badge variant={s.tipo === "ideia" ? "success" : "neutral"}>
                        {s.tipo === "ideia" ? "Inovação" : "Melhoria"}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-grafite-muted whitespace-nowrap">
                      {s.area_destino_id
                        ? areasMap[s.area_destino_id] ?? "—"
                        : "Geral"}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-grafite-muted whitespace-nowrap">
                      {new Date(s.created_at).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <Badge variant={statusMap[s.status].variant}>
                        {statusMap[s.status].label}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-primaria">
                        <Eye className="w-3.5 h-3.5" />
                        Ver
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      </div>

      {/* Modal de Detalhes da Pendência */}
      <Modal
        open={Boolean(selectedPendencia)}
        onClose={() => setSelectedPendencia(null)}
        maxWidth="2xl"
        title={
          selectedPendencia && (
            <>
              <span className="px-2.5 py-1 text-xs font-bold rounded bg-[#292D30] text-white">
                {formatCodigoAcao(selectedPendencia.codigo)}
              </span>
              <Badge
                variant={
                  selectedPendencia.tipo === "inovacao" ? "success" : "neutral"
                }
              >
                {selectedPendencia.tipo === "inovacao"
                  ? "Inovação"
                  : "Melhoria"}
              </Badge>
            </>
          )
        }
      >
        {selectedPendencia && (
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-bold text-[#292D30]">
                {selectedPendencia.titulo}
              </h3>
              {selectedPendencia.descricao && (
                <p className="text-sm text-gray-600 mt-1">
                  {selectedPendencia.descricao}
                </p>
              )}
            </div>

            {(() => {
              const plano = normalize5W2H(selectedPendencia.plano_5w2h);
              const prazoPill = getPrazoUrgenciaPill(selectedPendencia.prazo);
              return (
                <div className="space-y-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border font-semibold ${prazoPill.className}`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      {prazoPill.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-[#F8F9F8] border border-gray-200">
                      <span className="font-bold text-gray-500 block mb-1">
                        What (O quê)
                      </span>
                      <span className="text-sm text-[#292D30]">
                        {plano.o_que || "—"}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-[#F8F9F8] border border-gray-200">
                      <span className="font-bold text-gray-500 block mb-1">
                        Where (Onde)
                      </span>
                      <span className="text-sm text-[#292D30]">
                        {plano.onde || "—"}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-[#F8F9F8] border border-gray-200">
                      <span className="font-bold text-gray-500 block mb-1">
                        Who (Participantes)
                      </span>
                      <span className="text-sm text-[#292D30]">
                        {plano.quem || "—"}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-[#F8F9F8] border border-gray-200">
                      <span className="font-bold text-gray-500 block mb-1">
                        How much (Custo)
                      </span>
                      <span className="text-sm text-[#292D30]">
                        {plano.quanto || "—"}
                      </span>
                    </div>
                  </div>

                  {plano.como && (
                    <div className="p-3 rounded-lg bg-[#F8F9F8] border border-gray-200">
                      <span className="font-bold text-gray-500 block mb-1">
                        How (Como será executado)
                      </span>
                      <span className="text-sm text-[#292D30]">
                        {plano.como}
                      </span>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </Modal>

      {/* Modal de Detalhes da Contribuição */}
      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        maxWidth="2xl"
        title={
          selectedItem && (
            <>
              <span className="px-2.5 py-1 text-xs font-bold rounded bg-grafite text-white">
                #{selectedItem.codigo}
              </span>
              <Badge
                variant={selectedItem.tipo === "ideia" ? "success" : "neutral"}
              >
                {selectedItem.tipo === "ideia" ? "Inovação" : "Melhoria"}
              </Badge>
              <Badge variant={statusMap[selectedItem.status].variant}>
                {statusMap[selectedItem.status].label}
              </Badge>
            </>
          )
        }
      >
        {selectedItem && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-grafite-muted bg-fundo px-3.5 py-2.5 rounded-md border border-borda">
              <span>
                Área Destino:{" "}
                <strong className="text-grafite">
                  {selectedItem.area_destino_id
                    ? areasMap[selectedItem.area_destino_id] ?? "—"
                    : "Geral"}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(selectedItem.created_at).toLocaleDateString("pt-BR")}
              </span>
            </div>

            {acaoVinculadaModal && (
              <div className="p-3 rounded-md bg-primaria-light/50 border border-primaria/30 flex items-center gap-2 text-xs">
                <FolderKanban className="w-4 h-4 text-primaria shrink-0" />
                <span className="font-bold text-grafite">
                  Ação Vinculada: {formatCodigoAcao(acaoVinculadaModal.codigo)}
                </span>
                <span className="text-grafite">
                  • {acaoVinculadaModal.titulo}
                </span>
              </div>
            )}

            {selectedItem.status === "recusado" &&
              selectedItem.justificativa_recusa && (
                <div className="p-3 rounded-md bg-critico-light border border-critico/30 text-xs text-critico">
                  <span className="font-semibold block">
                    Justificativa de Encerramento / Recusa:
                  </span>
                  <span>{selectedItem.justificativa_recusa}</span>
                </div>
              )}

            <div className="space-y-3">
              {Object.entries(selectedItem.respostas_dinamicas ?? {})
                .filter(([k]) => !k.startsWith("_"))
                .map(([chave, valor]) => (
                  <div key={chave} className="space-y-1">
                    <p className="text-xs font-semibold text-grafite-muted">
                      {chave}
                    </p>
                    <p className="text-sm text-grafite bg-fundo/60 px-3.5 py-2.5 rounded-md border border-borda leading-relaxed break-words">
                      {String(valor)}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

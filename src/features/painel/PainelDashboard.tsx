"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useUser } from "@/contexts/UserContext";
import {
  DEFAULT_ETAPAS_KANBAN,
  listarDadosPainelExecutivo,
} from "@/services/kanban.service";
import type {
  AcaoKanban,
  Area,
  EtapaKanban,
  Submissao,
} from "@/types/database";
import {
  getGutScore,
  matchesGutFiltro,
  isPrazoVencido,
  type GutFiltro,
} from "@/features/kanban/kanban.utils";
import { PainelKpis } from "./PainelKpis";
import { PainelGraficos } from "./PainelGraficos";
import { PainelDistribuicao } from "./PainelDistribuicao";
import { PainelTabelaGut } from "./PainelTabelaGut";

type ProgramaFiltro = "todos" | "melhorias" | "inovacao";
type PeriodoFiltro = "7d" | "15d" | "30d" | "90d" | "todos";

const MESES_PT = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

function matchesPeriodo(dateStr: string, periodo: PeriodoFiltro): boolean {
  if (periodo === "todos") return true;
  const dias =
    periodo === "7d"
      ? 7
      : periodo === "15d"
      ? 15
      : periodo === "30d"
      ? 30
      : 90;
  const data = new Date(dateStr);
  const limite = new Date();
  limite.setDate(limite.getDate() - dias);
  return data >= limite;
}

export function PainelDashboard() {
  const { perfilUsuario, isGestor } = useUser();

  const [submissoes, setSubmissoes] = useState<Submissao[]>([]);
  const [acoes, setAcoes] = useState<AcaoKanban[]>([]);
  const [etapas, setEtapas] = useState<EtapaKanban[]>(DEFAULT_ETAPAS_KANBAN);
  const [areas, setAreas] = useState<Area[]>([]);
  const [usuariosMap, setUsuariosMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  // Filtros Superiores
  const [filtroPrograma, setFiltroPrograma] =
    useState<ProgramaFiltro>("todos");
  const [filtroAreaId, setFiltroAreaId] = useState<string>("todas");
  const [filtroGut, setFiltroGut] = useState<GutFiltro>("todas");
  const [filtroPeriodo, setFiltroPeriodo] = useState<PeriodoFiltro>("todos");

  // Trava automática de área se usuário for gestor
  useEffect(() => {
    if (isGestor && perfilUsuario?.area_id) {
      setFiltroAreaId(perfilUsuario.area_id);
    }
  }, [isGestor, perfilUsuario?.area_id]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const dados = await listarDadosPainelExecutivo();
      setSubmissoes(dados.submissoes);
      setAcoes(dados.acoes);
      setEtapas(dados.etapas);
      setAreas(dados.areas);
      setUsuariosMap(dados.usuariosMap);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const areasMap = useMemo(() => {
    const map: Record<string, string> = {};
    areas.forEach((a) => {
      map[a.id] = a.nome;
    });
    return map;
  }, [areas]);

  const etapasMap = useMemo(() => {
    const map: Record<
      string,
      Pick<
        EtapaKanban,
        "slug" | "titulo" | "cor_topo" | "ordem" | "tipo_final"
      >
    > = {};
    etapas.forEach((e) => {
      map[e.slug] = e;
    });
    return map;
  }, [etapas]);

  const areaEfetiva =
    isGestor && perfilUsuario?.area_id ? perfilUsuario.area_id : filtroAreaId;

  // Submissões filtradas
  const submissoesFiltradas = useMemo(() => {
    return submissoes.filter((s) => {
      if (filtroPrograma === "melhorias" && s.tipo !== "problema") return false;
      if (filtroPrograma === "inovacao" && s.tipo !== "ideia") return false;
      if (areaEfetiva !== "todas" && s.area_destino_id !== areaEfetiva) {
        return false;
      }
      return matchesPeriodo(s.created_at, filtroPeriodo);
    });
  }, [submissoes, filtroPrograma, areaEfetiva, filtroPeriodo]);

  // Ações filtradas
  const acoesFiltradas = useMemo(() => {
    return acoes.filter((a) => {
      if (filtroPrograma === "melhorias" && a.tipo !== "melhoria_processo") {
        return false;
      }
      if (filtroPrograma === "inovacao" && a.tipo !== "inovacao") return false;
      if (areaEfetiva !== "todas" && a.area_responsavel_id !== areaEfetiva) {
        return false;
      }
      if (!matchesGutFiltro(getGutScore(a), filtroGut)) return false;
      return matchesPeriodo(a.created_at, filtroPeriodo);
    });
  }, [acoes, filtroPrograma, areaEfetiva, filtroGut, filtroPeriodo]);

  const isConcluida = useCallback(
    (a: AcaoKanban) =>
      etapasMap[a.status]?.tipo_final === "concluido" ||
      a.status === "concluido",
    [etapasMap]
  );

  const isRecusada = useCallback(
    (a: AcaoKanban) =>
      etapasMap[a.status]?.tipo_final === "recusado" || a.status === "recusado",
    [etapasMap]
  );

  // LINHA 1: 5 KPIs Essenciais
  const totalRelatos = submissoesFiltradas.length;
  const relatosSemAcao = submissoesFiltradas.filter(
    (s) => s.status === "sem_acao"
  ).length;
  const acoesEmExecucao = acoesFiltradas.filter(
    (a) => !isConcluida(a) && !isRecusada(a)
  ).length;
  const acoesConcluidasList = acoesFiltradas.filter(isConcluida);
  const acoesConcluidas = acoesConcluidasList.length;

  const percentualResolucao =
    acoesFiltradas.length > 0
      ? Math.round((acoesConcluidas / acoesFiltradas.length) * 100)
      : 0;

  const prazosVencidos = acoesFiltradas.filter((a) =>
    isPrazoVencido(a.prazo, etapasMap[a.status]?.tipo_final ?? null, a.status)
  ).length;

  const tempoMedioDias = useMemo(() => {
    if (acoesConcluidasList.length === 0) return null;
    const totalDias = acoesConcluidasList.reduce((acc, a) => {
      const inicio = new Date(a.created_at).getTime();
      const fim = new Date(a.updated_at).getTime();
      const dias = Math.max(1, Math.round((fim - inicio) / 86400000));
      return acc + dias;
    }, 0);
    return Math.round(totalDias / acoesConcluidasList.length);
  }, [acoesConcluidasList]);

  // LINHA 2.1: Evolução Mensal (Últimos 12 meses para alternância 6m/12m)
  const evolucaoMensal12 = useMemo(() => {
    const hoje = new Date();
    const meses: {
      key: string;
      label: string;
      fullLabel: string;
      recebidos: number;
      concluidos: number;
    }[] = [];

    for (let i = 11; i >= 0; i--) {
      const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}`;
      meses.push({
        key,
        label: MESES_PT[d.getMonth()],
        fullLabel: `${MESES_PT[d.getMonth()]}/${d.getFullYear()}`,
        recebidos: 0,
        concluidos: 0,
      });
    }

    submissoes.forEach((s) => {
      if (filtroPrograma === "melhorias" && s.tipo !== "problema") return;
      if (filtroPrograma === "inovacao" && s.tipo !== "ideia") return;
      if (areaEfetiva !== "todas" && s.area_destino_id !== areaEfetiva) return;

      const d = new Date(s.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}`;
      const bucket = meses.find((m) => m.key === key);
      if (bucket) bucket.recebidos += 1;
    });

    acoes.forEach((a) => {
      if (!isConcluida(a)) return;
      if (filtroPrograma === "melhorias" && a.tipo !== "melhoria_processo") {
        return;
      }
      if (filtroPrograma === "inovacao" && a.tipo !== "inovacao") return;
      if (areaEfetiva !== "todas" && a.area_responsavel_id !== areaEfetiva) {
        return;
      }

      const d = new Date(a.updated_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}`;
      const bucket = meses.find((m) => m.key === key);
      if (bucket) bucket.concluidos += 1;
    });

    return meses;
  }, [submissoes, acoes, filtroPrograma, areaEfetiva, isConcluida]);

  // LINHA 2.2: Principais Assuntos (Todos ordenados)
  const principaisAssuntosTodos = useMemo(() => {
    const counts = new Map<string, number>();

    submissoesFiltradas.forEach((s) => {
      const r = s.respostas_dinamicas ?? {};
      const assuntoRaw =
        r["Qual é o assunto da sua proposta?"] ??
        r["Em qual assunto sua ideia está relacionada?"] ??
        null;

      if (assuntoRaw && String(assuntoRaw).trim()) {
        const assunto = String(assuntoRaw).trim();
        counts.set(assunto, (counts.get(assunto) ?? 0) + 1);
      }
    });

    return Array.from(counts.entries())
      .map(([nome, count]) => ({
        nome,
        count,
        pct: totalRelatos > 0 ? Math.round((count / totalRelatos) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [submissoesFiltradas, totalRelatos]);

  // LINHA 3.1: Situação dos Relatos
  const situacaoRelatos = useMemo(() => {
    const semAcao = submissoesFiltradas.filter(
      (s) => s.status === "sem_acao"
    ).length;
    const emAndamento = submissoesFiltradas.filter(
      (s) => s.status === "em_andamento"
    ).length;
    const solucionados = submissoesFiltradas.filter(
      (s) => s.status === "solucionado"
    ).length;
    const recusados = submissoesFiltradas.filter(
      (s) => s.status === "recusado"
    ).length;

    return [
      { label: "Sem ação", count: semAcao, color: "#D49A42" },
      { label: "Em andamento", count: emAndamento, color: "#292D30" },
      { label: "Solucionados", count: solucionados, color: "#526B60" },
      { label: "Recusados", count: recusados, color: "#C64B45" },
    ];
  }, [submissoesFiltradas]);

  // LINHA 3.2: Etapas Dinâmicas do Kanban
  const distribuicaoEtapas = useMemo(() => {
    return etapas.map((etapa) => ({
      slug: etapa.slug,
      titulo: etapa.titulo,
      cor: etapa.cor_topo,
      count: acoesFiltradas.filter((a) => a.status === etapa.slug).length,
    }));
  }, [etapas, acoesFiltradas]);

  // LINHA 3.3: Saúde por Área
  const saudePorArea = useMemo(() => {
    const listaAreas =
      areaEfetiva !== "todas"
        ? areas.filter((a) => a.id === areaEfetiva)
        : areas;

    return listaAreas.map((area) => {
      const pendentes = submissoesFiltradas.filter(
        (s) => s.area_destino_id === area.id && s.status === "sem_acao"
      ).length;

      const acoesArea = acoesFiltradas.filter(
        (a) => a.area_responsavel_id === area.id
      );

      const atrasadas = acoesArea.filter((a) =>
        isPrazoVencido(
          a.prazo,
          etapasMap[a.status]?.tipo_final ?? null,
          a.status
        )
      ).length;

      const concluidas = acoesArea.filter(isConcluida).length;

      return {
        id: area.id,
        nome: area.nome,
        pendentes,
        atrasadas,
        concluidas,
        total: pendentes + acoesArea.length,
      };
    });
  }, [
    areas,
    areaEfetiva,
    submissoesFiltradas,
    acoesFiltradas,
    etapasMap,
    isConcluida,
  ]);

  // LINHA 4: Tabela de Ações Prioritárias por GUT
  const acoesPrioritarias = useMemo(() => {
    return acoesFiltradas
      .filter((a) => !isConcluida(a) && !isRecusada(a))
      .sort((a, b) => (getGutScore(b) ?? 0) - (getGutScore(a) ?? 0));
  }, [acoesFiltradas, isConcluida, isRecusada]);

  return (
    <div className="t-reveal w-full max-w-[1800px] mx-auto space-y-6">
      {/* 1. BARRA SUPERIOR DE FILTROS */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <h1 className="text-xl font-bold text-[#292D30]">Painel Executivo</h1>

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {/* Segmented Control de Programa */}
          <div className="inline-flex bg-superficie border border-borda rounded-md p-1">
            {(
              [
                { id: "todos", label: "Todos" },
                { id: "melhorias", label: "Melhorias" },
                { id: "inovacao", label: "Inovação" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFiltroPrograma(opt.id)}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  filtroPrograma === opt.id
                    ? "bg-[#526B60] text-white"
                    : "text-[#292D30] hover:bg-[#F4F5F3]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Filtro de Área */}
          <select
            value={areaEfetiva}
            disabled={isGestor && Boolean(perfilUsuario?.area_id)}
            onChange={(e) => setFiltroAreaId(e.target.value)}
            className="h-9 px-3 text-xs bg-superficie text-[#292D30] border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-[#526B60]/30 disabled:bg-[#F4F5F3]"
          >
            {!isGestor && <option value="todas">Todas as Áreas</option>}
            {areas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nome}
              </option>
            ))}
          </select>

          {/* Filtro de Criticidade GUT */}
          <select
            value={filtroGut}
            onChange={(e) => setFiltroGut(e.target.value as GutFiltro)}
            className="h-9 px-3 text-xs bg-superficie text-[#292D30] border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-[#526B60]/30"
          >
            <option value="todas">Todas as Prioridades</option>
            <option value="critica">Crítica (64–125)</option>
            <option value="media">Média (27–63)</option>
            <option value="baixa">Baixa (1–26)</option>
          </select>

          {/* Filtro de Período */}
          <select
            value={filtroPeriodo}
            onChange={(e) =>
              setFiltroPeriodo(e.target.value as PeriodoFiltro)
            }
            className="h-9 px-3 text-xs bg-superficie text-[#292D30] border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-[#526B60]/30"
          >
            <option value="7d">Últimos 7 dias</option>
            <option value="15d">Últimos 15 dias</option>
            <option value="30d">Últimos 30 dias</option>
            <option value="90d">Últimos 90 dias</option>
            <option value="todos">Todo o Período</option>
          </select>
        </div>
      </div>

      {/* 2. LINHA 1 — 5 KPIs ESSENCIAIS */}
      <PainelKpis
        loading={loading}
        totalRelatos={totalRelatos}
        relatosSemAcao={relatosSemAcao}
        acoesEmExecucao={acoesEmExecucao}
        acoesConcluidas={acoesConcluidas}
        percentualResolucao={percentualResolucao}
        tempoMedioDias={tempoMedioDias}
        prazosVencidos={prazosVencidos}
      />

      {/* 3. LINHA 2 — EVOLUÇÃO MENSAL & PARETO DE ASSUNTOS */}
      <PainelGraficos
        evolucaoMensal12={evolucaoMensal12}
        principaisAssuntosTodos={principaisAssuntosTodos}
        totalRelatos={totalRelatos}
      />

      {/* 4. LINHA 3 — DISTRIBUIÇÃO OPERACIONAL */}
      <PainelDistribuicao
        totalRelatos={totalRelatos}
        totalAcoes={acoesFiltradas.length}
        situacaoRelatos={situacaoRelatos}
        distribuicaoEtapas={distribuicaoEtapas}
        saudePorArea={saudePorArea}
      />

      {/* 5. LINHA 4 — TABELA DE AÇÕES PRIORITÁRIAS POR GUT */}
      <PainelTabelaGut
        loading={loading}
        acoesPrioritarias={acoesPrioritarias}
        areasMap={areasMap}
        usuariosMap={usuariosMap}
        etapasMap={etapasMap}
      />
    </div>
  );
}

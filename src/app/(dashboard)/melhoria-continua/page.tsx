"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Calendar,
  Building2,
  ClipboardCheck,
  Eye,
} from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import {
  listarAcoesMelhoriaContinua,
  registrarVerificacaoEficacia,
} from "@/services/kanban.service";
import type {
  AcaoKanban,
  Area,
  EtapaKanban,
  StatusEficacia,
} from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  formatCodigoAcao,
  getAcaoPriorizacao,
  normalize5W2H,
} from "@/features/kanban/kanban.utils";
import { VerificacaoEficaciaModal } from "@/features/melhoria-continua/VerificacaoEficaciaModal";

type FiltroStatusEficacia = "todas" | StatusEficacia;
type FiltroTipoAcao = "todos" | "melhoria_processo" | "inovacao";

function getStatusEficacia(acao: AcaoKanban): StatusEficacia {
  return (
    acao.status_eficacia ??
    acao.plano_5w2h?.status_eficacia ??
    "aguardando_verificacao"
  );
}

function getEficaciaBadgeConfig(status: StatusEficacia): {
  label: string;
  className: string;
} {
  if (status === "eficaz") {
    return {
      label: "Eficaz",
      className: "bg-[#EAF0ED] text-[#526B60] border-[#526B60]/30",
    };
  }
  if (status === "necessita_ajuste") {
    return {
      label: "Necessita ajuste",
      className: "bg-[#FBECEB] text-[#C64B45] border-[#C64B45]/30",
    };
  }
  return {
    label: "Aguardando verificação",
    className: "bg-[#FDF6EB] text-[#D49A42] border-[#D49A42]/30",
  };
}

function formatTempoImplantacao(updatedAt: string): string {
  const data = new Date(updatedAt);
  const hoje = new Date();
  data.setHours(0, 0, 0, 0);
  hoje.setHours(0, 0, 0, 0);
  const dias = Math.max(0, Math.round((hoje.getTime() - data.getTime()) / 86400000));

  if (dias === 0) return "Concluída hoje";
  if (dias === 1) return "Concluída há 1 dia";
  return `Concluída há ${dias} dias`;
}

export default function MelhoriaContinuaPage() {
  const router = useRouter();
  const { perfilUsuario, loadingUser } = useUser();

  const [acoes, setAcoes] = useState<AcaoKanban[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [etapas, setEtapas] = useState<EtapaKanban[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [filtroStatus, setFiltroStatus] =
    useState<FiltroStatusEficacia>("todas");
  const [filtroTipo, setFiltroTipo] = useState<FiltroTipoAcao>("todos");
  const [filtroAreaId, setFiltroAreaId] = useState<string>("todas");
  const [selectedAcao, setSelectedAcao] = useState<AcaoKanban | null>(null);

  useEffect(() => {
    if (!loadingUser && perfilUsuario?.role === "colaborador") {
      router.replace("/minhas-submissoes");
    }
  }, [loadingUser, perfilUsuario, router]);

  useEffect(() => {
    async function load() {
      if (loadingUser) return;
      if (!perfilUsuario || perfilUsuario.role === "colaborador") {
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await listarAcoesMelhoriaContinua(perfilUsuario);
        setAcoes(res.acoes);
        setAreas(res.areas);
        setEtapas(res.etapas);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar as ações de Melhoria Contínua."
        );
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [loadingUser, perfilUsuario]);

  const areasMap = useMemo(() => {
    const map: Record<string, string> = {};
    areas.forEach((a) => {
      map[a.id] = a.nome;
    });
    return map;
  }, [areas]);

  const kpis = useMemo(() => {
    let aguardando = 0;
    let eficaz = 0;
    let necessitaAjuste = 0;

    acoes.forEach((a) => {
      const st = getStatusEficacia(a);
      if (st === "eficaz") eficaz += 1;
      else if (st === "necessita_ajuste") necessitaAjuste += 1;
      else aguardando += 1;
    });

    const verificadas = eficaz + necessitaAjuste;
    const taxaEficacia =
      verificadas > 0 ? Math.round((eficaz / verificadas) * 100) : null;

    return {
      total: acoes.length,
      aguardando,
      eficaz,
      necessitaAjuste,
      taxaEficacia,
    };
  }, [acoes]);

  const acoesFiltradas = useMemo(() => {
    return acoes.filter((a) => {
      const st = getStatusEficacia(a);
      if (filtroStatus !== "todas" && st !== filtroStatus) return false;
      if (filtroTipo !== "todos" && a.tipo !== filtroTipo) return false;
      if (
        perfilUsuario?.role === "diretoria" &&
        filtroAreaId !== "todas" &&
        a.area_responsavel_id !== filtroAreaId
      ) {
        return false;
      }
      return true;
    });
  }, [acoes, filtroStatus, filtroTipo, filtroAreaId, perfilUsuario?.role]);

  async function handleSaveVerificacao(params: {
    acao: AcaoKanban;
    status_eficacia: StatusEficacia;
    parecer_eficacia: string;
    reabrirNoKanban: boolean;
  }) {
    if (!perfilUsuario) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const etapaExecucao =
        etapas.find((e) => e.slug === "em_execucao")?.slug ??
        etapas.find((e) => !e.tipo_final && e.ordem >= 2)?.slug ??
        "em_execucao";

      const updated = await registrarVerificacaoEficacia({
        acao: params.acao,
        status_eficacia: params.status_eficacia,
        parecer_eficacia: params.parecer_eficacia,
        avaliador: {
          id: perfilUsuario.id,
          nome: perfilUsuario.nome,
        },
        reabrirNoKanban: params.reabrirNoKanban,
        statusReabertura: etapaExecucao,
      });

      if (params.reabrirNoKanban) {
        setAcoes((prev) => prev.filter((item) => item.id !== updated.id));
      } else {
        setAcoes((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
      }

      setSelectedAcao(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Erro ao salvar verificação de eficácia no Supabase."
      );
      setSelectedAcao(null);
    } finally {
      setSaving(false);
    }
  }

  if (loadingUser || perfilUsuario?.role === "colaborador") {
    return null;
  }

  const isDiretoria = perfilUsuario?.role === "diretoria";

  return (
    <div className="t-reveal w-full max-w-[1800px] mx-auto space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#292D30]">
            Melhoria Contínua
          </h1>
          <p className="text-sm text-gray-600 mt-0.5">
            Verificação periódica de eficácia das ações concluídas no Kanban
            {!isDiretoria && perfilUsuario?.area_nome
              ? ` · Área: ${perfilUsuario.area_nome}`
              : ""}
          </p>
        </div>
      </div>

      {/* 4 Cards de KPIs no Topo */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          padding="sm"
          className="border-t-[3px] border-t-[#292D30] space-y-1.5"
        >
          <span className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
            Total Implantado
          </span>
          <p className="text-2xl font-bold text-[#292D30]">
            {loading ? "—" : kpis.total}
          </p>
        </Card>

        <Card
          padding="sm"
          className="border-t-[3px] border-t-[#D49A42] bg-amber-50/40 space-y-1.5"
        >
          <span className="block text-xs font-semibold uppercase tracking-wider text-amber-800">
            Aguardando Verificação
          </span>
          <p className="text-2xl font-bold text-[#D49A42]">
            {loading ? "—" : kpis.aguardando}
          </p>
        </Card>

        <Card
          padding="sm"
          className="border-t-[3px] border-t-[#526B60] bg-emerald-50/40 space-y-1.5"
        >
          <span className="block text-xs font-semibold uppercase tracking-wider text-[#526B60]">
            Eficácia Comprovada
          </span>
          <p className="text-2xl font-bold text-[#526B60]">
            {loading ? "—" : kpis.eficaz}
          </p>
        </Card>

        <Card
          padding="sm"
          className="border-t-[3px] border-t-[#292D30] space-y-1.5"
        >
          <span className="block text-xs font-semibold uppercase tracking-wider text-gray-500">
            Taxa de Eficácia
          </span>
          <p className="text-2xl font-bold text-[#292D30]">
            {loading
              ? "—"
              : kpis.taxaEficacia !== null
              ? `${kpis.taxaEficacia}%`
              : "—"}
          </p>
        </Card>
      </div>

      {/* Lista / Cards de Auditoria de Eficácia */}
      <section className="bg-white border border-gray-300/85 shadow-sm rounded-2xl p-6 space-y-4">
        {/* Filtros Rápidos */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-200">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "todas", label: "Todas", count: kpis.total },
                {
                  id: "aguardando_verificacao",
                  label: "Aguardando verificação",
                  count: kpis.aguardando,
                },
                { id: "eficaz", label: "Eficaz", count: kpis.eficaz },
                {
                  id: "necessita_ajuste",
                  label: "Necessita ajuste",
                  count: kpis.necessitaAjuste,
                },
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFiltroStatus(pill.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  filtroStatus === pill.id
                    ? "bg-[#292D30] text-white"
                    : "bg-[#F4F5F3] text-gray-700 hover:bg-gray-200/70"
                }`}
              >
                <span>{pill.label}</span>
                <span className="opacity-80">({pill.count})</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value as FiltroTipoAcao)}
              aria-label="Filtrar por tipo"
              className="h-8 px-2.5 text-xs font-medium bg-[#F8F9F8] text-[#292D30] border border-gray-200 rounded-lg focus:outline-none focus:border-[#526B60]"
            >
              <option value="todos">Todos os tipos</option>
              <option value="melhoria_processo">Melhoria</option>
              <option value="inovacao">Inovação</option>
            </select>

            {isDiretoria && (
              <select
                value={filtroAreaId}
                onChange={(e) => setFiltroAreaId(e.target.value)}
                aria-label="Filtrar por área"
                className="h-8 px-2.5 text-xs font-medium bg-[#F8F9F8] text-[#292D30] border border-gray-200 rounded-lg focus:outline-none focus:border-[#526B60]"
              >
                <option value="todas">Todas as áreas</option>
                {areas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nome}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Conteúdo */}
        {loading ? (
          <div className="py-10 text-center text-sm text-gray-500">
            Carregando ações implantadas...
          </div>
        ) : acoes.length === 0 ? (
          <div className="py-10 px-4 rounded-xl bg-[#F8F9F8] border border-gray-200 text-center space-y-2">
            <RefreshCw className="w-8 h-8 text-[#526B60] mx-auto" />
            <p className="text-sm font-semibold text-[#292D30]">
              Nenhuma ação concluída no Kanban ainda
            </p>
            <p className="text-xs text-gray-500">
              Assim que uma ação for concluída no Kanban, ela aparecerá aqui
              para auditoria periódica de eficácia.
            </p>
          </div>
        ) : acoesFiltradas.length === 0 ? (
          <div className="py-10 px-4 rounded-xl bg-[#F8F9F8] border border-gray-200 text-center space-y-2.5">
            <p className="text-sm font-medium text-gray-600">
              Nenhuma ação encontrada para os filtros selecionados
            </p>
            <button
              type="button"
              onClick={() => {
                setFiltroStatus("todas");
                setFiltroTipo("todos");
                setFiltroAreaId("todas");
              }}
              className="inline-flex items-center px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-[#292D30] border border-gray-300 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {acoesFiltradas.map((acao) => {
              const plano = normalize5W2H(acao.plano_5w2h);
              const priorizacao = getAcaoPriorizacao(acao);
              const statusEficacia = getStatusEficacia(acao);
              const eficBadge = getEficaciaBadgeConfig(statusEficacia);
              const areaNome = acao.area_responsavel_id
                ? areasMap[acao.area_responsavel_id] ?? "Sem área"
                : "Geral";

              return (
                <div
                  key={acao.id}
                  className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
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
                      <span className="inline-flex items-center gap-1 text-xs text-gray-600">
                        <Building2 className="w-3.5 h-3.5 text-[#526B60]" />
                        {areaNome}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-[#292D30] leading-snug">
                      {plano.o_que || acao.titulo}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(acao.updated_at).toLocaleDateString("pt-BR")}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 font-medium text-gray-600">
                        <Clock className="w-3.5 h-3.5 text-[#526B60]" />
                        {formatTempoImplantacao(acao.updated_at)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border ${eficBadge.className}`}
                    >
                      {statusEficacia === "eficaz" && (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      {statusEficacia === "necessita_ajuste" && (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      {statusEficacia === "aguardando_verificacao" && (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {eficBadge.label}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedAcao(acao)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        statusEficacia === "aguardando_verificacao"
                          ? "bg-[#526B60] hover:bg-[#465C52] text-white"
                          : "bg-[#F4F5F3] hover:bg-gray-200/70 text-[#292D30] border border-gray-200"
                      }`}
                    >
                      {statusEficacia === "aguardando_verificacao" ? (
                        <>
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          Verificar Eficácia
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5 text-[#526B60]" />
                          Ver Parecer
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <VerificacaoEficaciaModal
        open={Boolean(selectedAcao)}
        acao={selectedAcao}
        areaNome={
          selectedAcao?.area_responsavel_id
            ? areasMap[selectedAcao.area_responsavel_id] ?? "Sem área"
            : "Geral"
        }
        saving={saving}
        onClose={() => setSelectedAcao(null)}
        onSave={handleSaveVerificacao}
      />
    </div>
  );
}

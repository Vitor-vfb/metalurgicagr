"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { Plus, Calendar, FolderKanban, Eye } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import {
  listarSubmissoesPorAutor,
  type AcaoResumo,
} from "@/services/submissoes.service";
import type { StatusSubmissao, Submissao } from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatCodigoAcao } from "@/features/kanban/kanban.utils";

type ProgramaFiltro = "todas" | "melhorias" | "inovacao";
type StatusFiltro = "todos" | StatusSubmissao;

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

export default function MinhasContribuicoesPage() {
  const { perfilUsuario } = useUser();
  const [contribuicoes, setContribuicoes] = useState<Submissao[]>([]);
  const [areasMap, setAreasMap] = useState<Record<string, string>>({});
  const [acoesMap, setAcoesMap] = useState<Record<string, AcaoResumo>>({});
  const [loading, setLoading] = useState(true);

  const [filtroPrograma, setFiltroPrograma] =
    useState<ProgramaFiltro>("todas");
  const [filtroStatus, setFiltroStatus] = useState<StatusFiltro>("todos");
  const [selectedItem, setSelectedItem] = useState<Submissao | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        if (!perfilUsuario?.id) {
          setContribuicoes([]);
          return;
        }

        const resultado = await listarSubmissoesPorAutor(perfilUsuario.id);
        setAreasMap(resultado.areasMap);
        setAcoesMap(resultado.acoesMap);
        setContribuicoes(resultado.submissoes);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [perfilUsuario]);

  const kpis = useMemo(() => {
    return {
      total: contribuicoes.length,
      semAcao: contribuicoes.filter((s) => s.status === "sem_acao").length,
      emAndamento: contribuicoes.filter((s) => s.status === "em_andamento")
        .length,
      concluidas: contribuicoes.filter((s) => s.status === "solucionado")
        .length,
    };
  }, [contribuicoes]);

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
        <div>
          <h1 className="text-xl font-semibold text-grafite">
            Minhas Contribuições
          </h1>
          <p className="text-xs text-grafite-muted mt-0.5">
            Acompanhamento de contribuições enviadas com a sua conta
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

      {/* 4 Cards de KPI no Topo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
        </Card>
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

"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { FolderKanban, Search, Calendar } from "lucide-react";
import type { AcaoKanban, EtapaKanban } from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import {
  formatCodigoAcao,
  getGutScore,
  getAcaoPriorizacao,
  isPrazoVencido,
  normalize5W2H,
} from "@/features/kanban/kanban.utils";
import { formatSentenceCase } from "./painel.utils";

type TabelaFiltroRapido = "todas" | "criticas" | "medias" | "vencidas";

interface PainelTabelaGutProps {
  loading: boolean;
  acoesPrioritarias: AcaoKanban[];
  areasMap: Record<string, string>;
  usuariosMap: Record<string, string>;
  etapasMap: Record<
    string,
    Pick<EtapaKanban, "slug" | "titulo" | "cor_topo" | "ordem" | "tipo_final">
  >;
}

function getPrazoPill(
  prazo: string | null,
  tipoFinal: EtapaKanban["tipo_final"] | null,
  statusSlug: string
): { label: string; className: string } | null {
  if (!prazo) return null;

  const dataPrazo = new Date(`${prazo}T00:00:00`);
  const dataFormatada = dataPrazo.toLocaleDateString("pt-BR");

  if (
    tipoFinal === "concluido" ||
    tipoFinal === "recusado" ||
    statusSlug === "concluido" ||
    statusSlug === "recusado"
  ) {
    return {
      label: dataFormatada,
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const diffDias = Math.round(
    (hoje.getTime() - dataPrazo.getTime()) / 86400000
  );

  if (diffDias <= 0) {
    return {
      label: dataFormatada,
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }

  if (diffDias <= 10) {
    return {
      label: `${dataFormatada} · ${diffDias}d atraso`,
      className: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }

  return {
    label: `${dataFormatada} · ${diffDias}d atraso`,
    className: "bg-red-50 text-red-700 border-red-200",
  };
}

export function PainelTabelaGut({
  loading,
  acoesPrioritarias,
  areasMap,
  usuariosMap,
  etapasMap,
}: PainelTabelaGutProps) {
  const [filtroRapido, setFiltroRapido] =
    useState<TabelaFiltroRapido>("todas");
  const [busca, setBusca] = useState("");
  const [selectedAcao, setSelectedAcao] = useState<AcaoKanban | null>(null);

  const acoesFiltradasTabela = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return acoesPrioritarias.filter((acao) => {
      const score = getGutScore(acao);
      const etapaInfo = etapasMap[acao.status];
      const vencido = isPrazoVencido(
        acao.prazo,
        etapaInfo?.tipo_final ?? null,
        acao.status
      );

      if (filtroRapido === "criticas" && (!score || score < 64)) return false;
      if (filtroRapido === "medias" && (!score || score < 27 || score > 63)) {
        return false;
      }
      if (filtroRapido === "vencidas" && !vencido) return false;

      if (q) {
        const codigo = formatCodigoAcao(acao.codigo).toLowerCase();
        const titulo = acao.titulo.toLowerCase();
        if (!codigo.includes(q) && !titulo.includes(q)) return false;
      }

      return true;
    });
  }, [acoesPrioritarias, filtroRapido, busca, etapasMap]);

  const selectedPlano = selectedAcao
    ? normalize5W2H(selectedAcao.plano_5w2h)
    : null;

  return (
    <>
      <Card
        padding="none"
        className="overflow-hidden bg-white border border-gray-300/85 shadow-sm rounded-xl"
      >
        <div className="p-4 border-b border-borda flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#292D30]">
              Ações Prioritárias (GUT)
            </h2>
            <p className="text-xs text-gray-500">
              Ações abertas ordenadas por gravidade, urgência e tendência
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Busca rápida */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar código ou título..."
                className="h-9 pl-8 pr-3 text-xs bg-white text-[#292D30] border border-gray-300 rounded-md focus:outline-none focus:border-[#526B60] w-52"
              />
            </div>

            {/* Filtros rápidos de severidade GUT */}
            <div className="inline-flex bg-[#F4F5F3] border border-gray-200 rounded-md p-0.5">
              {(
                [
                  { id: "todas", label: "Todas" },
                  { id: "criticas", label: "Críticas (64+)" },
                  { id: "medias", label: "Médias (27–63)" },
                  { id: "vencidas", label: "Vencidas" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFiltroRapido(opt.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                    filtroRapido === opt.id
                      ? "bg-[#526B60] text-white"
                      : "text-[#292D30] hover:bg-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <Link
              href="/kanban"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#292D30] hover:bg-[#F4F5F3] border border-gray-300 transition-colors"
            >
              <FolderKanban className="w-3.5 h-3.5 text-[#526B60]" />
              Abrir Kanban
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Carregando...
          </div>
        ) : acoesFiltradasTabela.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Nenhuma ação encontrada para os filtros selecionados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-borda bg-[#F4F5F3]/70">
                  <th className="py-3 px-4 text-xs font-bold tracking-wide text-gray-500">
                    Código
                  </th>
                  <th className="py-3 px-4 text-xs font-bold tracking-wide text-gray-500">
                    Título da ação
                  </th>
                  <th className="py-3 px-4 text-xs font-bold tracking-wide text-gray-500">
                    Área
                  </th>
                  <th className="py-3 px-4 text-xs font-bold tracking-wide text-gray-500">
                    Priorização
                  </th>
                  <th className="py-3 px-4 text-xs font-bold tracking-wide text-gray-500">
                    Etapa
                  </th>
                  <th className="py-3 px-4 text-xs font-bold tracking-wide text-gray-500">
                    Responsável
                  </th>
                  <th className="py-3 px-4 text-xs font-bold tracking-wide text-gray-500">
                    Prazo
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm">
                {acoesFiltradasTabela.map((acao) => {
                  const badge = getAcaoPriorizacao(acao);
                  const etapaInfo = etapasMap[acao.status];
                  const prazoPill = getPrazoPill(
                    acao.prazo,
                    etapaInfo?.tipo_final ?? null,
                    acao.status
                  );

                  return (
                    <tr
                      key={acao.id}
                      onClick={() => setSelectedAcao(acao)}
                      className="hover:bg-[#F4F5F3]/70 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 font-bold text-[#292D30] whitespace-nowrap">
                        {formatCodigoAcao(acao.codigo)}
                      </td>
                      <td className="py-3 px-4 font-medium text-[#292D30]">
                        {acao.titulo}
                      </td>
                      <td className="py-3 px-4 text-xs text-gray-600 whitespace-nowrap">
                        {acao.area_responsavel_id
                          ? areasMap[acao.area_responsavel_id] ?? "—"
                          : "—"}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2.5 py-0.5 text-xs font-semibold rounded border ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge variant="neutral">
                          {formatSentenceCase(etapaInfo?.titulo ?? acao.status)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#292D30] whitespace-nowrap">
                        {acao.responsavel_id
                          ? usuariosMap[acao.responsavel_id] ?? "—"
                          : "—"}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {prazoPill ? (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${prazoPill.className}`}
                          >
                            <Calendar className="w-3 h-3 shrink-0" />
                            <span>{prazoPill.label}</span>
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal de Detalhes Rápidos da Ação */}
      <Modal
        open={Boolean(selectedAcao)}
        onClose={() => setSelectedAcao(null)}
        maxWidth="2xl"
        title={
          selectedAcao && (
            <>
              <span className="px-2.5 py-1 text-xs font-bold rounded bg-[#292D30] text-white">
                {formatCodigoAcao(selectedAcao.codigo)}
              </span>
              <span className="text-base font-bold text-[#292D30]">
                {selectedAcao.titulo}
              </span>
            </>
          )
        }
        footer={
          <div className="border-t border-gray-200 bg-gray-50 px-6 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setSelectedAcao(null)}
              className="px-4 py-2 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-[#292D30] hover:bg-gray-100 cursor-pointer"
            >
              Fechar
            </button>
            <Link
              href="/kanban"
              className="inline-flex items-center gap-1.5 bg-[#526B60] hover:bg-[#43584F] text-white text-xs font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              <FolderKanban className="w-3.5 h-3.5" />
              Gerenciar no Kanban
            </Link>
          </div>
        }
      >
        {selectedAcao && selectedPlano && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#F4F5F3] border border-gray-200">
                <span className="block font-bold uppercase text-gray-500">
                  Área Responsável
                </span>
                <span className="text-sm font-semibold text-[#292D30] mt-0.5 block">
                  {selectedAcao.area_responsavel_id
                    ? areasMap[selectedAcao.area_responsavel_id] ?? "—"
                    : "—"}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#F4F5F3] border border-gray-200">
                <span className="block font-bold uppercase text-gray-500">
                  Responsável
                </span>
                <span className="text-sm font-semibold text-[#292D30] mt-0.5 block">
                  {selectedAcao.responsavel_id
                    ? usuariosMap[selectedAcao.responsavel_id] ?? "—"
                    : "—"}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#F4F5F3] border border-gray-200">
                <span className="block font-bold uppercase text-gray-500">
                  Etapa Atual
                </span>
                <span className="text-sm font-semibold text-[#292D30] mt-0.5 block">
                  {etapasMap[selectedAcao.status]?.titulo ?? selectedAcao.status}
                </span>
              </div>
            </div>

            {selectedAcao.descricao && (
              <div className="p-3.5 rounded-lg bg-[#F4F5F3]/70 border border-gray-200">
                <span className="block text-xs font-bold uppercase text-gray-500 mb-1">
                  Descrição Técnica
                </span>
                <p className="text-sm text-[#292D30] leading-relaxed">
                  {selectedAcao.descricao}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {selectedPlano.o_que && (
                <div className="p-3 rounded-lg bg-white border border-gray-200">
                  <span className="block font-bold uppercase text-gray-500">
                    O quê (What)
                  </span>
                  <p className="text-sm text-[#292D30] mt-0.5">
                    {selectedPlano.o_que}
                  </p>
                </div>
              )}
              {selectedPlano.por_que && (
                <div className="p-3 rounded-lg bg-white border border-gray-200">
                  <span className="block font-bold uppercase text-gray-500">
                    Por quê (Why)
                  </span>
                  <p className="text-sm text-[#292D30] mt-0.5">
                    {selectedPlano.por_que}
                  </p>
                </div>
              )}
              {selectedPlano.onde && (
                <div className="p-3 rounded-lg bg-white border border-gray-200">
                  <span className="block font-bold uppercase text-gray-500">
                    Onde (Where)
                  </span>
                  <p className="text-sm text-[#292D30] mt-0.5">
                    {selectedPlano.onde}
                  </p>
                </div>
              )}
              {selectedPlano.quem && (
                <div className="p-3 rounded-lg bg-white border border-gray-200">
                  <span className="block font-bold uppercase text-gray-500">
                    Quem (Who)
                  </span>
                  <p className="text-sm text-[#292D30] mt-0.5">
                    {selectedPlano.quem}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

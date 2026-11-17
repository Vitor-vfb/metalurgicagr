"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Copy,
  FilePlus2,
} from "lucide-react";
import type { EtapaProcessoItem, ProcessoFluxo } from "@/types/database";
import {
  ETAPAS_PADRAO_OS,
  renumerarEtapas,
} from "@/services/processos.service";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface NovoFluxoModalProps {
  open: boolean;
  baseFluxo?: ProcessoFluxo | null;
  areasOpcoes: string[];
  saving: boolean;
  onClose: () => void;
  onSave: (novoFluxo: {
    titulo: string;
    descricao: string;
    categoria_ou_area: string;
    etapas: EtapaProcessoItem[];
  }) => Promise<void>;
}

function cloneEtapasComNovosIds(
  etapas: EtapaProcessoItem[]
): EtapaProcessoItem[] {
  const stamp = Date.now();
  return renumerarEtapas(
    etapas.map((et, idx) => ({
      ...et,
      id: `etapa-${stamp}-${idx + 1}`,
      checklist: et.checklist.map((c, cIdx) => ({
        id: `chk-${stamp}-${idx + 1}-${cIdx + 1}`,
        texto: c.texto,
      })),
    }))
  );
}

function createEtapaEmBranco(numero: number): EtapaProcessoItem {
  const stamp = Date.now();
  return {
    id: `etapa-${stamp}-${numero}`,
    numero,
    titulo: "",
    area_responsavel: "Produção",
    marco_entrada: "",
    checklist: [{ id: `chk-${stamp}-${numero}-1`, texto: "" }],
    marco_saida: "",
    status_validacao: "a_validar",
  };
}

export function NovoFluxoModal({
  open,
  baseFluxo,
  areasOpcoes,
  saving,
  onClose,
  onSave,
}: NovoFluxoModalProps) {
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState("Geral / Ponta a Ponta");
  const [pontoPartida, setPontoPartida] = useState<"zero" | "padrao">("zero");
  const [etapas, setEtapas] = useState<EtapaProcessoItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);

    if (baseFluxo) {
      setTitulo(`${baseFluxo.titulo} (Cópia)`);
      setDescricao(baseFluxo.descricao);
      setCategoria(baseFluxo.categoria_ou_area || "Geral / Ponta a Ponta");
      setPontoPartida("padrao");
      setEtapas(cloneEtapasComNovosIds(baseFluxo.etapas));
    } else {
      setTitulo("");
      setDescricao("");
      setCategoria("Geral / Ponta a Ponta");
      setPontoPartida("zero");
      setEtapas([createEtapaEmBranco(1)]);
    }
  }, [open, baseFluxo]);

  function handleTrocarPontoPartida(modo: "zero" | "padrao") {
    setPontoPartida(modo);
    if (modo === "padrao") {
      setEtapas(cloneEtapasComNovosIds(ETAPAS_PADRAO_OS));
    } else {
      setEtapas([createEtapaEmBranco(1)]);
    }
  }

  function handleAddEtapa() {
    setEtapas((prev) =>
      renumerarEtapas([...prev, createEtapaEmBranco(prev.length + 1)])
    );
  }

  function handleRemoveEtapa(id: string) {
    if (etapas.length <= 1) return;
    setEtapas((prev) => renumerarEtapas(prev.filter((e) => e.id !== id)));
  }

  function handleMoveEtapa(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= etapas.length) return;
    const copy = [...etapas];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setEtapas(renumerarEtapas(copy));
  }

  function handleUpdateEtapa(
    id: string,
    patch: Partial<EtapaProcessoItem>
  ) {
    setEtapas((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...patch } : e))
    );
  }

  function handleAddChecklist(etapaId: string) {
    setEtapas((prev) =>
      prev.map((e) =>
        e.id === etapaId
          ? {
              ...e,
              checklist: [
                ...e.checklist,
                { id: `chk-${Date.now()}-${e.checklist.length + 1}`, texto: "" },
              ],
            }
          : e
      )
    );
  }

  function handleUpdateChecklist(
    etapaId: string,
    itemId: string,
    texto: string
  ) {
    setEtapas((prev) =>
      prev.map((e) =>
        e.id === etapaId
          ? {
              ...e,
              checklist: e.checklist.map((c) =>
                c.id === itemId ? { ...c, texto } : c
              ),
            }
          : e
      )
    );
  }

  function handleRemoveChecklist(etapaId: string, itemId: string) {
    setEtapas((prev) =>
      prev.map((e) =>
        e.id === etapaId
          ? {
              ...e,
              checklist: e.checklist.filter((c) => c.id !== itemId),
            }
          : e
      )
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    if (!titulo.trim()) {
      setErrorMsg("Informe o título do fluxo de processo.");
      return;
    }

    const etapasLimpas = renumerarEtapas(
      etapas.map((et, idx) => ({
        ...et,
        titulo: et.titulo.trim() || `Etapa ${idx + 1}`,
        marco_entrada: et.marco_entrada.trim() || "Etapa anterior concluída",
        marco_saida: et.marco_saida.trim() || "Critério de saída atendido",
        checklist: et.checklist
          .map((c) => ({ ...c, texto: c.texto.trim() }))
          .filter((c) => c.texto !== ""),
      }))
    );

    try {
      await onSave({
        titulo: titulo.trim(),
        descricao:
          descricao.trim() ||
          "Fluxo operacional mapeado pela equipe de gestão.",
        categoria_ou_area: categoria,
        etapas: etapasLimpas,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar o fluxo no banco de dados."
      );
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidth="3xl"
      title={
        <h2 className="text-base font-bold text-[#292D30]">
          {baseFluxo
            ? "Duplicar Fluxo de Processo"
            : "Novo Fluxo de Processo"}
        </h2>
      }
      footer={
        <div className="px-6 py-4 border-t border-gray-200 bg-[#F4F5F3]/60 flex items-center justify-end gap-2.5 shrink-0">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="novo-fluxo-form"
            variant="primary"
            size="sm"
            disabled={saving}
          >
            {saving ? "Salvando..." : "Salvar Fluxo"}
          </Button>
        </div>
      }
    >
      <form
        id="novo-fluxo-form"
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {/* 1. Dados Gerais do Fluxo */}
        <div className="p-4 rounded-xl bg-[#F8F9F8] border border-gray-200 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                Título do Fluxo *
              </label>
              <input
                type="text"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Venda e Fabricação de Portão Sob Medida"
                className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
                Categoria / Área Principal
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              >
                <option value="Geral / Ponta a Ponta">
                  Geral / Ponta a Ponta
                </option>
                {areasOpcoes.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-600 mb-1.5">
              Descrição do Escopo
            </label>
            <input
              type="text"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Resumo objetivo do fluxo (do início à entrega)..."
              className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
            />
          </div>

          {!baseFluxo && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600">
                Ponto de Partida
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleTrocarPontoPartida("zero")}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    pontoPartida === "zero"
                      ? "bg-[#526B60] text-white border-[#526B60]"
                      : "bg-white text-[#292D30] border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <FilePlus2 className="w-4 h-4 shrink-0" />
                  Começar do zero
                </button>
                <button
                  type="button"
                  onClick={() => handleTrocarPontoPartida("padrao")}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                    pontoPartida === "padrao"
                      ? "bg-[#526B60] text-white border-[#526B60]"
                      : "bg-white text-[#292D30] border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <Copy className="w-4 h-4 shrink-0" />
                  Duplicar a partir do Fluxo Padrão
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 2. Construtor de Etapas */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#292D30]">
              Etapas do Processo ({etapas.length})
            </h3>
            <button
              type="button"
              onClick={handleAddEtapa}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#526B60]/10 text-[#526B60] hover:bg-[#526B60]/20 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Adicionar etapa
            </button>
          </div>

          <div className="space-y-3">
            {etapas.map((etapa, idx) => (
              <div
                key={etapa.id}
                className="p-4 rounded-xl bg-white border border-gray-300/85 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#292D30] text-white text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-[#292D30]">
                      Etapa {idx + 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveEtapa(idx, -1)}
                      title="Mover para cima"
                      className="p-1.5 rounded text-gray-400 hover:text-[#292D30] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === etapas.length - 1}
                      onClick={() => handleMoveEtapa(idx, 1)}
                      title="Mover para baixo"
                      className="p-1.5 rounded text-gray-400 hover:text-[#292D30] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    {etapas.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveEtapa(etapa.id)}
                        title="Remover etapa"
                        className="p-1.5 rounded text-gray-400 hover:text-[#C64B45] hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 mb-1">
                      Nome da Etapa *
                    </label>
                    <input
                      type="text"
                      required
                      value={etapa.titulo}
                      onChange={(e) =>
                        handleUpdateEtapa(etapa.id, { titulo: e.target.value })
                      }
                      placeholder="Ex: Corte e Dobra"
                      className="w-full h-9 px-2.5 text-xs bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 mb-1">
                      Área Responsável
                    </label>
                    <select
                      value={etapa.area_responsavel}
                      onChange={(e) =>
                        handleUpdateEtapa(etapa.id, {
                          area_responsavel: e.target.value,
                        })
                      }
                      className="w-full h-9 px-2.5 text-xs bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                    >
                      <option value="Não se aplica">Não se aplica</option>
                      {areasOpcoes
                        .filter((a) => a !== "Não se aplica")
                        .map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 mb-1">
                      Status de Validação
                    </label>
                    <select
                      value={etapa.status_validacao}
                      onChange={(e) =>
                        handleUpdateEtapa(etapa.id, {
                          status_validacao: e.target.value as
                            | "validado"
                            | "a_validar",
                        })
                      }
                      className="w-full h-9 px-2.5 text-xs bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                    >
                      <option value="validado">Validado</option>
                      <option value="a_validar">
                        Versão inicial · a validar
                      </option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 mb-1">
                      Marco de Entrada
                    </label>
                    <input
                      type="text"
                      value={etapa.marco_entrada}
                      onChange={(e) =>
                        handleUpdateEtapa(etapa.id, {
                          marco_entrada: e.target.value,
                        })
                      }
                      placeholder="Quando esta etapa inicia?"
                      className="w-full h-9 px-2.5 text-xs bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-600 mb-1">
                      Marco de Saída
                    </label>
                    <input
                      type="text"
                      value={etapa.marco_saida}
                      onChange={(e) =>
                        handleUpdateEtapa(etapa.id, {
                          marco_saida: e.target.value,
                        })
                      }
                      placeholder="Qual entrega finaliza esta etapa?"
                      className="w-full h-9 px-2.5 text-xs bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold text-gray-600">
                      O que conferir (Checklist)
                    </label>
                    <button
                      type="button"
                      onClick={() => handleAddChecklist(etapa.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#526B60] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Adicionar item
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {etapa.checklist.map((item, cIdx) => (
                      <div key={item.id} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={item.texto}
                          onChange={(e) =>
                            handleUpdateChecklist(
                              etapa.id,
                              item.id,
                              e.target.value
                            )
                          }
                          placeholder={`Item ${cIdx + 1}`}
                          className="flex-1 h-8 px-2.5 text-xs bg-[#F8F9F8] text-[#292D30] border border-gray-200 rounded-md focus:outline-none focus:border-[#526B60]"
                        />
                        {etapa.checklist.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              handleRemoveChecklist(etapa.id, item.id)
                            }
                            className="p-1 text-gray-400 hover:text-[#C64B45] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {errorMsg}
          </div>
        )}
      </form>
    </Modal>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type {
  AcaoKanban,
  EtapaKanban,
  TipoFinalEtapaKanban,
} from "@/types/database";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { CORES_ETAPA } from "./kanban.utils";

interface EtapaKanbanModalProps {
  open: boolean;
  etapas: EtapaKanban[];
  acoes: AcaoKanban[];
  etapasFromDb: boolean;
  defaultOrdem: number;
  saving: boolean;
  onClose: () => void;
  onSaveEtapa: (
    editingEtapa: EtapaKanban | null,
    input: {
      titulo: string;
      cor_topo: string;
      ordem: number;
      tipo_final: TipoFinalEtapaKanban;
    }
  ) => Promise<void>;
  onDeleteEtapa: (etapa: EtapaKanban) => Promise<void>;
}

export function EtapaKanbanModal({
  open,
  etapas,
  acoes,
  etapasFromDb,
  defaultOrdem,
  saving,
  onClose,
  onSaveEtapa,
  onDeleteEtapa,
}: EtapaKanbanModalProps) {
  const [editingEtapa, setEditingEtapa] = useState<EtapaKanban | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [titulo, setTitulo] = useState("");
  const [corTopo, setCorTopo] = useState("#292D30");
  const [ordem, setOrdem] = useState<number>(defaultOrdem);
  const [comportamento, setComportamento] = useState<
    "comum" | "concluido" | "recusado"
  >("comum");

  useEffect(() => {
    if (open) {
      setEditingEtapa(null);
      setShowForm(false);
    }
  }, [open]);

  function openNewForm() {
    setEditingEtapa(null);
    setTitulo("");
    setCorTopo("#292D30");
    setOrdem(defaultOrdem);
    setComportamento("comum");
    setShowForm(true);
  }

  function openEditForm(etapa: EtapaKanban) {
    setEditingEtapa(etapa);
    setTitulo(etapa.titulo);
    setCorTopo(etapa.cor_topo);
    setOrdem(etapa.ordem);
    setComportamento(
      etapa.tipo_final === "concluido"
        ? "concluido"
        : etapa.tipo_final === "recusado"
        ? "recusado"
        : "comum"
    );
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!titulo.trim()) return;

    const tipoFinal: TipoFinalEtapaKanban =
      comportamento === "concluido"
        ? "concluido"
        : comportamento === "recusado"
        ? "recusado"
        : null;

    await onSaveEtapa(editingEtapa, {
      titulo: titulo.trim(),
      cor_topo: corTopo,
      ordem: Number(ordem) || 1,
      tipo_final: tipoFinal,
    });

    setShowForm(false);
    setEditingEtapa(null);
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidth="2xl"
      title={
        <h3 className="text-base font-semibold text-grafite">
          Editar Etapas do Kanban
        </h3>
      }
    >
      {/* Lista das Etapas Atuais */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Colunas Atuais ({etapas.length})
          </span>
          {!showForm && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={openNewForm}
            >
              <Plus className="w-3.5 h-3.5" />
              Adicionar Etapa
            </Button>
          )}
        </div>

        <div className="divide-y divide-gray-200 border border-gray-200 rounded-lg overflow-hidden bg-white">
          {etapas.map((etapa) => {
            const qtdCards = acoes.filter(
              (a) => a.status === etapa.slug
            ).length;

            return (
              <div
                key={etapa.id}
                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-gray-50/80 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                    style={{ backgroundColor: etapa.cor_topo }}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-[#292D30] truncate">
                        {etapa.titulo}
                      </span>
                      <span className="text-[11px] font-medium text-gray-500">
                        (Ordem {etapa.ordem})
                      </span>
                      {etapa.tipo_final === "concluido" && (
                        <Badge variant="success">Concluído</Badge>
                      )}
                      {etapa.tipo_final === "recusado" && (
                        <Badge variant="critical">Recusado</Badge>
                      )}
                    </div>
                    <span className="text-xs text-gray-500">
                      {qtdCards} {qtdCards === 1 ? "card" : "cards"} nesta
                      etapa
                    </span>
                  </div>
                </div>

                {etapasFromDb && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(etapa)}
                      title="Editar etapa"
                      className="p-1.5 rounded-md text-gray-500 hover:text-[#292D30] hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={qtdCards > 0}
                      onClick={() => onDeleteEtapa(etapa)}
                      title={
                        qtdCards > 0
                          ? "Mova os cards antes de excluir esta etapa"
                          : "Excluir etapa vazia"
                      }
                      className="p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Formulário de Criação ou Edição de Etapa */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-xl bg-[#F4F5F3] border border-gray-200 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-gray-200 pb-2.5">
            <span className="text-sm font-bold text-[#292D30]">
              {editingEtapa
                ? `Editando: ${editingEtapa.titulo}`
                : "Nova Etapa do Kanban"}
            </span>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingEtapa(null);
              }}
              className="p-1 rounded text-gray-500 hover:text-[#292D30] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3 space-y-1.5">
              <label className="block text-xs font-semibold text-[#292D30]">
                Nome da Etapa *
              </label>
              <input
                type="text"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Em Orçamento"
                className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#292D30]">
                Ordem
              </label>
              <input
                type="number"
                min={1}
                required
                value={ordem}
                onChange={(e) => setOrdem(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#292D30]">
              Cor do Topo
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CORES_ETAPA.map((cor) => (
                <button
                  key={cor.value}
                  type="button"
                  onClick={() => setCorTopo(cor.value)}
                  className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    corTopo === cor.value
                      ? "border-[#526B60] bg-[#EAF0ED] text-[#292D30]"
                      : "border-gray-200 bg-white text-[#292D30] hover:bg-gray-50"
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: cor.value }}
                  />
                  <span className="truncate">{cor.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#292D30]">
              Comportamento
            </label>
            <select
              value={comportamento}
              onChange={(e) =>
                setComportamento(
                  e.target.value as "comum" | "concluido" | "recusado"
                )
              }
              className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
            >
              <option value="comum">Etapa comum</option>
              <option value="concluido">Marca como Concluído</option>
              <option value="recusado">Marca como Recusado</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-200">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setShowForm(false);
                setEditingEtapa(null);
              }}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={saving || !titulo.trim()}
            >
              {saving ? "Salvando..." : "Salvar Etapa"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

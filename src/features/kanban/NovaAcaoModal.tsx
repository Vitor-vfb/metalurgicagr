"use client";

import React, { useState, useEffect, useMemo } from "react";
import type { Area, TipoAcaoKanban, Usuario } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import {
  filterAndSortUsuariosByArea,
  formatUsuarioResponsavelOption,
  resolveAreaId,
} from "./acaoResponsavelUtils";

interface NovaAcaoModalProps {
  open: boolean;
  areasAtivas?: Area[];
  usuarios?: Usuario[];
  defaultAreaId?: string;
  defaultTitulo?: string;
  defaultTipo?: TipoAcaoKanban;
  subtituloHeader?: string;
  saving: boolean;
  onClose: () => void;
  onCreate: (input: {
    titulo: string;
    descricao: string | null;
    tipo: TipoAcaoKanban;
    area_responsavel_id: string | null;
    responsavel_id: string | null;
  }) => Promise<void>;
}

export function NovaAcaoModal({
  open,
  areasAtivas = [],
  usuarios = [],
  defaultAreaId = "",
  defaultTitulo = "",
  defaultTipo = "melhoria_processo",
  subtituloHeader,
  saving,
  onClose,
  onCreate,
}: NovaAcaoModalProps) {
  const [titulo, setTitulo] = useState(defaultTitulo);
  const [descricao, setDescricao] = useState("");
  const [tipo, setTipo] = useState<TipoAcaoKanban>(defaultTipo);
  const [areaId, setAreaId] = useState(defaultAreaId);
  const [responsavelId, setResponsavelId] = useState("");
  const [localAreas, setLocalAreas] = useState<Area[]>([]);
  const [localUsuarios, setLocalUsuarios] = useState<Usuario[]>([]);

  useEffect(() => {
    if (open) {
      setTitulo(defaultTitulo);
      setDescricao("");
      setTipo(defaultTipo);
      setAreaId(defaultAreaId);
      setResponsavelId("");
    }
  }, [open, defaultTitulo, defaultTipo, defaultAreaId]);

  useEffect(() => {
    if (!open) return;
    if (areasAtivas.length > 0 && usuarios.length > 0) return;

    let cancelled = false;
    const supabase = createClient();

    async function fetchFallbackData() {
      const promises: Promise<void>[] = [];

      if (areasAtivas.length === 0) {
        promises.push(
          Promise.resolve(
            supabase
              .from("areas")
              .select("id, nome, ativa, created_at, updated_at")
              .order("nome")
          ).then(({ data }) => {
            if (!cancelled && data) {
              setLocalAreas(data as Area[]);
            }
          })
        );
      }

      if (usuarios.length === 0) {
        promises.push(
          Promise.resolve(
            supabase
              .from("usuarios")
              .select("id, nome, email, role, area_id")
              .order("nome")
          ).then(({ data }) => {
            if (!cancelled && data) {
              setLocalUsuarios(data as Usuario[]);
            }
          })
        );
      }

      await Promise.all(promises);
    }

    fetchFallbackData();

    return () => {
      cancelled = true;
    };
  }, [open, areasAtivas.length, usuarios.length]);

  const effectiveAreas = areasAtivas.length > 0 ? areasAtivas : localAreas;
  const effectiveUsuarios = usuarios.length > 0 ? usuarios : localUsuarios;

  const usuariosFiltrados = useMemo(
    () => filterAndSortUsuariosByArea(effectiveUsuarios, areaId, effectiveAreas),
    [effectiveUsuarios, areaId, effectiveAreas]
  );

  function handleAreaChange(novaAreaId: string) {
    setAreaId(novaAreaId);
    if (responsavelId) {
      const usuariosNovaArea = filterAndSortUsuariosByArea(
        effectiveUsuarios,
        novaAreaId,
        effectiveAreas
      );
      if (!usuariosNovaArea.some((u) => u.id === responsavelId)) {
        setResponsavelId("");
      }
    }
  }

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!titulo.trim()) return;

    const resolvedAreaId = resolveAreaId(areaId, effectiveAreas);

    await onCreate({
      titulo: titulo.trim(),
      descricao: descricao.trim() || null,
      tipo,
      area_responsavel_id: resolvedAreaId || null,
      responsavel_id: responsavelId || null,
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidth="md"
      zIndexClassName="z-[70]"
      backdropClassName="bg-black/55 backdrop-blur-[2px]"
      title={
        <h3 className="text-base font-semibold text-grafite">
          {subtituloHeader ?? "Nova Ação do Kanban"}
        </h3>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-grafite">
            Título da Ação *
          </label>
          <input
            type="text"
            required
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Descreva a ação de melhoria ou inovação"
            className="w-full h-10 px-3 text-sm bg-superficie text-grafite border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-primaria/30"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-grafite">
            Descrição Técnica (Opcional)
          </label>
          <textarea
            rows={2}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            className="w-full p-2.5 text-sm bg-superficie text-grafite border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-primaria/30"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-grafite">
            Tipo de Ação *
          </label>
          <select
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoAcaoKanban)}
            className="w-full h-10 px-3 text-sm bg-superficie text-grafite border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-primaria/30"
          >
            <option value="melhoria_processo">Melhoria de Processo</option>
            <option value="inovacao">Inovação</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-grafite">
              Área Responsável
            </label>
            <select
              value={areaId}
              onChange={(e) => handleAreaChange(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-superficie text-grafite border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-primaria/30"
            >
              <option value="">Selecionar área</option>
              {effectiveAreas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-grafite">
              Responsável (Opcional)
            </label>
            <select
              value={responsavelId}
              onChange={(e) => setResponsavelId(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-superficie text-grafite border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-primaria/30"
            >
              <option value="">Selecionar</option>
              {areaId.trim() !== "" && usuariosFiltrados.length === 0 ? (
                <option value="" disabled>
                  Nenhum usuário cadastrado nesta área
                </option>
              ) : (
                usuariosFiltrados.map((u) => (
                  <option key={u.id} value={u.id}>
                    {formatUsuarioResponsavelOption(u)}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-borda">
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
            {saving ? "Criando..." : "Criar Ação"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

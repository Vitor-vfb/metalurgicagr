"use client";

import React, { useState } from "react";
import { Plus, ChevronDown, Users, ArrowRight, Check } from "lucide-react";
import type { Area, Usuario } from "@/types/database";
import {
  criarArea,
  alternarStatusArea,
  renomearArea,
} from "@/services/admin.service";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface AdminAreasTabProps {
  areas: Area[];
  usuarios: Usuario[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  onFeedback: (type: "success" | "error", message: string) => void;
  onNavigateToUsuarios: () => void;
}

export function AdminAreasTab({
  areas,
  usuarios,
  loading,
  onRefresh,
  onFeedback,
  onNavigateToUsuarios,
}: AdminAreasTabProps) {
  const [novaAreaNome, setNovaAreaNome] = useState("");
  const [savingArea, setSavingArea] = useState(false);

  const [expandedAreaId, setExpandedAreaId] = useState<string | null>(null);
  const [nomeEdits, setNomeEdits] = useState<Record<string, string>>({});
  const [savingRenameId, setSavingRenameId] = useState<string | null>(null);
  const [togglingAreaId, setTogglingAreaId] = useState<string | null>(null);

  async function handleAddArea(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nome = novaAreaNome.trim();
    if (!nome) return;

    setSavingArea(true);
    try {
      await criarArea(nome);
      setNovaAreaNome("");
      onFeedback("success", "Área adicionada com sucesso.");
      await onRefresh();
    } catch (err) {
      onFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao criar área."
      );
    } finally {
      setSavingArea(false);
    }
  }

  function toggleAccordion(area: Area) {
    setExpandedAreaId((prev) => {
      const next = prev === area.id ? null : area.id;
      if (next === area.id) {
        setNomeEdits((edits) => ({
          ...edits,
          [area.id]: edits[area.id] ?? area.nome,
        }));
      }
      return next;
    });
  }

  async function handleRenameArea(area: Area) {
    const novoNome = (nomeEdits[area.id] ?? area.nome).trim();
    if (!novoNome || novoNome === area.nome) return;

    setSavingRenameId(area.id);
    try {
      await renomearArea(area.id, novoNome, area.nome);
      onFeedback(
        "success",
        `Área renomeada para "${novoNome}" e sincronizada no sistema.`
      );
      await onRefresh();
      window.dispatchEvent(new Event("gr:profile-updated"));
    } catch (err) {
      onFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao renomear área."
      );
    } finally {
      setSavingRenameId(null);
    }
  }

  async function handleToggleArea(area: Area) {
    setTogglingAreaId(area.id);
    try {
      const novoStatus = !area.ativa;
      await alternarStatusArea(area.id, novoStatus);
      onFeedback(
        "success",
        `Área "${area.nome}" ${novoStatus ? "ativada" : "inativada"}.`
      );
      await onRefresh();
      window.dispatchEvent(new Event("gr:profile-updated"));
    } catch (err) {
      onFeedback(
        "error",
        err instanceof Error ? err.message : "Erro ao alterar status da área."
      );
    } finally {
      setTogglingAreaId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Card de Cadastro de Nova Área */}
      <Card
        padding="none"
        className="bg-white border border-gray-300/85 shadow-sm rounded-xl p-4"
      >
        <form
          onSubmit={handleAddArea}
          className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <div className="flex-1 space-y-1.5">
            <label
              htmlFor="nome-area"
              className="block text-xs font-bold uppercase tracking-wide text-gray-600"
            >
              Cadastrar Nova Área
            </label>
            <input
              id="nome-area"
              type="text"
              required
              value={novaAreaNome}
              onChange={(e) => setNovaAreaNome(e.target.value)}
              placeholder="Informe o nome do departamento"
              className="w-full h-10 px-3.5 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60] focus:ring-1 focus:ring-[#526B60]"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            disabled={savingArea || !novaAreaNome.trim()}
            className="h-10 px-5"
          >
            <Plus className="w-4 h-4" />
            {savingArea ? "Adicionando..." : "Adicionar Área"}
          </Button>
        </form>
      </Card>

      {/* Lista em Sanfona (Accordions) */}
      {loading ? (
        <Card
          padding="lg"
          className="bg-white border border-gray-300/85 shadow-sm rounded-xl text-center text-sm text-gray-500"
        >
          Carregando áreas...
        </Card>
      ) : areas.length === 0 ? (
        <Card
          padding="lg"
          className="bg-white border border-gray-300/85 shadow-sm rounded-xl text-center text-sm text-gray-500"
        >
          Nenhuma área cadastrada. Adicione os departamentos da empresa acima.
        </Card>
      ) : (
        <div className="space-y-3">
          {areas.map((area) => {
            const isOpen = expandedAreaId === area.id;
            const gestoresVinculados = usuarios.filter(
              (u) => u.role === "gestor" && u.area_id === area.id
            );
            const editValue = nomeEdits[area.id] ?? area.nome;
            const nomeAlterado =
              editValue.trim() !== "" && editValue.trim() !== area.nome;

            return (
              <div
                key={area.id}
                className="bg-white border border-gray-300/85 shadow-sm rounded-xl overflow-hidden"
              >
                {/* Barra Fechada Totalmente Clicável */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={isOpen}
                  onClick={() => toggleAccordion(area)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleAccordion(area);
                    }
                  }}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-gray-50/80 transition-colors select-none"
                >
                  <div className="flex flex-wrap items-center gap-3 min-w-0">
                    <span className="text-base font-bold text-[#292D30] truncate">
                      {area.nome}
                    </span>

                    {area.ativa ? (
                      <Badge variant="success">Ativa</Badge>
                    ) : (
                      <Badge variant="neutral">Inativa</Badge>
                    )}

                    <span className="text-xs font-medium text-gray-500">
                      {gestoresVinculados.length === 0
                        ? "Nenhum gestor"
                        : gestoresVinculados.length === 1
                        ? "1 gestor vinculado"
                        : `${gestoresVinculados.length} gestores vinculados`}
                    </span>
                  </div>

                  <ChevronDown
                    className={`w-5 h-5 text-gray-500 transition-transform duration-200 shrink-0 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </div>

                {/* Conteúdo Expandido */}
                {isOpen && (
                  <div className="bg-[#F8F9F8] border-t border-gray-200 p-4 space-y-5">
                    {/* 1. Edição do Nome e Status */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
                      <div className="flex-1 flex flex-col sm:flex-row sm:items-end gap-2.5">
                        <div className="flex-1 space-y-1.5">
                          <label className="block text-xs font-bold uppercase tracking-wide text-gray-600">
                            Nome da Área
                          </label>
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) =>
                              setNomeEdits((prev) => ({
                                ...prev,
                                [area.id]: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3.5 text-sm font-medium bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                          />
                        </div>

                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          disabled={savingRenameId === area.id || !nomeAlterado}
                          onClick={() => handleRenameArea(area)}
                          className="h-10 px-4 shrink-0"
                        >
                          <Check className="w-4 h-4" />
                          {savingRenameId === area.id
                            ? "Salvando..."
                            : "Salvar Nome"}
                        </Button>
                      </div>

                      <button
                        type="button"
                        disabled={togglingAreaId === area.id}
                        onClick={() => handleToggleArea(area)}
                        className={`h-10 inline-flex items-center justify-center px-4 text-xs font-semibold rounded-lg border transition-colors cursor-pointer disabled:opacity-50 shrink-0 ${
                          area.ativa
                            ? "bg-red-50 text-red-700 border-red-200 hover:bg-red-600 hover:text-white"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-[#526B60] hover:text-white"
                        }`}
                      >
                        {togglingAreaId === area.id
                          ? "Processando..."
                          : area.ativa
                          ? "Desativar Área"
                          : "Ativar Área"}
                      </button>
                    </div>

                    {/* 2. Gestores Vinculados */}
                    <div className="pt-4 border-t border-gray-200 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gray-600">
                          <Users className="w-3.5 h-3.5 text-[#526B60]" />
                          Gestores Vinculados
                        </span>
                        <button
                          type="button"
                          onClick={onNavigateToUsuarios}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#526B60] hover:underline cursor-pointer"
                        >
                          Gerenciar na aba Usuários
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {gestoresVinculados.length === 0 ? (
                        <p className="text-xs text-gray-500 bg-white border border-gray-200 rounded-lg px-3.5 py-2.5">
                          Nenhum gestor vinculado a esta área no momento.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {gestoresVinculados.map((g) => (
                            <div
                              key={g.id}
                              className="bg-white border border-gray-200 rounded-lg px-3.5 py-2.5"
                            >
                              <p className="text-sm font-bold text-[#292D30] truncate">
                                {g.nome}
                              </p>
                              <p className="text-xs text-gray-500 truncate">
                                {g.email}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

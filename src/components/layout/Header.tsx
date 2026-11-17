"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  X,
  Check,
  Pencil,
  KeyRound,
  Building2,
} from "lucide-react";
import type { PerfilUsuario } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { useUser } from "@/contexts/UserContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface HeaderProps {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

function getInitials(nome: string | undefined): string {
  if (!nome) return "GR";
  const parts = nome.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function extractAreaNome(perfilUsuario: PerfilUsuario): string | null {
  if (perfilUsuario.area_nome) return perfilUsuario.area_nome;
  if (!perfilUsuario.areas) return null;
  if (Array.isArray(perfilUsuario.areas)) {
    return perfilUsuario.areas[0]?.nome ?? null;
  }
  return perfilUsuario.areas.nome ?? null;
}

function formatRoleLabel(role: string | undefined): string {
  const val = String(role ?? "").toLowerCase().trim();
  if (val === "diretoria") return "Diretoria";
  if (val === "gestor") return "Gestor";
  return "Colaborador";
}

export function Header({
  sidebarCollapsed,
  onToggleSidebar,
}: HeaderProps) {
  const router = useRouter();
  const { perfilUsuario, loadingUser, refreshUser } = useUser();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Edição do nome de exibição
  const [isEditingNome, setIsEditingNome] = useState(false);
  const [nomeInput, setNomeInput] = useState("");
  const [savingNome, setSavingNome] = useState(false);
  const [nomeFeedback, setNomeFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Alterar senha
  const nomeInputRef = useRef<HTMLInputElement>(null);
  const [showSenhaForm, setShowSenhaForm] = useState(false);
  const [novaSenha, setNovaSenha] = useState("");
  const [savingSenha, setSavingSenha] = useState(false);
  const [senhaFeedback, setSenhaFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (drawerOpen && perfilUsuario) {
      setIsEditingNome(false);
      setNomeInput(perfilUsuario.nome ?? "");
      setNomeFeedback(null);
      setShowSenhaForm(false);
      setNovaSenha("");
      setSenhaFeedback(null);
    }
  }, [drawerOpen, perfilUsuario]);

  useEffect(() => {
    if (!drawerOpen) return;
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [drawerOpen]);

  async function handleSaveNome(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nomeLimpo = nomeInput.trim();
    if (!perfilUsuario?.id || !nomeLimpo) return;

    setSavingNome(true);
    setNomeFeedback(null);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("usuarios")
        .update({ nome: nomeLimpo })
        .eq("id", perfilUsuario.id);

      if (error) {
        setNomeFeedback({
          type: "error",
          text: error.message ?? "Não foi possível atualizar o nome.",
        });
        return;
      }

      await refreshUser();
      window.dispatchEvent(new Event("gr:profile-updated"));
      setIsEditingNome(false);
      setNomeFeedback({
        type: "success",
        text: "Nome atualizado com sucesso.",
      });
    } finally {
      setSavingNome(false);
    }
  }

  async function handleUpdateSenha(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (novaSenha.length < 6) {
      setSenhaFeedback({
        type: "error",
        text: "A senha deve ter pelo menos 6 caracteres.",
      });
      return;
    }

    setSavingSenha(true);
    setSenhaFeedback(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: novaSenha,
      });

      if (error) {
        setSenhaFeedback({
          type: "error",
          text: error.message ?? "Erro ao atualizar senha.",
        });
        return;
      }

      setNovaSenha("");
      setSenhaFeedback({
        type: "success",
        text: "Senha alterada com sucesso.",
      });
    } finally {
      setSavingSenha(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setDrawerOpen(false);
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const areaNome = perfilUsuario ? extractAreaNome(perfilUsuario) : null;
  const roleLabel = formatRoleLabel(perfilUsuario?.role);
  const initials = getInitials(perfilUsuario?.nome);

  return (
    <>
      <header className="w-full h-20 sticky top-0 z-40 bg-[#292D30] text-white border-b border-white/10 px-4 lg:px-6 flex items-center justify-between shrink-0 print:hidden">
        {/* Lado Esquerdo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label={sidebarCollapsed ? "Expandir menu" : "Recolher menu"}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-5 h-5" />
            ) : (
              <PanelLeftClose className="w-5 h-5" />
            )}
          </button>

          <div className="flex items-center gap-3">
            <img
              src="/logobranca.png"
              alt="Logo da empresa"
              className="h-16 w-auto object-contain"
            />
            <span className="h-7 w-px bg-white/20 hidden sm:inline-block" />
            <span className="text-lg font-bold tracking-wide text-white hidden sm:inline">
              Inova GR
            </span>
          </div>
        </div>

        {/* Lado Direito: Botão Único de Perfil */}
        <div>
          {loadingUser ? (
            <div className="h-10 w-44 rounded-xl bg-white/10 animate-pulse" />
          ) : (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-3 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer text-left"
            >
              <span className="w-8 h-8 rounded-full bg-[#526B60] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {initials}
              </span>

              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-white leading-tight">
                  {perfilUsuario?.nome ?? "Usuário"}
                </p>
                <p className="text-[11px] text-gray-300 leading-tight">
                  {roleLabel}
                </p>
              </div>

              <ChevronDown className="w-4 h-4 text-gray-300 shrink-0" />
            </button>
          )}
        </div>
      </header>

      {/* Menu Lateral de Perfil (Slide-over Drawer à Direita) */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white text-[#292D30] h-full shadow-2xl flex flex-col justify-between transition-transform duration-300"
          >
            {/* Topo + Corpo Rolável */}
            <div className="flex-1 overflow-y-auto">
              {/* Topo do Drawer */}
              <div className="p-5 border-b border-gray-200 bg-[#F4F5F3]/70 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-full bg-[#526B60] text-white text-base font-bold flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-[#292D30] truncate">
                      {perfilUsuario?.nome ?? "Usuário"}
                    </h2>
                    <p className="text-xs text-gray-600 truncate">
                      {perfilUsuario?.email ?? "—"}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <Badge
                        variant={
                          perfilUsuario?.role === "diretoria"
                            ? "success"
                            : "neutral"
                        }
                      >
                        {roleLabel}
                      </Badge>
                      {areaNome && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-white text-[#292D30] border border-gray-200">
                          <Building2 className="w-3 h-3 text-[#526B60]" />
                          {areaNome}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Fechar painel de perfil"
                  className="p-1.5 rounded-lg text-gray-500 hover:text-[#292D30] hover:bg-gray-200/70 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Corpo do Drawer */}
              <div className="p-5 space-y-6">
                {/* Editar Nome de Exibição */}
                <form onSubmit={handleSaveNome} className="space-y-2.5">
                  <label className="block text-xs font-bold uppercase tracking-wide text-gray-600">
                    Editar Nome de Exibição
                  </label>

                  <div className="relative flex items-center">
                    <input
                      ref={nomeInputRef}
                      type="text"
                      required
                      readOnly={!isEditingNome}
                      value={nomeInput}
                      onChange={(e) => setNomeInput(e.target.value)}
                      onBlur={() => {
                        if (
                          isEditingNome &&
                          nomeInput.trim() === (perfilUsuario?.nome ?? "").trim()
                        ) {
                          setIsEditingNome(false);
                          setNomeInput(perfilUsuario?.nome ?? "");
                        }
                      }}
                      className={`w-full h-10 pl-3 pr-10 text-sm rounded-lg border transition-colors focus:outline-none ${
                        isEditingNome
                          ? "bg-white text-[#292D30] border-[#526B60] ring-1 ring-[#526B60]"
                          : "bg-[#F4F5F3] text-[#292D30] border-gray-200 cursor-default"
                      }`}
                    />
                    {!isEditingNome && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingNome(true);
                          setNomeFeedback(null);
                          requestAnimationFrame(() => {
                            nomeInputRef.current?.focus();
                          });
                        }}
                        title="Editar nome"
                        aria-label="Editar nome"
                        className="absolute right-2 p-1.5 rounded-md text-gray-500 hover:text-[#292D30] hover:bg-gray-200/70 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {isEditingNome &&
                    nomeInput.trim() !== "" &&
                    nomeInput.trim() !== (perfilUsuario?.nome ?? "") && (
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setIsEditingNome(false);
                            setNomeInput(perfilUsuario?.nome ?? "");
                          }}
                        >
                          Cancelar
                        </Button>
                        <Button
                          type="submit"
                          variant="primary"
                          size="sm"
                          disabled={savingNome}
                        >
                          <Check className="w-3.5 h-3.5" />
                          {savingNome ? "Salvando..." : "Salvar"}
                        </Button>
                      </div>
                    )}

                  {nomeFeedback && (
                    <p
                      className={`text-xs font-medium ${
                        nomeFeedback.type === "success"
                          ? "text-[#526B60]"
                          : "text-red-600"
                      }`}
                    >
                      {nomeFeedback.text}
                    </p>
                  )}
                </form>

                {/* Alterar Senha */}
                <div className="pt-5 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => setShowSenhaForm((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#526B60] hover:underline cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    {showSenhaForm
                      ? "Ocultar alteração de senha"
                      : "Alterar Senha"}
                  </button>

                  {showSenhaForm && (
                    <form
                      onSubmit={handleUpdateSenha}
                      className="mt-3 p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-2.5"
                    >
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={novaSenha}
                        onChange={(e) => setNovaSenha(e.target.value)}
                        placeholder="Nova senha (mín. 6 caracteres)"
                        className="w-full h-9 px-3 text-xs bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                      />
                      <Button
                        type="submit"
                        variant="secondary"
                        size="sm"
                        fullWidth
                        disabled={savingSenha || novaSenha.length < 6}
                      >
                        {savingSenha ? "Atualizando..." : "Confirmar Nova Senha"}
                      </Button>
                      {senhaFeedback && (
                        <p
                          className={`text-xs font-medium ${
                            senhaFeedback.type === "success"
                              ? "text-[#526B60]"
                              : "text-red-600"
                          }`}
                        >
                          {senhaFeedback.text}
                        </p>
                      )}
                    </form>
                  )}
                </div>
              </div>
            </div>

            {/* Rodapé do Drawer */}
            <div className="p-5 border-t border-gray-200 bg-gray-50 shrink-0">
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-sm border border-red-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                <LogOut className="w-4 h-4" />
                {signingOut ? "Saindo..." : "Sair da Conta"}
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

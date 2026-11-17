"use client";

import React, { useEffect, useState, useMemo } from "react";
import { UserPlus, Check, Search, Eye, EyeOff } from "lucide-react";
import { createClient as createSupabaseJsClient } from "@supabase/supabase-js";
import type { Area, Database, Usuario, UserRole } from "@/types/database";
import { useUser } from "@/contexts/UserContext";
import { createClient } from "@/lib/supabase/client";
import { atualizarPermissaoUsuario } from "@/services/admin.service";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface UserDraft {
  nome: string;
  role: UserRole;
  area_id: string;
}

interface AdminUsuariosTabProps {
  areas: Area[];
  usuarios: Usuario[];
  loading: boolean;
  onUserUpdated: (updated: Usuario) => void;
  onRefresh: () => Promise<void>;
  onFeedback: (type: "success" | "error", message: string) => void;
}

export function AdminUsuariosTab({
  areas,
  usuarios,
  loading,
  onUserUpdated,
  onRefresh,
  onFeedback,
}: AdminUsuariosTabProps) {
  const { perfilUsuario } = useUser();
  const [userDrafts, setUserDrafts] = useState<Record<string, UserDraft>>({});
  const [savingUserId, setSavingUserId] = useState<string | null>(null);
  const [savedUserId, setSavedUserId] = useState<string | null>(null);

  // Busca e filtro rápido
  const [busca, setBusca] = useState("");
  const [filtroRole, setFiltroRole] = useState<"todos" | UserRole>("todos");

  // Modal de novo usuário
  const [modalOpen, setModalOpen] = useState(false);
  const [novoNome, setNovoNome] = useState("");
  const [novoEmail, setNovoEmail] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [showNovaSenha, setShowNovaSenha] = useState(false);
  const [novoRole, setNovoRole] = useState<UserRole>("colaborador");
  const [novaAreaUser, setNovaAreaUser] = useState("");
  const [creatingUser, setCreatingUser] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  useEffect(() => {
    const drafts: Record<string, UserDraft> = {};
    usuarios.forEach((u) => {
      drafts[u.id] = {
        nome: u.nome,
        role: u.role,
        area_id: u.area_id ?? "",
      };
    });
    setUserDrafts(drafts);
  }, [usuarios]);

  const areasAtivas = areas.filter((a) => a.ativa);

  const contadores = useMemo(() => {
    return {
      total: usuarios.length,
      diretoria: usuarios.filter((u) => u.role === "diretoria").length,
      gestores: usuarios.filter((u) => u.role === "gestor").length,
      colaboradores: usuarios.filter((u) => u.role === "colaborador").length,
    };
  }, [usuarios]);

  const usuariosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return usuarios.filter((u) => {
      if (filtroRole !== "todos" && u.role !== filtroRole) return false;
      if (q) {
        const matchNome = u.nome.toLowerCase().includes(q);
        const matchEmail = u.email.toLowerCase().includes(q);
        if (!matchNome && !matchEmail) return false;
      }
      return true;
    });
  }, [usuarios, busca, filtroRole]);

  async function handleUpdateUsuario(
    usuarioId: string,
    updates: { nome?: string; role?: UserRole; area_id?: string | null }
  ) {
    setSavingUserId(usuarioId);
    try {
      const data = await atualizarPermissaoUsuario(usuarioId, updates);

      onUserUpdated(data);
      setUserDrafts((prev) => ({
        ...prev,
        [usuarioId]: {
          nome: data.nome,
          role: data.role,
          area_id: data.area_id ?? "",
        },
      }));

      setSavedUserId(usuarioId);
      setTimeout(() => {
        setSavedUserId((prev) => (prev === usuarioId ? null : prev));
      }, 2500);

      onFeedback("success", "Usuário atualizado com sucesso.");
      window.dispatchEvent(new Event("gr:profile-updated"));
    } catch (err) {
      onFeedback(
        "error",
        err instanceof Error
          ? err.message
          : "Não foi possível salvar a alteração (verifique permissões RLS na tabela usuarios)."
      );
    } finally {
      setSavingUserId(null);
    }
  }

  async function handleSaveUsuario(usuarioTarget: Usuario) {
    const draft = userDrafts[usuarioTarget.id];
    if (!draft) return;

    const nomeLimpo = draft.nome.trim();
    if (!nomeLimpo) {
      onFeedback("error", "O nome do usuário não pode ficar vazio.");
      return;
    }

    await handleUpdateUsuario(usuarioTarget.id, {
      nome: nomeLimpo,
      role: draft.role,
      area_id: draft.area_id || null,
    });
  }

  async function handleCreateUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setModalError(null);

    if (novaSenha.length < 6) {
      setModalError("A senha deve ter no mínimo 6 caracteres.");
      return;
    }

    if (novoRole === "gestor" && !novaAreaUser) {
      setModalError("Selecione uma área para o perfil Gestor.");
      return;
    }

    setCreatingUser(true);
    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const diretoriaFallback = usuarios.find((u) => u.role === "diretoria");
      const callerId =
        perfilUsuario?.id ??
        session?.user?.id ??
        diretoriaFallback?.id ??
        null;
      const callerEmail =
        perfilUsuario?.email ??
        session?.user?.email ??
        diretoriaFallback?.email ??
        null;

      const nomeLimpo = novoNome.trim();
      const emailLimpo = novoEmail.trim().toLowerCase();
      const areaIdFinal = novaAreaUser || null;

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }

      let createdOk = false;
      let apiErrorMsg = "Erro ao cadastrar usuário.";

      try {
        const response = await fetch("/api/admin/usuarios", {
          method: "POST",
          headers,
          body: JSON.stringify({
            nome: nomeLimpo,
            email: emailLimpo,
            password: novaSenha,
            role: novoRole,
            area_id: areaIdFinal,
            caller_id: callerId,
            caller_email: callerEmail,
          }),
        });

        const result = await response.json();
        if (response.ok && result?.ok) {
          createdOk = true;
        } else {
          apiErrorMsg = result?.error ?? apiErrorMsg;
        }
      } catch {
        apiErrorMsg = "Falha na rota do servidor.";
      }

      // Plano de contingência no cliente caso a rota de servidor falhe por configuração de chave na Vercel
      if (
        !createdOk &&
        !apiErrorMsg.toLowerCase().includes("já está cadastrado") &&
        !apiErrorMsg.toLowerCase().includes("restrito")
      ) {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
        const anonKey =
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
          process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
          "";

        if (supabaseUrl && anonKey) {
          const isolatedClient = createSupabaseJsClient<Database>(
            supabaseUrl,
            anonKey,
            {
              auth: {
                persistSession: false,
                autoRefreshToken: false,
                detectSessionInUrl: false,
              },
            }
          );

          const { data: signUpData, error: signUpError } =
            await isolatedClient.auth.signUp({
              email: emailLimpo,
              password: novaSenha,
              options: {
                data: {
                  nome: nomeLimpo,
                  role: novoRole,
                  area_id: areaIdFinal,
                },
              },
            });

          if (!signUpError && signUpData?.user?.id) {
            const newUserId = signUpData.user.id;

            await supabase.from("usuarios").upsert(
              {
                id: newUserId,
                nome: nomeLimpo,
                email: emailLimpo,
                role: novoRole,
                area_id: areaIdFinal,
              },
              { onConflict: "id" }
            );

            try {
              const rpcClient = supabase as unknown as {
                rpc: (
                  fn: string,
                  args: Record<string, unknown>
                ) => Promise<unknown>;
              };
              await rpcClient.rpc("admin_sync_usuario_profile", {
                p_user_id: newUserId,
                p_nome: nomeLimpo,
                p_email: emailLimpo,
                p_role: novoRole,
                p_area_id: areaIdFinal,
              });
            } catch {
              // RPC opcional
            }

            createdOk = true;
          } else if (signUpError) {
            const msg = signUpError.message.toLowerCase();
            if (
              msg.includes("already") ||
              msg.includes("exists") ||
              msg.includes("duplicate")
            ) {
              apiErrorMsg = "Este e-mail já está cadastrado no sistema.";
            } else {
              apiErrorMsg = signUpError.message;
            }
          }
        }
      }

      if (!createdOk) {
        setModalError(apiErrorMsg);
        onFeedback("error", apiErrorMsg);
        return;
      }

      setNovoNome("");
      setNovoEmail("");
      setNovaSenha("");
      setShowNovaSenha(false);
      setNovoRole("colaborador");
      setNovaAreaUser("");
      setModalError(null);
      setModalOpen(false);
      onFeedback("success", "Usuário cadastrado com sucesso.");
      await onRefresh();
    } catch {
      const msg = "Falha de conexão ao tentar cadastrar o usuário.";
      setModalError(msg);
      onFeedback("error", msg);
    } finally {
      setCreatingUser(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* 4 Cards de Resumo no Topo */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Card
          padding="sm"
          className="bg-white border border-gray-300/85 shadow-sm rounded-xl border-t-[3px] border-t-[#292D30] space-y-1"
        >
          <span className="block text-xs font-bold uppercase tracking-wide text-gray-500">
            Total de Usuários
          </span>
          <p className="text-3xl font-extrabold text-[#292D30]">
            {loading ? "—" : contadores.total}
          </p>
        </Card>

        <Card
          padding="sm"
          className="bg-white border border-gray-300/85 shadow-sm rounded-xl border-t-[3px] border-t-[#526B60] space-y-1"
        >
          <span className="block text-xs font-bold uppercase tracking-wide text-gray-500">
            Diretoria
          </span>
          <p className="text-3xl font-extrabold text-[#526B60]">
            {loading ? "—" : contadores.diretoria}
          </p>
        </Card>

        <Card
          padding="sm"
          className="bg-white border border-gray-300/85 shadow-sm rounded-xl border-t-[3px] border-t-[#D49A42] space-y-1"
        >
          <span className="block text-xs font-bold uppercase tracking-wide text-gray-500">
            Gestores
          </span>
          <p className="text-3xl font-extrabold text-[#D49A42]">
            {loading ? "—" : contadores.gestores}
          </p>
        </Card>

        <Card
          padding="sm"
          className="bg-white border border-gray-300/85 shadow-sm rounded-xl border-t-[3px] border-t-gray-400 space-y-1"
        >
          <span className="block text-xs font-bold uppercase tracking-wide text-gray-500">
            Colaboradores / Operação
          </span>
          <p className="text-3xl font-extrabold text-[#292D30]">
            {loading ? "—" : contadores.colaboradores}
          </p>
        </Card>
      </div>

      {/* Lista / Tabela de Usuários Reformulada */}
      <Card
        padding="none"
        className="bg-white border border-gray-300/85 shadow-sm rounded-xl overflow-hidden"
      >
        {/* Barra Superior de Busca, Filtro e Novo Usuário */}
        <div className="p-4 border-b border-gray-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por nome ou e-mail..."
                className="h-9 pl-9 pr-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60] w-64"
              />
            </div>

            <select
              value={filtroRole}
              onChange={(e) =>
                setFiltroRole(e.target.value as "todos" | UserRole)
              }
              className="h-9 px-3 text-xs font-medium bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
            >
              <option value="todos">Todos os Níveis</option>
              <option value="diretoria">Diretoria</option>
              <option value="gestor">Gestor</option>
              <option value="colaborador">Colaborador</option>
            </select>
          </div>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setModalOpen(true)}
          >
            <UserPlus className="w-4 h-4" />
            Novo Usuário
          </Button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Carregando usuários...
          </div>
        ) : usuariosFiltrados.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Nenhum usuário encontrado para os filtros informados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-[#F4F5F3]/70">
                  <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Usuário
                  </th>
                  <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    E-mail
                  </th>
                  <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Nível de Acesso
                  </th>
                  <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Área Vinculada
                  </th>
                  <th className="py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-500 text-right">
                    Ação
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm">
                {usuariosFiltrados.map((u) => {
                  const draft = userDrafts[u.id] ?? {
                    nome: u.nome,
                    role: u.role,
                    area_id: u.area_id ?? "",
                  };

                  const areaAtualInativa =
                    u.area_id && !areasAtivas.some((a) => a.id === u.area_id)
                      ? areas.find((a) => a.id === u.area_id)
                      : null;

                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-[#F4F5F3]/40 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={draft.nome}
                          disabled={savingUserId === u.id}
                          onChange={(e) =>
                            setUserDrafts((prev) => ({
                              ...prev,
                              [u.id]: {
                                ...draft,
                                nome: e.target.value,
                              },
                            }))
                          }
                          className="w-full min-w-[180px] h-9 px-2.5 text-base font-bold text-[#292D30] bg-transparent hover:bg-white focus:bg-white border border-transparent hover:border-gray-300 focus:border-[#526B60] rounded-md focus:outline-none transition-colors"
                        />
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {u.email}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={draft.role}
                          disabled={savingUserId === u.id}
                          onChange={(e) => {
                            const nextRole = e.target.value as UserRole;
                            setUserDrafts((prev) => ({
                              ...prev,
                              [u.id]: {
                                ...draft,
                                role: nextRole,
                              },
                            }));
                          }}
                          className="h-9 px-2.5 text-xs font-medium bg-white text-[#292D30] border border-gray-300 rounded-md focus:outline-none focus:border-[#526B60]"
                        >
                          <option value="colaborador">Colaborador</option>
                          <option value="gestor">Gestor</option>
                          <option value="diretoria">Diretoria</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={draft.area_id}
                          disabled={savingUserId === u.id}
                          onChange={(e) => {
                            const novoAreaId = e.target.value;
                            setUserDrafts((prev) => ({
                              ...prev,
                              [u.id]: {
                                ...draft,
                                area_id: novoAreaId,
                              },
                            }));
                          }}
                          className="h-9 px-2.5 text-xs font-medium bg-white text-[#292D30] border border-gray-300 rounded-md focus:outline-none focus:border-[#526B60] min-w-[190px]"
                        >
                          <option value="">Sem área vinculada</option>
                          {areaAtualInativa && (
                            <option value={areaAtualInativa.id}>
                              {areaAtualInativa.nome} (Inativa)
                            </option>
                          )}
                          {areasAtivas.map((area) => (
                            <option key={area.id} value={area.id}>
                              {area.nome}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {savedUserId === u.id && (
                            <span className="text-xs font-semibold text-[#526B60] inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              Salvo
                            </span>
                          )}
                          <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            disabled={savingUserId === u.id}
                            onClick={() => handleSaveUsuario(u)}
                          >
                            {savingUserId === u.id ? "Salvando..." : "Salvar"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* MODAL DE NOVO CADASTRO */}
      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setModalError(null);
        }}
        maxWidth="lg"
        title={
          <h2 className="text-base font-bold text-[#292D30]">
            Cadastrar Novo Usuário
          </h2>
        }
      >
        <form onSubmit={handleCreateUser} className="space-y-3.5">
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-600">
              Nome Completo *
            </label>
            <input
              type="text"
              required
              value={novoNome}
              onChange={(e) => setNovoNome(e.target.value)}
              placeholder="Nome completo do colaborador"
              className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600">
                E-mail Corporativo *
              </label>
              <input
                type="email"
                required
                value={novoEmail}
                onChange={(e) => setNovoEmail(e.target.value)}
                placeholder="nome@metalurgicagr.com.br"
                className="w-full h-10 px-3 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600">
                Senha Inicial *
              </label>
              <div className="relative flex items-center">
                <input
                  type={showNovaSenha ? "text" : "password"}
                  required
                  minLength={6}
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full h-10 pl-3 pr-10 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
                />
                <button
                  type="button"
                  onClick={() => setShowNovaSenha((prev) => !prev)}
                  aria-label={
                    showNovaSenha ? "Ocultar senha" : "Mostrar senha"
                  }
                  className="absolute right-2 p-1.5 rounded-md text-gray-400 hover:text-[#292D30] hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  {showNovaSenha ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600">
                Nível de Acesso
              </label>
              <select
                value={novoRole}
                onChange={(e) => setNovoRole(e.target.value as UserRole)}
                className="w-full h-10 px-2.5 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              >
                <option value="colaborador">Colaborador / Operação</option>
                <option value="gestor">Gestor</option>
                <option value="diretoria">Diretoria</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-600">
                Área Vinculada
              </label>
              <select
                value={novaAreaUser}
                onChange={(e) => setNovaAreaUser(e.target.value)}
                className="w-full h-10 px-2.5 text-sm bg-white text-[#292D30] border border-gray-300 rounded-lg focus:outline-none focus:border-[#526B60]"
              >
                <option value="">Sem área vinculada</option>
                {areasAtivas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.nome}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {modalError && (
            <div className="px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {modalError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-200">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                setModalOpen(false);
                setModalError(null);
              }}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={creatingUser}
            >
              {creatingUser ? "Cadastrando..." : "Criar Usuário"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

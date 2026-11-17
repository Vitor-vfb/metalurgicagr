"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { createClient } from "@/lib/supabase/client";
import type { PerfilUsuario, UserRole } from "@/types/database";

export interface UserContextValue {
  perfilUsuario: PerfilUsuario | null;
  loadingUser: boolean;
  isDiretoria: boolean;
  isGestor: boolean;
  podeGerenciarEtapasKanban: boolean;
  podeAcessarAdmin: boolean;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

function normalizeRole(rawRole: unknown): UserRole {
  const val = String(rawRole ?? "")
    .toLowerCase()
    .trim();
  if (val === "diretoria" || val === "admin") return "diretoria";
  if (val === "gestor") return "gestor";
  return "colaborador";
}

export function UserProvider({
  perfilUsuario: initialPerfil,
  children,
}: {
  perfilUsuario: PerfilUsuario | null;
  children: React.ReactNode;
}) {
  const [perfilUsuario, setPerfilUsuario] = useState<PerfilUsuario | null>(
    initialPerfil
  );
  const [loadingUser, setLoadingUser] = useState<boolean>(!initialPerfil);

  useEffect(() => {
    if (initialPerfil) {
      setPerfilUsuario(initialPerfil);
      setLoadingUser(false);
    }
  }, [initialPerfil]);

  const fetchPerfilClient = useCallback(async () => {
    setLoadingUser(true);
    try {
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setPerfilUsuario(null);
        return;
      }

      // 1. Busca por id com limit(1).maybeSingle()
      const { data: byId, error: byIdError } = await supabase
        .from("usuarios")
        .select("id, nome, email, role, area_id")
        .eq("id", user.id)
        .limit(1)
        .maybeSingle();

      if (byIdError) {
        console.warn("Aviso ao carregar perfil por id:", byIdError.message);
      }

      let usuario = byId;

      // 2. Fallback por e-mail caso o id seja diferente
      if (!usuario && user.email) {
        const { data: byEmail, error: byEmailError } = await supabase
          .from("usuarios")
          .select("id, nome, email, role, area_id")
          .ilike("email", user.email.trim())
          .limit(1)
          .maybeSingle();

        if (byEmailError) {
          console.warn(
            "Aviso ao carregar perfil por email:",
            byEmailError.message
          );
        }

        if (byEmail) {
          usuario = byEmail;
        }
      }

      if (!usuario) {
        // Fallback via /api/me (usa Service Role para criar/buscar se necessário)
        const meRes = await fetch("/api/me", { cache: "no-store" });
        if (meRes.ok) {
          const meJson = await meRes.json();
          if (meJson.perfilUsuario) {
            setPerfilUsuario(meJson.perfilUsuario);
            return;
          }
        }
        return;
      }

      // 3. Query separada para buscar o nome da área
      let areaNome: string | null = null;
      if (usuario.area_id) {
        const { data: areaData, error: areaError } = await supabase
          .from("areas")
          .select("nome")
          .eq("id", usuario.area_id)
          .limit(1)
          .maybeSingle();

        if (areaError) {
          console.warn("Aviso ao carregar área do perfil:", areaError.message);
        }

        if (areaData?.nome) {
          areaNome = areaData.nome;
        }
      }

      setPerfilUsuario({
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        role: normalizeRole(usuario.role),
        area_id: usuario.area_id ?? null,
        area_nome: areaNome,
        areas: areaNome ? { nome: areaNome } : null,
      });
    } finally {
      setLoadingUser(false);
    }
  }, []);

  useEffect(() => {
    if (!initialPerfil) {
      fetchPerfilClient();
    }

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "USER_UPDATED") {
        fetchPerfilClient();
      } else if (event === "SIGNED_OUT") {
        setPerfilUsuario(null);
      }
    });

    const handleProfileUpdated = () => {
      fetchPerfilClient();
    };
    window.addEventListener("gr:profile-updated", handleProfileUpdated);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("gr:profile-updated", handleProfileUpdated);
    };
  }, [initialPerfil, fetchPerfilClient]);

  const contextValue = useMemo<UserContextValue>(() => {
    const isDiretoria = perfilUsuario?.role === "diretoria";
    const isGestor = perfilUsuario?.role === "gestor";

    return {
      perfilUsuario,
      loadingUser,
      isDiretoria,
      isGestor,
      podeGerenciarEtapasKanban: isDiretoria,
      podeAcessarAdmin: isDiretoria,
      refreshUser: fetchPerfilClient,
    };
  }, [perfilUsuario, loadingUser, fetchPerfilClient]);

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser deve ser utilizado dentro de UserProvider.");
  }
  return ctx;
}

export function useOptionalUser(): PerfilUsuario | null {
  const ctx = useContext(UserContext);
  return ctx?.perfilUsuario ?? null;
}

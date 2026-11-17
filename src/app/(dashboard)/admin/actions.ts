"use server";

import { createClient as createAdminClient } from "@supabase/supabase-js";
import { getPerfilUsuarioServer } from "@/lib/supabase/get-perfil-usuario";
import type { Database, UserRole } from "@/types/database";

export interface CadastrarUsuarioInput {
  nome: string;
  email: string;
  password: string;
  role: UserRole;
  area_id: string | null;
}

export interface CadastrarUsuarioResult {
  ok: boolean;
  id?: string;
  error?: string;
}

export async function cadastrarUsuarioAction(
  input: CadastrarUsuarioInput
): Promise<CadastrarUsuarioResult> {
  try {
    const callerProfile = await getPerfilUsuarioServer();

    if (!callerProfile) {
      return {
        ok: false,
        error:
          "Não autenticado. Recarregue a página ou faça login novamente.",
      };
    }

    if (callerProfile.role !== "diretoria") {
      return {
        ok: false,
        error: "Acesso restrito à Diretoria.",
      };
    }

    const nome = String(input.nome ?? "").trim();
    const email = String(input.email ?? "").trim();
    const password = String(input.password ?? "");

    let role: UserRole = "colaborador";
    if (input.role === "diretoria" || input.role === "gestor") {
      role = input.role;
    }

    const area_id: string | null = input.area_id || null;

    if (!nome || !email) {
      return {
        ok: false,
        error: "Informe o nome completo e o e-mail corporativo.",
      };
    }

    if (password.length < 6) {
      return {
        ok: false,
        error: "A senha deve ter no mínimo 6 caracteres.",
      };
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

    if (!supabaseUrl || !serviceRoleKey) {
      return {
        ok: false,
        error: "Chave SUPABASE_SERVICE_ROLE_KEY não configurada no servidor.",
      };
    }

    const adminClient = createAdminClient<Database>(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const { data: createdAuth, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { nome, role, area_id },
      });

    if (createError || !createdAuth.user) {
      const msg = (createError?.message ?? "").toLowerCase();
      let errorPt = createError?.message ?? "Erro ao criar usuário no Auth.";
      if (
        msg.includes("already") ||
        msg.includes("exists") ||
        msg.includes("duplicate")
      ) {
        errorPt = "Este e-mail já está cadastrado no sistema.";
      } else if (msg.includes("password") || msg.includes("6 characters")) {
        errorPt = "A senha deve ter no mínimo 6 caracteres.";
      } else if (msg.includes("email")) {
        errorPt = "Informe um e-mail corporativo válido.";
      }

      return { ok: false, error: errorPt };
    }

    const { error: upsertError } = await adminClient.from("usuarios").upsert(
      {
        id: createdAuth.user.id,
        nome,
        email,
        role,
        area_id,
      },
      { onConflict: "id" }
    );

    if (upsertError) {
      return { ok: false, error: upsertError.message };
    }

    return { ok: true, id: createdAuth.user.id };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Falha ao processar cadastro de usuário.",
    };
  }
}

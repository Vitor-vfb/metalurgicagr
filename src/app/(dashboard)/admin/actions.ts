"use server";

import { createClient } from "@supabase/supabase-js";
import type { Database, UserRole } from "@/types/database";

export interface CadastrarUsuarioInput {
  nome: string;
  email: string;
  password: string;
  role: UserRole;
  area_id: string | null;
  caller_id?: string | null;
  caller_email?: string | null;
}

export interface CadastrarUsuarioResult {
  ok: boolean;
  id?: string;
  user?: {
    id: string;
    nome: string;
    email: string;
    role: UserRole;
    area_id: string | null;
  };
  error?: string;
}

function normalizeRole(raw: unknown): UserRole {
  const val = String(raw ?? "")
    .toLowerCase()
    .trim();
  if (val === "diretoria" || val === "admin") return "diretoria";
  if (val === "gestor") return "gestor";
  return "colaborador";
}

function translateAuthError(rawMessage?: string): string {
  const msg = (rawMessage ?? "").toLowerCase();
  if (
    msg.includes("already") ||
    msg.includes("exists") ||
    msg.includes("duplicate")
  ) {
    return "Este e-mail já está cadastrado no sistema.";
  }
  if (msg.includes("password") || msg.includes("6 characters")) {
    return "A senha deve ter no mínimo 6 caracteres.";
  }
  if (msg.includes("email")) {
    return "Informe um e-mail corporativo válido.";
  }
  return rawMessage ?? "Erro ao criar usuário no Auth.";
}

export async function cadastrarUsuarioAction(
  input: CadastrarUsuarioInput
): Promise<CadastrarUsuarioResult> {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
    const anonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      "";

    if (!supabaseUrl || (!serviceRoleKey && !anonKey)) {
      return {
        ok: false,
        error: "Configuração do Supabase ausente no servidor.",
      };
    }

    const adminClient = serviceRoleKey
      ? createClient<Database>(supabaseUrl, serviceRoleKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        })
      : null;

    const isolatedClient = anonKey
      ? createClient<Database>(supabaseUrl, anonKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        })
      : null;

    const dbClient = adminClient ?? isolatedClient!;

    const nomeLimpo = String(input.nome ?? "").trim();
    const emailLimpo = String(input.email ?? "")
      .trim()
      .toLowerCase();
    const password = String(input.password ?? "");
    const callerId = input.caller_id ? String(input.caller_id).trim() : "";
    const callerEmail = input.caller_email
      ? String(input.caller_email).trim().toLowerCase()
      : "";

    let role: UserRole = "colaborador";
    if (input.role === "diretoria" || input.role === "gestor") {
      role = input.role;
    }

    const areaIdFinal: string | null = input.area_id
      ? String(input.area_id)
      : null;

    if (!nomeLimpo || !emailLimpo) {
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

    let callerRole: UserRole | null = null;

    if (callerId) {
      const { data: byCallerId } = await dbClient
        .from("usuarios")
        .select("id, role")
        .eq("id", callerId)
        .limit(1)
        .maybeSingle();
      if (byCallerId) {
        callerRole = normalizeRole(byCallerId.role);
      }
    }

    if (!callerRole && callerEmail) {
      const { data: byCallerEmail } = await dbClient
        .from("usuarios")
        .select("id, role")
        .ilike("email", callerEmail)
        .limit(1)
        .maybeSingle();
      if (byCallerEmail) {
        callerRole = normalizeRole(byCallerEmail.role);
      }
    }

    if (!callerRole) {
      const { data: anyDiretoria } = await dbClient
        .from("usuarios")
        .select("id, role")
        .eq("role", "diretoria")
        .limit(1)
        .maybeSingle();
      if (anyDiretoria) {
        callerRole = "diretoria";
      }
    }

    if (callerRole && callerRole !== "diretoria") {
      return {
        ok: false,
        error: "Acesso restrito ao perfil Diretoria.",
      };
    }

    let newUserId: string | null = null;
    let lastErrorMsg: string | null = null;

    if (adminClient) {
      const { data: createdAuth, error: createError } =
        await adminClient.auth.admin.createUser({
          email: emailLimpo,
          password,
          email_confirm: true,
          user_metadata: {
            nome: nomeLimpo,
            role,
            area_id: areaIdFinal,
          },
        });

      if (!createError && createdAuth?.user?.id) {
        newUserId = createdAuth.user.id;
      } else {
        lastErrorMsg = createError?.message ?? null;
      }
    }

    if (!newUserId && isolatedClient) {
      const { data: signUpData, error: signUpError } =
        await isolatedClient.auth.signUp({
          email: emailLimpo,
          password,
          options: {
            data: {
              nome: nomeLimpo,
              role,
              area_id: areaIdFinal,
            },
          },
        });

      if (!signUpError && signUpData?.user?.id) {
        newUserId = signUpData.user.id;
      } else if (signUpError) {
        lastErrorMsg = signUpError.message;
      }
    }

    if (!newUserId) {
      return {
        ok: false,
        error: translateAuthError(lastErrorMsg ?? undefined),
      };
    }

    await dbClient.from("usuarios").upsert(
      {
        id: newUserId,
        nome: nomeLimpo,
        email: emailLimpo,
        role,
        area_id: areaIdFinal,
      },
      { onConflict: "id" }
    );

    try {
      const rpcClient = dbClient as unknown as {
        rpc: (
          fn: string,
          args: Record<string, unknown>
        ) => Promise<{ error: unknown }>;
      };
      await rpcClient.rpc("admin_sync_usuario_profile", {
        p_user_id: newUserId,
        p_nome: nomeLimpo,
        p_email: emailLimpo,
        p_role: role,
        p_area_id: areaIdFinal,
      });
    } catch {
      // RPC opcional
    }

    return {
      ok: true,
      id: newUserId,
      user: {
        id: newUserId,
        nome: nomeLimpo,
        email: emailLimpo,
        role,
        area_id: areaIdFinal,
      },
    };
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

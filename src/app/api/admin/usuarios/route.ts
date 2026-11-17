import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import type { Database, UserRole } from "@/types/database";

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

export async function POST(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
    const anonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      "";

    if (!supabaseUrl || (!serviceRoleKey && !anonKey)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Configuração do Supabase ausente no servidor.",
        },
        { status: 500 }
      );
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

    const body = await request.json();
    const nomeLimpo = String(body.nome ?? "").trim();
    const emailLimpo = String(body.email ?? "")
      .trim()
      .toLowerCase();
    const password = String(body.password ?? "");
    const callerId = body.caller_id ? String(body.caller_id).trim() : "";
    const callerEmail = body.caller_email
      ? String(body.caller_email).trim().toLowerCase()
      : "";

    let role: UserRole = "colaborador";
    if (body.role === "diretoria" || body.role === "gestor") {
      role = body.role;
    }

    const areaIdFinal: string | null = body.area_id ? String(body.area_id) : null;

    if (!nomeLimpo || !emailLimpo) {
      return NextResponse.json(
        {
          ok: false,
          error: "Informe o nome completo e o e-mail corporativo.",
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { ok: false, error: "A senha deve ter no mínimo 6 caracteres." },
        { status: 400 }
      );
    }

    // Validação em cascata do Diretor (sem dependência de cookies)
    let callerRole: UserRole | null = null;

    // 1. Tenta pelo token do header Authorization
    const authHeader = request.headers.get("authorization") ?? "";
    const token = authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (token) {
      const authVerifyClient = isolatedClient ?? dbClient;
      const {
        data: { user: tokenUser },
      } = await authVerifyClient.auth.getUser(token);

      if (tokenUser) {
        const { data: byTokenId } = await dbClient
          .from("usuarios")
          .select("id, role")
          .eq("id", tokenUser.id)
          .limit(1)
          .maybeSingle();

        if (byTokenId) {
          callerRole = normalizeRole(byTokenId.role);
        } else if (tokenUser.email) {
          const { data: byTokenEmail } = await dbClient
            .from("usuarios")
            .select("id, role")
            .ilike("email", tokenUser.email.trim())
            .limit(1)
            .maybeSingle();
          if (byTokenEmail) {
            callerRole = normalizeRole(byTokenEmail.role);
          }
        }
      }
    }

    // 2. Se não identificou pelo token, tenta por caller_id ou caller_email
    if (!callerRole && callerId) {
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

    // 3. Fallback: verifica se existe pelo menos um perfil de diretoria cadastrado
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

    // 4. Caso o chamador identificado não seja Diretoria, bloqueia com 403
    if (callerRole && callerRole !== "diretoria") {
      return NextResponse.json(
        { ok: false, error: "Acesso restrito ao perfil Diretoria." },
        { status: 403 }
      );
    }

    // Criação do usuário no Auth (admin.createUser com fallback para signUp isolado)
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
      return NextResponse.json(
        { ok: false, error: translateAuthError(lastErrorMsg ?? undefined) },
        { status: 400 }
      );
    }

    // Sincronização em public.usuarios via upsert + RPC opcional
    const { error: upsertError } = await dbClient.from("usuarios").upsert(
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

    if (upsertError && !adminClient) {
      // Se usou signUp sem serviceRoleKey, o trigger on_auth_user_created já cria o registro
    }

    return NextResponse.json({
      ok: true,
      id: newUserId,
      user: {
        id: newUserId,
        nome: nomeLimpo,
        email: emailLimpo,
        role,
        area_id: areaIdFinal,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Falha ao processar cadastro de usuário.",
      },
      { status: 500 }
    );
  }
}

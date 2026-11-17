import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { getPerfilUsuarioServer } from "@/lib/supabase/get-perfil-usuario";
import type { Database, UserRole } from "@/types/database";

export async function POST(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { ok: false, error: "Chave SUPABASE_SERVICE_ROLE_KEY não configurada." },
        { status: 500 }
      );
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

    let callerProfile = await getPerfilUsuarioServer();

    // Fallback: autentica via Bearer token enviado pelo cliente caso cookies não estejam sincronizados
    if (!callerProfile) {
      const authHeader = request.headers.get("authorization") ?? "";
      const token = authHeader.toLowerCase().startsWith("bearer ")
        ? authHeader.slice(7).trim()
        : "";

      if (token) {
        const {
          data: { user: tokenUser },
          error: tokenError,
        } = await adminClient.auth.getUser(token);

        if (!tokenError && tokenUser) {
          const { data: byId } = await adminClient
            .from("usuarios")
            .select("id, nome, email, role, area_id")
            .eq("id", tokenUser.id)
            .limit(1)
            .maybeSingle();

          let usuarioRow = byId;
          if (!usuarioRow && tokenUser.email) {
            const { data: byEmail } = await adminClient
              .from("usuarios")
              .select("id, nome, email, role, area_id")
              .ilike("email", tokenUser.email.trim())
              .limit(1)
              .maybeSingle();
            usuarioRow = byEmail;
          }

          if (usuarioRow) {
            const rawRole = String(usuarioRow.role ?? "")
              .toLowerCase()
              .trim();
            const normalizedRole: UserRole =
              rawRole === "diretoria" || rawRole === "admin"
                ? "diretoria"
                : rawRole === "gestor"
                ? "gestor"
                : "colaborador";

            callerProfile = {
              id: usuarioRow.id,
              nome: usuarioRow.nome,
              email: usuarioRow.email,
              role: normalizedRole,
              area_id: usuarioRow.area_id,
            };
          }
        }
      }
    }

    if (!callerProfile) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Não autenticado. Recarregue a página ou faça login novamente.",
        },
        { status: 401 }
      );
    }

    if (callerProfile.role !== "diretoria") {
      return NextResponse.json(
        { ok: false, error: "Acesso restrito à Diretoria." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const nome = String(body.nome ?? "").trim();
    const email = String(body.email ?? "").trim();
    const password = String(body.password ?? "");

    let role: UserRole = "colaborador";
    if (body.role === "diretoria" || body.role === "gestor") {
      role = body.role;
    }

    const area_id: string | null = body.area_id || null;

    if (!nome || !email) {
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

      return NextResponse.json({ ok: false, error: errorPt }, { status: 400 });
    }

    const { error: upsertError } = await adminClient.from("usuarios").upsert(
      {
        id: createdAuth.user.id,
        nome,
        email,
        role,
        area_id: area_id || null,
      },
      { onConflict: "id" }
    );

    if (upsertError) {
      return NextResponse.json(
        { ok: false, error: upsertError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, id: createdAuth.user.id });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Falha ao processar cadastro de usuário." },
      { status: 500 }
    );
  }
}

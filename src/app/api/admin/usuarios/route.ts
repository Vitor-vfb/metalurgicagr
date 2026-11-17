import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { getPerfilUsuarioServer } from "@/lib/supabase/get-perfil-usuario";
import type { Database, UserRole } from "@/types/database";

export async function POST(request: Request) {
  try {
    const callerProfile = await getPerfilUsuarioServer();

    if (!callerProfile) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    if (callerProfile.role !== "diretoria") {
      return NextResponse.json(
        { error: "Acesso restrito à Diretoria." },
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

    if (!nome || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Informe nome, e-mail e senha (mínimo 6 caracteres)." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        { error: "Chave SUPABASE_SERVICE_ROLE_KEY não configurada." },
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

    const { data: createdAuth, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { nome, role },
      });

    if (createError || !createdAuth.user) {
      return NextResponse.json(
        { error: createError?.message ?? "Erro ao criar usuário no Auth." },
        { status: 400 }
      );
    }

    const { error: upsertError } = await adminClient.from("usuarios").upsert({
      id: createdAuth.user.id,
      nome,
      email,
      role,
      area_id,
    });

    if (upsertError) {
      return NextResponse.json(
        { error: upsertError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, id: createdAuth.user.id });
  } catch {
    return NextResponse.json(
      { error: "Falha ao processar cadastro de usuário." },
      { status: 500 }
    );
  }
}

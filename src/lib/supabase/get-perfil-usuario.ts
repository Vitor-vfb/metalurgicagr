import { createClient as createServerSupabase } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import type { Database, PerfilUsuario, UserRole } from "@/types/database";

function normalizeRole(rawRole: unknown): UserRole {
  const val = String(rawRole ?? "")
    .toLowerCase()
    .trim();
  if (val === "diretoria" || val === "admin") return "diretoria";
  if (val === "gestor") return "gestor";
  return "colaborador";
}

export async function getPerfilUsuarioServer(): Promise<PerfilUsuario | null> {
  const supabase = await createServerSupabase();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

  const queryClient =
    supabaseUrl && serviceRoleKey
      ? createAdminClient<Database>(supabaseUrl, serviceRoleKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        })
      : supabase;

  // 1. Busca direta em public.usuarios por id (com limit(1).maybeSingle() para evitar PGRST116)
  const { data: byId, error: byIdError } = await queryClient
    .from("usuarios")
    .select("id, nome, email, role, area_id")
    .eq("id", user.id)
    .limit(1)
    .maybeSingle();

  if (byIdError) {
    console.warn("Aviso ao carregar perfil por id:", byIdError.message);
  }

  let usuario = byId;

  // 2. Fallback por e-mail (case-insensitive) com limit(1).maybeSingle()
  if (!usuario && user.email) {
    const { data: byEmail, error: byEmailError } = await queryClient
      .from("usuarios")
      .select("id, nome, email, role, area_id")
      .ilike("email", user.email.trim())
      .limit(1)
      .maybeSingle();

    if (byEmailError) {
      console.warn("Aviso ao carregar perfil por email:", byEmailError.message);
    }

    if (byEmail) {
      usuario = byEmail;
    }
  }

  // 3. Se realmente não existir na tabela public.usuarios, cria automaticamente via upsert
  if (!usuario) {
    const fallbackEmail = user.email ?? `${user.id}@metalurgicagr.local`;
    const fallbackNome = fallbackEmail.split("@")[0];

    const { data: created, error: upsertError } = await queryClient
      .from("usuarios")
      .upsert(
        {
          id: user.id,
          email: fallbackEmail,
          nome: fallbackNome,
          role: "gestor",
        },
        { onConflict: "id" }
      )
      .select("id, nome, email, role, area_id")
      .limit(1)
      .maybeSingle();

    if (upsertError) {
      console.warn("Aviso ao criar perfil inicial:", upsertError.message);
      return null;
    }

    usuario = created;
  }

  if (!usuario) {
    return null;
  }

  // 4. Query separada para buscar o nome da área
  let areaNome: string | null = null;
  if (usuario.area_id) {
    const { data: areaData, error: areaError } = await queryClient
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

  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    role: normalizeRole(usuario.role),
    area_id: usuario.area_id ?? null,
    area_nome: areaNome,
    areas: areaNome ? { nome: areaNome } : null,
  };
}

import { createClient } from "@/lib/supabase/client";
import type { AcaoKanban, Area, Submissao, Usuario } from "@/types/database";

export async function listarDadosPremiacao(): Promise<{
  usuarios: Usuario[];
  submissoes: Submissao[];
  acoes: AcaoKanban[];
  areas: Area[];
}> {
  const supabase = createClient();

  const [
    { data: usersData, error: usersErr },
    { data: subData, error: subErr },
    { data: acoesData, error: acoesErr },
    { data: areasData, error: areasErr },
  ] = await Promise.all([
    supabase
      .from("usuarios")
      .select("*")
      .order("pontos_inovacao", { ascending: false }),
    supabase
      .from("submissoes")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("acoes_kanban")
      .select("*")
      .order("updated_at", { ascending: false }),
    supabase.from("areas").select("*"),
  ]);

  if (usersErr) throw new Error(usersErr.message);
  if (subErr) throw new Error(subErr.message);
  if (acoesErr) throw new Error(acoesErr.message);
  if (areasErr) throw new Error(areasErr.message);

  return {
    usuarios: usersData ?? [],
    submissoes: subData ?? [],
    acoes: acoesData ?? [],
    areas: areasData ?? [],
  };
}

export async function atualizarPontosUsuario(
  usuarioId: string,
  pontos: number
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("usuarios")
    .update({ pontos_inovacao: Number(pontos) || 0 })
    .eq("id", usuarioId);

  if (error) {
    throw new Error(error.message);
  }
}

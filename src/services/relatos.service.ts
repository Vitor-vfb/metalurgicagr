import { createClient } from "@/lib/supabase/client";
import type {
  AcaoKanban,
  Area,
  ConfiguracaoFormulario,
  Database,
  PerfilUsuario,
  Submissao,
  Usuario,
} from "@/types/database";

export async function listarRelatos(
  perfil: PerfilUsuario | null
): Promise<Submissao[]> {
  const supabase = createClient();

  if (perfil?.role === "gestor" && !perfil.area_id) {
    return [];
  }

  let query = supabase
    .from("submissoes")
    .select("*")
    .order("created_at", { ascending: false });

  if (perfil?.role === "gestor" && perfil.area_id) {
    query = query.eq("area_destino_id", perfil.area_id);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function listarDadosTriagemRelatos(perfil: PerfilUsuario | null): Promise<{
  submissoes: Submissao[];
  areas: Area[];
  acoes: AcaoKanban[];
  perguntasMap: Record<string, string>;
  usuariosMap: Record<string, string>;
}> {
  const supabase = createClient();

  const [
    submissoes,
    { data: areasData },
    { data: acoesData },
    { data: configData },
    { data: usersData },
  ] = await Promise.all([
    listarRelatos(perfil),
    supabase.from("areas").select("*").order("nome", { ascending: true }),
    supabase
      .from("acoes_kanban")
      .select("*")
      .order("codigo", { ascending: false }),
    supabase.from("configuracao_formulario").select("id, label"),
    supabase.from("usuarios").select("id, nome"),
  ]);

  const perguntasMap: Record<string, string> = {};
  (configData ?? []).forEach(
    (c: Pick<ConfiguracaoFormulario, "id" | "label">) => {
      perguntasMap[c.id] = c.label;
    }
  );

  const usuariosMap: Record<string, string> = {};
  (usersData ?? []).forEach((u: Pick<Usuario, "id" | "nome">) => {
    usuariosMap[u.id] = u.nome;
  });

  return {
    submissoes,
    areas: areasData ?? [],
    acoes: acoesData ?? [],
    perguntasMap,
    usuariosMap,
  };
}

export async function transferirAreaRelato(
  id: string,
  areaId: string
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("submissoes")
    .update({ area_destino_id: areaId })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function recusarRelato(
  id: string,
  justificativa: string
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("submissoes")
    .update({
      status: "recusado",
      justificativa_recusa: justificativa.trim(),
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function vincularRelatoAcao(
  relatoId: string,
  acaoId: string,
  novoStatus: Submissao["status"] = "em_andamento"
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("submissoes")
    .update({
      acao_id: acaoId,
      status: novoStatus,
    })
    .eq("id", relatoId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function marcarRelatoSolucionado(relatoId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("submissoes")
    .update({ status: "solucionado" })
    .eq("id", relatoId);

  if (error) {
    throw new Error(error.message);
  }
}

export {
  criarSubmissao,
  listarSubmissoesPorAutor,
} from "./submissoes.service";

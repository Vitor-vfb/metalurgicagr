import { createClient } from "@/lib/supabase/client";
import type { Area, UserRole, Usuario } from "@/types/database";

export async function listarAreas(): Promise<Area[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("areas")
    .select("*")
    .order("nome", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function criarArea(nome: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("areas")
    .insert({ nome: nome.trim(), ativa: true });

  if (error) {
    throw new Error(error.message);
  }
}

export async function alternarStatusArea(
  id: string,
  ativa: boolean
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("areas")
    .update({ ativa })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function listarUsuarios(): Promise<Usuario[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("usuarios")
    .select("*")
    .order("nome", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function renomearArea(
  id: string,
  novoNome: string,
  nomeAnterior?: string
): Promise<void> {
  const nomeLimpo = novoNome.trim();
  if (!nomeLimpo) {
    throw new Error("Informe um nome válido para a área.");
  }

  const supabase = createClient();
  const { error } = await supabase
    .from("areas")
    .update({ nome: nomeLimpo })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  // Propaga o novo nome em respostas_dinamicas de submissões vinculadas a esta área
  const { data: submissoesArea } = await supabase
    .from("submissoes")
    .select("id, respostas_dinamicas")
    .eq("area_destino_id", id);

  if (submissoesArea && submissoesArea.length > 0) {
    const chavesArea = [
      "Qual área deve ser responsável pela avaliação dessa proposta?",
      "Qual área poderia avaliar ou apoiar essa ideia?",
      "_setor_origem",
    ];

    await Promise.all(
      submissoesArea.map(async (sub) => {
        const resp = { ...(sub.respostas_dinamicas ?? {}) };
        let changed = false;

        for (const chave of chavesArea) {
          const val = resp[chave];
          if (
            typeof val === "string" &&
            (!nomeAnterior || val.trim() === nomeAnterior.trim())
          ) {
            resp[chave] = nomeLimpo;
            changed = true;
          }
        }

        if (changed) {
          await supabase
            .from("submissoes")
            .update({ respostas_dinamicas: resp })
            .eq("id", sub.id);
        }
      })
    );
  }
}

export async function atualizarPermissaoUsuario(
  id: string,
  updates: { nome?: string; role?: UserRole; area_id?: string | null }
): Promise<Usuario> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("usuarios")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error || !data) {
    throw new Error(
      error?.message ??
        "Não foi possível salvar a alteração (verifique permissões RLS na tabela usuarios)."
    );
  }

  return data;
}

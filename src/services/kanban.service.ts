import { createClient } from "@/lib/supabase/client";
import type {
  AcaoKanban,
  Area,
  Database,
  EtapaKanban,
  ParecerTecnico,
  PerfilUsuario,
  Plano5W2H,
  StatusAcaoKanban,
  StatusEficacia,
  Submissao,
  TipoFinalEtapaKanban,
  Usuario,
} from "@/types/database";

export const DEFAULT_ETAPAS_KANBAN: EtapaKanban[] = [
  {
    id: "default-1",
    slug: "em_analise",
    titulo: "EM ANÁLISE",
    cor_topo: "#292D30",
    ordem: 1,
    tipo_final: null,
    created_at: "",
    updated_at: "",
  },
  {
    id: "default-2",
    slug: "aprovado",
    titulo: "APROVADO",
    cor_topo: "#292D30",
    ordem: 2,
    tipo_final: null,
    created_at: "",
    updated_at: "",
  },
  {
    id: "default-3",
    slug: "em_execucao",
    titulo: "EM EXECUÇÃO",
    cor_topo: "#D49A42",
    ordem: 3,
    tipo_final: null,
    created_at: "",
    updated_at: "",
  },
  {
    id: "default-4",
    slug: "em_verificacao",
    titulo: "EM VERIFICAÇÃO",
    cor_topo: "#D49A42",
    ordem: 4,
    tipo_final: null,
    created_at: "",
    updated_at: "",
  },
  {
    id: "default-5",
    slug: "concluido",
    titulo: "CONCLUÍDO",
    cor_topo: "#526B60",
    ordem: 5,
    tipo_final: "concluido",
    created_at: "",
    updated_at: "",
  },
  {
    id: "default-6",
    slug: "recusado",
    titulo: "RECUSADO",
    cor_topo: "#C64B45",
    ordem: 6,
    tipo_final: "recusado",
    created_at: "",
    updated_at: "",
  },
];

function generateSlug(titulo: string): string {
  return titulo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export async function listarEtapasKanban(): Promise<{
  etapas: EtapaKanban[];
  fromDb: boolean;
}> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("etapas_kanban")
    .select("*")
    .order("ordem", { ascending: true });

  if (!error && data && data.length > 0) {
    return { etapas: data, fromDb: true };
  }

  return { etapas: DEFAULT_ETAPAS_KANBAN, fromDb: false };
}

export async function criarEtapaKanban(input: {
  titulo: string;
  cor_topo: string;
  ordem: number;
  tipo_final: TipoFinalEtapaKanban;
  existingSlugs?: string[];
}): Promise<void> {
  const supabase = createClient();
  const nomeLimpo = input.titulo.trim().toUpperCase();
  const baseSlug = generateSlug(nomeLimpo) || `etapa_${Date.now()}`;
  const slugConflito = input.existingSlugs?.includes(baseSlug);
  const uniqueSlug = slugConflito
    ? `${baseSlug}_${Date.now().toString().slice(-4)}`
    : baseSlug;

  const { error } = await supabase.from("etapas_kanban").insert({
    slug: uniqueSlug,
    titulo: nomeLimpo,
    cor_topo: input.cor_topo,
    ordem: Number(input.ordem) || 1,
    tipo_final: input.tipo_final,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function editarEtapaKanban(
  id: string,
  input: {
    titulo: string;
    cor_topo: string;
    ordem: number;
    tipo_final: TipoFinalEtapaKanban;
  }
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("etapas_kanban")
    .update({
      titulo: input.titulo.trim().toUpperCase(),
      cor_topo: input.cor_topo,
      ordem: Number(input.ordem) || 1,
      tipo_final: input.tipo_final,
    })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function excluirEtapaKanban(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("etapas_kanban")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function listarAcoesKanban(
  perfil: PerfilUsuario | null
): Promise<AcaoKanban[]> {
  const supabase = createClient();

  let query = supabase
    .from("acoes_kanban")
    .select("*")
    .order("codigo", { ascending: false });

  // Trava Modelo A: Gestor vê ações da sua área OU onde é responsável_id
  if (perfil?.role === "gestor") {
    if (perfil.area_id) {
      query = query.or(
        `area_responsavel_id.eq.${perfil.area_id},responsavel_id.eq.${perfil.id}`
      );
    } else {
      query = query.eq("responsavel_id", perfil.id);
    }
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export async function listarDadosQuadroKanban(
  perfil: PerfilUsuario | null
): Promise<{
  etapas: EtapaKanban[];
  etapasFromDb: boolean;
  acoes: AcaoKanban[];
  areas: Area[];
  usuarios: Usuario[];
  submissoes: Submissao[];
}> {
  const supabase = createClient();

  let subQuery = supabase
    .from("submissoes")
    .select("*")
    .order("codigo", { ascending: false });

  if (perfil?.role === "gestor" && perfil.area_id) {
    subQuery = subQuery.eq("area_destino_id", perfil.area_id);
  }

  const [
    etapasResult,
    acoes,
    { data: areasData },
    { data: usuariosData },
    { data: subData },
  ] = await Promise.all([
    listarEtapasKanban(),
    listarAcoesKanban(perfil),
    supabase.from("areas").select("*").order("nome", { ascending: true }),
    supabase.from("usuarios").select("*").order("nome", { ascending: true }),
    subQuery,
  ]);

  return {
    etapas: etapasResult.etapas,
    etapasFromDb: etapasResult.fromDb,
    acoes,
    areas: areasData ?? [],
    usuarios: usuariosData ?? [],
    submissoes: subData ?? [],
  };
}

export async function listarDadosPainelExecutivo(): Promise<{
  submissoes: Submissao[];
  acoes: AcaoKanban[];
  etapas: EtapaKanban[];
  areas: Area[];
  usuariosMap: Record<string, string>;
}> {
  const supabase = createClient();

  const [
    { data: subData },
    { data: acoesData },
    etapasResult,
    { data: areasData },
    { data: usuariosData },
  ] = await Promise.all([
    supabase
      .from("submissoes")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("acoes_kanban")
      .select("*")
      .order("codigo", { ascending: false }),
    listarEtapasKanban(),
    supabase.from("areas").select("*").order("nome", { ascending: true }),
    supabase.from("usuarios").select("id, nome"),
  ]);

  const usuariosMap: Record<string, string> = {};
  (usuariosData ?? []).forEach((u: Pick<Usuario, "id" | "nome">) => {
    usuariosMap[u.id] = u.nome;
  });

  return {
    submissoes: subData ?? [],
    acoes: acoesData ?? [],
    etapas: etapasResult.etapas,
    areas: areasData ?? [],
    usuariosMap,
  };
}

export async function criarAcaoKanban(
  payload: Database["public"]["Tables"]["acoes_kanban"]["Insert"]
): Promise<AcaoKanban> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("acoes_kanban")
    .insert(payload)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Erro ao criar ação no Kanban.");
  }

  return data;
}

export async function atualizarAcaoKanban(
  id: string,
  payload: Database["public"]["Tables"]["acoes_kanban"]["Update"],
  parecerSincronizado?: ParecerTecnico | null
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("acoes_kanban")
    .update(payload)
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }

  if (parecerSincronizado) {
    await supabase
      .from("submissoes")
      .update({ parecer_tecnico: parecerSincronizado })
      .eq("acao_id", id);
  }
}

export async function sincronizarEfeitoDominoRelatos(params: {
  acaoId: string;
  tipoFinalNovo: TipoFinalEtapaKanban;
  tipoFinalAnterior: TipoFinalEtapaKanban;
  justificativaRecusa: string | null;
  jaCreditouPontos: boolean;
  relatosVinculados: Submissao[];
  usuariosMap: Record<string, Usuario>;
}): Promise<boolean> {
  const supabase = createClient();
  const {
    acaoId,
    tipoFinalNovo,
    tipoFinalAnterior,
    justificativaRecusa,
    jaCreditouPontos,
    relatosVinculados,
    usuariosMap,
  } = params;

  if (relatosVinculados.length === 0) return jaCreditouPontos;

  if (tipoFinalNovo === "concluido") {
    await supabase
      .from("submissoes")
      .update({ status: "solucionado" })
      .eq("acao_id", acaoId);

    if (!jaCreditouPontos && tipoFinalAnterior !== "concluido") {
      for (const r of relatosVinculados) {
        if (!r.anonimo && r.autor_id) {
          const autor = usuariosMap[r.autor_id];
          if (autor) {
            const pontosAdicionais = r.tipo === "ideia" ? 10 : 5;
            await supabase
              .from("usuarios")
              .update({
                pontos_inovacao:
                  (autor.pontos_inovacao ?? 0) + pontosAdicionais,
              })
              .eq("id", autor.id);
          }
        }
      }
      return true;
    }
  } else if (tipoFinalNovo === "recusado") {
    await supabase
      .from("submissoes")
      .update({
        status: "recusado",
        justificativa_recusa: justificativaRecusa || null,
      })
      .eq("acao_id", acaoId);
  } else {
    await supabase
      .from("submissoes")
      .update({ status: "em_andamento" })
      .eq("acao_id", acaoId);
  }

  return jaCreditouPontos;
}

export async function moverEtapaAcao(params: {
  acao: AcaoKanban;
  novoStatus: StatusAcaoKanban;
  tipoFinalNovo: TipoFinalEtapaKanban;
  tipoFinalAnterior: TipoFinalEtapaKanban;
  relatosVinculados: Submissao[];
  usuariosMap: Record<string, Usuario>;
}): Promise<void> {
  const supabase = createClient();
  const {
    acao,
    novoStatus,
    tipoFinalNovo,
    tipoFinalAnterior,
    relatosVinculados,
    usuariosMap,
  } = params;

  const jaCreditou = Boolean(acao.plano_5w2h?.pontos_creditados);

  const pontosCreditados = await sincronizarEfeitoDominoRelatos({
    acaoId: acao.id,
    tipoFinalNovo,
    tipoFinalAnterior,
    justificativaRecusa: acao.justificativa_recusa,
    jaCreditouPontos: jaCreditou,
    relatosVinculados,
    usuariosMap,
  });

  const updatedPlano: Plano5W2H = {
    ...(acao.plano_5w2h ?? {}),
    pontos_creditados: pontosCreditados,
  };

  const { error } = await supabase
    .from("acoes_kanban")
    .update({
      status: novoStatus,
      plano_5w2h: updatedPlano,
    })
    .eq("id", acao.id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function listarAcoesMelhoriaContinua(
  perfil: PerfilUsuario | null
): Promise<{
  acoes: AcaoKanban[];
  areas: Area[];
  etapas: EtapaKanban[];
}> {
  const supabase = createClient();

  const [etapasResult, { data: acoesData, error }, { data: areasData }] =
    await Promise.all([
      listarEtapasKanban(),
      supabase
        .from("acoes_kanban")
        .select("*")
        .order("updated_at", { ascending: false }),
      supabase.from("areas").select("*").order("nome", { ascending: true }),
    ]);

  if (error) {
    throw new Error(error.message);
  }

  const etapasMap: Record<string, EtapaKanban> = {};
  etapasResult.etapas.forEach((e) => {
    etapasMap[e.slug] = e;
  });

  const concluidas = (acoesData ?? []).filter((acao: AcaoKanban) => {
    const etapa = etapasMap[acao.status];
    const isConcluida =
      etapa?.tipo_final === "concluido" || acao.status === "concluido";
    if (!isConcluida) return false;

    if (perfil?.role === "gestor") {
      if (!perfil.area_id) return false;
      return acao.area_responsavel_id === perfil.area_id;
    }

    return true;
  });

  return {
    acoes: concluidas,
    areas: areasData ?? [],
    etapas: etapasResult.etapas,
  };
}

export async function registrarVerificacaoEficacia(params: {
  acao: AcaoKanban;
  status_eficacia: StatusEficacia;
  parecer_eficacia: string;
  avaliador: Pick<PerfilUsuario, "id" | "nome">;
  reabrirNoKanban?: boolean;
  statusReabertura?: string;
}): Promise<AcaoKanban> {
  const supabase = createClient();
  const {
    acao,
    status_eficacia,
    parecer_eficacia,
    avaliador,
    reabrirNoKanban = false,
    statusReabertura = "em_execucao",
  } = params;

  const agoraIso = new Date().toISOString();

  const updatedPlano: Plano5W2H = {
    ...(acao.plano_5w2h ?? {}),
    status_eficacia,
    data_verificacao: agoraIso,
    avaliador_eficacia_id: avaliador.id,
    avaliador_eficacia_nome: avaliador.nome,
    parecer_eficacia: parecer_eficacia.trim(),
  };

  const updatePayload: Database["public"]["Tables"]["acoes_kanban"]["Update"] = {
    status_eficacia,
    data_verificacao: agoraIso,
    avaliador_eficacia_id: avaliador.id,
    avaliador_eficacia_nome: avaliador.nome,
    parecer_eficacia: parecer_eficacia.trim(),
    plano_5w2h: updatedPlano,
  };

  if (reabrirNoKanban && status_eficacia === "necessita_ajuste") {
    updatePayload.status = statusReabertura;
  }

  const { data, error } = await supabase
    .from("acoes_kanban")
    .update(updatePayload)
    .eq("id", acao.id)
    .select("*")
    .single();

  if (error || !data) {
    const msg = (error?.message ?? "").toLowerCase();
    if (
      error?.code === "42703" ||
      error?.code === "PGRST204" ||
      msg.includes("status_eficacia") ||
      msg.includes("parecer_eficacia") ||
      msg.includes("does not exist")
    ) {
      throw new Error(
        "As colunas de verificação de eficácia ainda não existem na tabela acoes_kanban do Supabase. Execute o script supabase/melhoria_continua_eficacia.sql no SQL Editor."
      );
    }
    throw new Error(
      error?.message ?? "Não foi possível salvar a verificação de eficácia."
    );
  }

  return data;
}

import { createClient } from "@/lib/supabase/client";
import type { EtapaProcessoItem, ProcessoFluxo } from "@/types/database";

export const AREAS_PROCESSOS_PADRAO = [
  "Administrativo",
  "Almoxarifado / Estoque",
  "Comercial / Vendas",
  "Engenharia / Projetos",
  "Expedição / Logística",
  "Manutenção",
  "Produção",
  "Qualidade",
  "RH / Departamento Pessoal",
];

export const ETAPAS_PADRAO_OS: EtapaProcessoItem[] = [
  {
    id: "os-etapa-1",
    numero: 1,
    titulo: "Pedido",
    area_responsavel: "Comercial / Vendas",
    marco_entrada: "O cliente fez o pedido",
    checklist: [
      { id: "os-1-1", texto: "Medida da peça" },
      { id: "os-1-2", texto: "Quantidade" },
      { id: "os-1-3", texto: "Material" },
      { id: "os-1-4", texto: "Prazo desejado" },
      { id: "os-1-5", texto: "Contato do cliente" },
    ],
    marco_saida: "Pedido completo registrado",
    status_validacao: "validado",
  },
  {
    id: "os-etapa-2",
    numero: 2,
    titulo: "Orçamento e desenho",
    area_responsavel: "Engenharia / Projetos",
    marco_entrada: "Pedido completo",
    checklist: [
      { id: "os-2-1", texto: "Desenho feito e na revisão certa" },
      { id: "os-2-2", texto: "Orçamento aprovado pelo cliente" },
      { id: "os-2-3", texto: "Prazo confirmado" },
      { id: "os-2-4", texto: "OS aberta" },
    ],
    marco_saida: "OS aberta com desenho e plano",
    status_validacao: "a_validar",
  },
  {
    id: "os-etapa-3",
    numero: 3,
    titulo: "Produção",
    area_responsavel: "Produção",
    marco_entrada: "OS com desenho e plano",
    checklist: [
      { id: "os-3-1", texto: "Material separado" },
      { id: "os-3-2", texto: "Desenho com quem vai fazer" },
      { id: "os-3-3", texto: "Peça conferida com o desenho" },
    ],
    marco_saida: "Peça pronta e conferida",
    status_validacao: "a_validar",
  },
  {
    id: "os-etapa-4",
    numero: 4,
    titulo: "Entrega",
    area_responsavel: "Expedição / Logística",
    marco_entrada: "Peça pronta e conferida",
    checklist: [
      { id: "os-4-1", texto: "Peça embalada" },
      { id: "os-4-2", texto: "Nota emitida" },
      { id: "os-4-3", texto: "Cliente avisado" },
      { id: "os-4-4", texto: "Passo a passo registrado" },
    ],
    marco_saida: "Cliente recebeu",
    status_validacao: "a_validar",
  },
];

export const FLUXO_PADRAO_PREVIEW: ProcessoFluxo = {
  id: "fluxo-padrao-preview",
  titulo: "Fluxo Padrão de OS (Pedido à Entrega)",
  descricao:
    "O caminho completo do serviço na fábrica, do pedido à entrega — com marcos de entrada, checklist de conferência e saída.",
  categoria_ou_area: "Geral / Ponta a Ponta",
  is_padrao: true,
  etapas: ETAPAS_PADRAO_OS,
  criado_por_id: null,
  criado_por_nome: "Sistema",
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

export function renumerarEtapas(
  etapas: EtapaProcessoItem[]
): EtapaProcessoItem[] {
  return etapas.map((etapa, idx) => ({
    ...etapa,
    numero: idx + 1,
  }));
}

function isTabelaAusenteError(message?: string, code?: string): boolean {
  if (!message && !code) return false;
  const msg = (message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("processos_fluxos")
  );
}

export async function listarFluxosProcessos(): Promise<{
  fluxos: ProcessoFluxo[];
  areasOpcoes: string[];
  tabelaPendente: boolean;
  erroBanco: string | null;
}> {
  const supabase = createClient();

  let areasOpcoes = [...AREAS_PROCESSOS_PADRAO];
  try {
    const { data: areasData } = await supabase
      .from("areas")
      .select("nome")
      .eq("ativa", true)
      .order("nome", { ascending: true });

    if (areasData && areasData.length > 0) {
      const nomesDb = areasData.map((a: { nome: string }) => a.nome);
      areasOpcoes = Array.from(
        new Set([...nomesDb, ...AREAS_PROCESSOS_PADRAO])
      ).sort((a, b) => a.localeCompare(b, "pt-BR"));
    }
  } catch {
    // Mantém lista padrão
  }

  const { data, error } = await supabase
    .from("processos_fluxos")
    .select("*")
    .order("is_padrao", { ascending: false })
    .order("updated_at", { ascending: false });

  if (error) {
    if (isTabelaAusenteError(error.message, error.code)) {
      return {
        fluxos: [FLUXO_PADRAO_PREVIEW],
        areasOpcoes,
        tabelaPendente: true,
        erroBanco: null,
      };
    }

    return {
      fluxos: [FLUXO_PADRAO_PREVIEW],
      areasOpcoes,
      tabelaPendente: false,
      erroBanco: error.message,
    };
  }

  const lista = (data ?? []).map((f) => ({
    ...(f as ProcessoFluxo),
    etapas: renumerarEtapas(
      Array.isArray((f as ProcessoFluxo).etapas)
        ? (f as ProcessoFluxo).etapas
        : []
    ),
  }));

  if (lista.length === 0) {
    return {
      fluxos: [FLUXO_PADRAO_PREVIEW],
      areasOpcoes,
      tabelaPendente: false,
      erroBanco: null,
    };
  }

  return {
    fluxos: lista,
    areasOpcoes,
    tabelaPendente: false,
    erroBanco: null,
  };
}

export async function criarFluxoProcesso(input: {
  titulo: string;
  descricao: string;
  categoria_ou_area: string;
  etapas: EtapaProcessoItem[];
  criado_por_id: string | null;
  criado_por_nome: string | null;
}): Promise<ProcessoFluxo> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("processos_fluxos")
    .insert({
      titulo: input.titulo.trim(),
      descricao: input.descricao.trim(),
      categoria_ou_area: input.categoria_ou_area,
      is_padrao: false,
      etapas: renumerarEtapas(input.etapas),
      criado_por_id: input.criado_por_id,
      criado_por_nome: input.criado_por_nome,
    })
    .select("*")
    .single();

  if (error || !data) {
    if (isTabelaAusenteError(error?.message, error?.code)) {
      throw new Error(
        "A tabela processos_fluxos ainda não existe no Supabase. Execute o script SQL no SQL Editor primeiro."
      );
    }
    throw new Error(
      error?.message ?? "Não foi possível criar o fluxo de processo."
    );
  }

  const salvo = data as ProcessoFluxo;
  return {
    ...salvo,
    etapas: renumerarEtapas(Array.isArray(salvo.etapas) ? salvo.etapas : []),
  };
}

export async function atualizarFluxoProcesso(
  fluxo: ProcessoFluxo
): Promise<ProcessoFluxo> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("processos_fluxos")
    .update({
      titulo: fluxo.titulo,
      descricao: fluxo.descricao,
      categoria_ou_area: fluxo.categoria_ou_area,
      etapas: renumerarEtapas(fluxo.etapas),
      updated_at: new Date().toISOString(),
    })
    .eq("id", fluxo.id)
    .select("*")
    .single();

  if (error || !data) {
    if (isTabelaAusenteError(error?.message, error?.code)) {
      throw new Error(
        "A tabela processos_fluxos ainda não existe no Supabase. Execute o script SQL no SQL Editor primeiro."
      );
    }
    throw new Error(
      error?.message ?? "Não foi possível salvar as alterações do fluxo."
    );
  }

  const atualizado = data as ProcessoFluxo;
  return {
    ...atualizado,
    etapas: renumerarEtapas(
      Array.isArray(atualizado.etapas) ? atualizado.etapas : []
    ),
  };
}

export async function excluirFluxoProcesso(id: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from("processos_fluxos")
    .delete()
    .eq("id", id)
    .eq("is_padrao", false);

  if (error) {
    throw new Error(error.message);
  }
}

export async function restaurarFluxoPadraoProcesso(
  fluxoPadraoId: string
): Promise<ProcessoFluxo> {
  const supabase = createClient();
  const etapasOriginais = ETAPAS_PADRAO_OS.map((e) => ({
    ...e,
    checklist: e.checklist.map((c) => ({ ...c })),
  }));

  const { data, error } = await supabase
    .from("processos_fluxos")
    .update({
      titulo: FLUXO_PADRAO_PREVIEW.titulo,
      descricao: FLUXO_PADRAO_PREVIEW.descricao,
      categoria_ou_area: FLUXO_PADRAO_PREVIEW.categoria_ou_area,
      etapas: etapasOriginais,
      updated_at: new Date().toISOString(),
    })
    .eq("id", fluxoPadraoId)
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(
      error?.message ?? "Não foi possível restaurar o fluxo padrão."
    );
  }

  return data as ProcessoFluxo;
}

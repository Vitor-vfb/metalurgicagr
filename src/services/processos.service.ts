import { createClient } from "@/lib/supabase/client";
import type { EtapaProcessoItem, ProcessoFluxo } from "@/types/database";

const LOCAL_STORAGE_KEY = "gr_processos_fluxos_v1";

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

export const FLUXO_PADRAO_OS: ProcessoFluxo = {
  id: "fluxo-padrao-os",
  titulo: "Fluxo Padrão de OS (Pedido à Entrega)",
  descricao:
    "O caminho completo do serviço na fábrica, do pedido à entrega — com marcos de entrada, checklist de conferência e saída.",
  categoria_ou_area: "Geral / Ponta a Ponta",
  is_padrao: true,
  etapas: ETAPAS_PADRAO_OS,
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

function readLocalFluxos(): ProcessoFluxo[] {
  if (typeof window === "undefined") return [FLUXO_PADRAO_OS];
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [FLUXO_PADRAO_OS];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [FLUXO_PADRAO_OS];
    }
    const hasPadrao = parsed.some((f: ProcessoFluxo) => f.is_padrao);
    return hasPadrao ? parsed : [FLUXO_PADRAO_OS, ...parsed];
  } catch {
    return [FLUXO_PADRAO_OS];
  }
}

function writeLocalFluxos(fluxos: ProcessoFluxo[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(fluxos));
  } catch {
    // Ignora erro de storage
  }
}

export async function listarFluxosProcessos(): Promise<{
  fluxos: ProcessoFluxo[];
  areasOpcoes: string[];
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

  try {
    const { data, error } = await supabase
      .from("processos_fluxos")
      .select("*")
      .order("is_padrao", { ascending: false })
      .order("updated_at", { ascending: false });

    if (!error && data && data.length > 0) {
      const normalized = (data as ProcessoFluxo[]).map((f) => ({
        ...f,
        etapas: renumerarEtapas(Array.isArray(f.etapas) ? f.etapas : []),
      }));
      const hasPadrao = normalized.some((f) => f.is_padrao);
      const finalLista = hasPadrao
        ? normalized
        : [FLUXO_PADRAO_OS, ...normalized];
      writeLocalFluxos(finalLista);
      return { fluxos: finalLista, areasOpcoes };
    }
  } catch {
    // Fallback automático para localStorage
  }

  const locais = readLocalFluxos().map((f) => ({
    ...f,
    etapas: renumerarEtapas(Array.isArray(f.etapas) ? f.etapas : []),
  }));
  writeLocalFluxos(locais);
  return { fluxos: locais, areasOpcoes };
}

export async function salvarFluxoProcesso(
  fluxo: ProcessoFluxo
): Promise<ProcessoFluxo> {
  const agora = new Date().toISOString();
  const payload: ProcessoFluxo = {
    ...fluxo,
    etapas: renumerarEtapas(fluxo.etapas),
    updated_at: agora,
  };

  // Atualiza cache local imediatamente
  const locais = readLocalFluxos();
  const existe = locais.some((f) => f.id === payload.id);
  const proximosLocais = existe
    ? locais.map((f) => (f.id === payload.id ? payload : f))
    : [locais[0], payload, ...locais.slice(1)].filter(Boolean);
  writeLocalFluxos(proximosLocais);

  // Tenta persistir no Supabase (silencioso caso tabela ainda não exista)
  try {
    const supabase = createClient();
    await supabase.from("processos_fluxos").upsert(payload, {
      onConflict: "id",
    });
  } catch {
    // Fallback local já garantido
  }

  return payload;
}

export async function excluirFluxoProcesso(id: string): Promise<void> {
  if (id === FLUXO_PADRAO_OS.id) return;

  const locais = readLocalFluxos().filter(
    (f) => f.id !== id || f.is_padrao
  );
  writeLocalFluxos(locais);

  try {
    const supabase = createClient();
    await supabase.from("processos_fluxos").delete().eq("id", id);
  } catch {
    // Fallback local já garantido
  }
}

export async function restaurarFluxoPadraoProcesso(): Promise<ProcessoFluxo> {
  const restaurado: ProcessoFluxo = {
    ...FLUXO_PADRAO_OS,
    etapas: ETAPAS_PADRAO_OS.map((e) => ({
      ...e,
      checklist: e.checklist.map((c) => ({ ...c })),
    })),
    updated_at: new Date().toISOString(),
  };

  return salvarFluxoProcesso(restaurado);
}

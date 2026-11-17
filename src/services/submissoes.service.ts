import { createClient } from "@/lib/supabase/client";
import type {
  AcaoKanban,
  Area,
  Database,
  EtapaKanban,
  PerfilUsuario,
  StatusSubmissao,
  Submissao,
  TipoFormulario,
} from "@/types/database";

export async function carregarContextoSubmissao(
  perfilContext: PerfilUsuario | null
): Promise<{
  areasAtivas: Area[];
  autorId: string | null;
  nomeIdentificado: string;
  contatoIdentificado: string;
}> {
  const supabase = createClient();

  const { data: areasData } = await supabase
    .from("areas")
    .select("*")
    .eq("ativa", true)
    .order("nome", { ascending: true });

  const areasAtivas = areasData ?? [];

  if (perfilContext) {
    return {
      areasAtivas,
      autorId: perfilContext.id,
      nomeIdentificado: perfilContext.nome,
      contatoIdentificado: perfilContext.email,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: perfil } = await supabase
      .from("usuarios")
      .select("nome, email")
      .eq("id", user.id)
      .limit(1)
      .maybeSingle();

    return {
      areasAtivas,
      autorId: user.id,
      nomeIdentificado: perfil?.nome ?? "",
      contatoIdentificado: perfil?.email ?? user.email ?? "",
    };
  }

  return {
    areasAtivas,
    autorId: null,
    nomeIdentificado: "",
    contatoIdentificado: "",
  };
}

export async function criarSubmissao(
  payload: Database["public"]["Tables"]["submissoes"]["Insert"]
): Promise<{ codigo: number }> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("submissoes")
    .insert(payload)
    .select("codigo")
    .single();

  if (error || !data) {
    throw new Error(
      error?.message ?? "Não foi possível registrar a proposta."
    );
  }

  return data;
}

export interface AcaoResumo {
  id: string;
  codigo: number;
  titulo: string;
  status: string;
}

export async function listarSubmissoesPorAutor(autorId: string): Promise<{
  submissoes: Submissao[];
  areasMap: Record<string, string>;
  acoesMap: Record<string, AcaoResumo>;
}> {
  const supabase = createClient();
  const [{ data: subData, error }, { data: areasData }] = await Promise.all([
    supabase
      .from("submissoes")
      .select("*")
      .eq("autor_id", autorId)
      .order("created_at", { ascending: false }),
    supabase.from("areas").select("id, nome"),
  ]);

  if (error) {
    throw new Error(error.message);
  }

  const areasMap: Record<string, string> = {};
  (areasData ?? []).forEach((a: Pick<Area, "id" | "nome">) => {
    areasMap[a.id] = a.nome;
  });

  const submissoes = subData ?? [];
  const acaoIds = Array.from(
    new Set(
      submissoes
        .map((s) => s.acao_id)
        .filter((id): id is string => Boolean(id))
    )
  );

  const acoesMap: Record<string, AcaoResumo> = {};
  if (acaoIds.length > 0) {
    const { data: acoesData } = await supabase
      .from("acoes_kanban")
      .select("id, codigo, titulo, status")
      .in("id", acaoIds);

    (acoesData ?? []).forEach((a: AcaoResumo) => {
      acoesMap[a.id] = a;
    });
  }

  return {
    submissoes,
    areasMap,
    acoesMap,
  };
}

export interface ProtocoloPublicoResult {
  codigo: number;
  tipo: TipoFormulario;
  status: StatusSubmissao;
  created_at: string;
  area_nome: string | null;
}

export async function consultarProtocoloPublico(
  codigoNumero: number
): Promise<ProtocoloPublicoResult | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("submissoes")
    .select("codigo, tipo, status, created_at, area_destino_id")
    .eq("codigo", codigoNumero)
    .limit(1)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  let areaNome: string | null = null;
  if (data.area_destino_id) {
    const { data: areaData } = await supabase
      .from("areas")
      .select("nome")
      .eq("id", data.area_destino_id)
      .limit(1)
      .maybeSingle();
    areaNome = areaData?.nome ?? null;
  }

  return {
    codigo: data.codigo,
    tipo: data.tipo,
    status: data.status,
    created_at: data.created_at,
    area_nome: areaNome,
  };
}

export async function listarMinhasPendenciasKanban(
  perfil: Pick<PerfilUsuario, "id" | "nome">
): Promise<{
  pendencias: AcaoKanban[];
  etapasMap: Record<string, EtapaKanban>;
}> {
  const supabase = createClient();

  const [{ data: acoesData }, { data: etapasData }] = await Promise.all([
    supabase
      .from("acoes_kanban")
      .select("*")
      .order("prazo", { ascending: true, nullsFirst: false }),
    supabase
      .from("etapas_kanban")
      .select("*")
      .order("ordem", { ascending: true }),
  ]);

  const etapasMap: Record<string, EtapaKanban> = {};
  (etapasData ?? []).forEach((e: EtapaKanban) => {
    etapasMap[e.slug] = e;
  });

  const nomeLower = perfil.nome.trim().toLowerCase();

  const pendencias = (acoesData ?? [])
    .filter((acao: AcaoKanban) => {
      const etapa = etapasMap[acao.status];
      const tipoFinal =
        etapa?.tipo_final ??
        (acao.status === "concluido"
          ? "concluido"
          : acao.status === "recusado"
          ? "recusado"
          : null);

      if (
        tipoFinal === "concluido" ||
        tipoFinal === "recusado" ||
        acao.status === "concluido" ||
        acao.status === "recusado"
      ) {
        return false;
      }

      if (acao.responsavel_id === perfil.id) return true;

      if (nomeLower.length >= 3) {
        const quem = String(
          acao.plano_5w2h?.quem ?? acao.plano_5w2h?.who ?? ""
        ).toLowerCase();
        if (quem.includes(nomeLower)) return true;
      }

      return false;
    })
    .sort((a: AcaoKanban, b: AcaoKanban) => {
      if (!a.prazo && !b.prazo) return b.codigo - a.codigo;
      if (!a.prazo) return 1;
      if (!b.prazo) return -1;
      return a.prazo.localeCompare(b.prazo);
    });

  return { pendencias, etapasMap };
}

export async function listarDadosMeuPainel(
  perfil: Pick<PerfilUsuario, "id" | "nome" | "area_id">
): Promise<{
  submissoesPessoais: Submissao[];
  relatosArea: Submissao[];
  pendenciasPessoais: AcaoKanban[];
  acoesArea: AcaoKanban[];
  areasMap: Record<string, string>;
  acoesMap: Record<string, AcaoResumo>;
  etapasMap: Record<string, EtapaKanban>;
}> {
  const supabase = createClient();

  const subQuery = perfil.area_id
    ? supabase
        .from("submissoes")
        .select("*")
        .or(`autor_id.eq.${perfil.id},area_destino_id.eq.${perfil.area_id}`)
        .order("created_at", { ascending: false })
    : supabase
        .from("submissoes")
        .select("*")
        .eq("autor_id", perfil.id)
        .order("created_at", { ascending: false });

  const [
    { data: subData },
    { data: areasData },
    { data: acoesData },
    { data: etapasData },
  ] = await Promise.all([
    subQuery,
    supabase.from("areas").select("id, nome"),
    supabase
      .from("acoes_kanban")
      .select("*")
      .order("prazo", { ascending: true, nullsFirst: false }),
    supabase
      .from("etapas_kanban")
      .select("*")
      .order("ordem", { ascending: true }),
  ]);

  const areasMap: Record<string, string> = {};
  (areasData ?? []).forEach((a: Pick<Area, "id" | "nome">) => {
    areasMap[a.id] = a.nome;
  });

  const etapasMap: Record<string, EtapaKanban> = {};
  (etapasData ?? []).forEach((e: EtapaKanban) => {
    etapasMap[e.slug] = e;
  });

  const acoesMap: Record<string, AcaoResumo> = {};
  (acoesData ?? []).forEach((a: AcaoKanban) => {
    acoesMap[a.id] = {
      id: a.id,
      codigo: a.codigo,
      titulo: a.titulo,
      status: a.status,
    };
  });

  const todasSubmissoes = (subData ?? []) as Submissao[];
  const submissoesPessoais = todasSubmissoes.filter(
    (s) => s.autor_id === perfil.id
  );
  const relatosArea = perfil.area_id
    ? todasSubmissoes.filter((s) => s.area_destino_id === perfil.area_id)
    : [];

  const nomeLower = perfil.nome.trim().toLowerCase();

  const isAcaoEmAberto = (acao: AcaoKanban): boolean => {
    const etapa = etapasMap[acao.status];
    const tipoFinal =
      etapa?.tipo_final ??
      (acao.status === "concluido"
        ? "concluido"
        : acao.status === "recusado"
        ? "recusado"
        : null);

    return (
      tipoFinal !== "concluido" &&
      tipoFinal !== "recusado" &&
      acao.status !== "concluido" &&
      acao.status !== "recusado"
    );
  };

  const sortPorPrazo = (a: AcaoKanban, b: AcaoKanban): number => {
    if (!a.prazo && !b.prazo) return b.codigo - a.codigo;
    if (!a.prazo) return 1;
    if (!b.prazo) return -1;
    return a.prazo.localeCompare(b.prazo);
  };

  const acoesAbertas = ((acoesData ?? []) as AcaoKanban[]).filter(
    isAcaoEmAberto
  );

  const pendenciasPessoais = acoesAbertas
    .filter((acao) => {
      if (acao.responsavel_id === perfil.id) return true;
      if (nomeLower.length >= 3) {
        const quem = String(
          acao.plano_5w2h?.quem ?? acao.plano_5w2h?.who ?? ""
        ).toLowerCase();
        if (quem.includes(nomeLower)) return true;
      }
      return false;
    })
    .sort(sortPorPrazo);

  const acoesArea = perfil.area_id
    ? acoesAbertas
        .filter((acao) => acao.area_responsavel_id === perfil.area_id)
        .sort(sortPorPrazo)
    : [];

  return {
    submissoesPessoais,
    relatosArea,
    pendenciasPessoais,
    acoesArea,
    areasMap,
    acoesMap,
    etapasMap,
  };
}

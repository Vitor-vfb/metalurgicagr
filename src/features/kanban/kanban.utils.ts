import type {
  AcaoKanban,
  EtapaKanban,
  ModeloPriorizacao,
  ParecerTecnico,
  Plano5W2H,
  StatusAcaoKanban,
  TipoAcaoKanban,
  TipoFinalEtapaKanban,
} from "@/types/database";

export type ModalTab = "detalhes_gut" | "plano_5w2h" | "parecer_relatos";
export type GutFiltro = "todas" | "critica" | "media" | "baixa";

export interface ValidationResult {
  valid: boolean;
  missingFields: string[];
  targetTab: ModalTab;
  message: string;
}

export const CORES_ETAPA = [
  { label: "Grafite", value: "#292D30" },
  { label: "Âmbar", value: "#D49A42" },
  { label: "Verde Acinzentado", value: "#526B60" },
  { label: "Vermelho", value: "#C64B45" },
];

export function formatCodigoAcao(codigo: number): string {
  return `A-${String(codigo).padStart(2, "0")}`;
}

export function calculateGutScore(
  g: number | null,
  u: number | null,
  t: number | null
): number | null {
  if (!g || !u || !t) return null;
  return g * u * t;
}

export function getGutScore(acao: AcaoKanban): number | null {
  if (acao.gut_score !== null && acao.gut_score > 0) return acao.gut_score;
  if (acao.gut_gravidade && acao.gut_urgencia && acao.gut_tendencia) {
    return acao.gut_gravidade * acao.gut_urgencia * acao.gut_tendencia;
  }
  return null;
}

export function getGutBadgeConfig(score: number | null): {
  label: string;
  className: string;
  prioridadeTexto: string;
} {
  if (score === null || score <= 0) {
    return {
      label: "Sem GUT",
      className: "bg-fundo text-grafite-muted border-borda",
      prioridadeTexto: "Não avaliado",
    };
  }
  if (score <= 26) {
    return {
      label: `GUT ${score}`,
      className: "bg-primaria text-white border-primaria",
      prioridadeTexto: "Prioridade Baixa (1 a 26)",
    };
  }
  if (score <= 63) {
    return {
      label: `GUT ${score}`,
      className: "bg-alerta text-white border-alerta",
      prioridadeTexto: "Prioridade Média (27 a 63)",
    };
  }
  return {
    label: `GUT ${score}`,
    className: "bg-critico text-white border-critico",
    prioridadeTexto: "Prioridade Crítica (64 a 125)",
  };
}

export const getGutBadge = getGutBadgeConfig;

export function calculateImpactoEsforcoScore(
  impacto: number | null | undefined,
  esforco: number | null | undefined
): number | null {
  if (!impacto || !esforco) return null;
  return impacto * (6 - esforco);
}

export function getImpactoEsforcoBadgeConfig(
  impacto: number | null | undefined,
  esforco: number | null | undefined
): {
  label: string;
  className: string;
  prioridadeTexto: string;
  quadrante: string;
  score: number | null;
} {
  if (!impacto || !esforco) {
    return {
      label: "Sem avaliação",
      className: "bg-fundo text-grafite-muted border-borda",
      prioridadeTexto: "Não avaliado",
      quadrante: "Não avaliado",
      score: null,
    };
  }

  const score = impacto * (6 - esforco);

  if (impacto >= 4 && esforco <= 2) {
    return {
      label: `Vitória Rápida · I${impacto}/E${esforco}`,
      className: "bg-emerald-600 text-white border-emerald-600",
      prioridadeTexto: `Vitória Rápida (${score}/25 pts)`,
      quadrante: "Vitória Rápida",
      score,
    };
  }

  if (impacto >= 4 && esforco >= 3) {
    return {
      label: `Estratégico · I${impacto}/E${esforco}`,
      className: "bg-amber-500 text-white border-amber-500",
      prioridadeTexto: `Projeto Estratégico (${score}/25 pts)`,
      quadrante: "Projeto Estratégico",
      score,
    };
  }

  if (impacto <= 3 && esforco <= 2) {
    return {
      label: `Incremental · I${impacto}/E${esforco}`,
      className: "bg-slate-600 text-white border-slate-600",
      prioridadeTexto: `Ganho Incremental (${score}/25 pts)`,
      quadrante: "Ganho Incremental",
      score,
    };
  }

  return {
    label: `Baixa · I${impacto}/E${esforco}`,
    className: "bg-gray-200 text-gray-700 border-gray-300",
    prioridadeTexto: `Baixa Atratividade (${score}/25 pts)`,
    quadrante: "Baixa Atratividade",
    score,
  };
}

export function getAcaoPriorizacao(acao: AcaoKanban): {
  modelo: ModeloPriorizacao;
  label: string;
  className: string;
  prioridadeTexto: string;
  score: number | null;
} {
  const plano = acao.plano_5w2h;
  const modelo = acao.modelo_priorizacao ?? plano?.modelo_priorizacao;
  const impacto = acao.impacto ?? plano?.impacto ?? null;
  const esforco = acao.esforco ?? plano?.esforco ?? null;
  const gutScore = getGutScore(acao);

  if (
    modelo === "impacto_esforco" ||
    (acao.tipo === "inovacao" && impacto && esforco && !gutScore)
  ) {
    const ieBadge = getImpactoEsforcoBadgeConfig(impacto, esforco);
    return {
      modelo: "impacto_esforco",
      label: ieBadge.label,
      className: ieBadge.className,
      prioridadeTexto: ieBadge.prioridadeTexto,
      score: ieBadge.score,
    };
  }

  const gutBadge = getGutBadgeConfig(gutScore);
  return {
    modelo: "gut",
    label: gutBadge.label,
    className: gutBadge.className,
    prioridadeTexto: gutBadge.prioridadeTexto,
    score: gutScore,
  };
}

export function matchesGutFiltro(
  score: number | null,
  filtro: GutFiltro
): boolean {
  if (filtro === "todas") return true;
  if (!score || score <= 0) return false;
  if (filtro === "critica") return score >= 64;
  if (filtro === "media") return score >= 27 && score <= 63;
  return score >= 1 && score <= 26;
}

export function isPrazoVencido(
  prazo: string | null,
  tipoFinal: TipoFinalEtapaKanban,
  statusSlug: string
): boolean {
  if (
    !prazo ||
    tipoFinal === "concluido" ||
    tipoFinal === "recusado" ||
    statusSlug === "concluido" ||
    statusSlug === "recusado"
  ) {
    return false;
  }
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const dataPrazo = new Date(`${prazo}T00:00:00`);
  return dataPrazo < hoje;
}

export function normalize5W2H(raw: Plano5W2H | null): {
  o_que: string;
  por_que: string;
  onde: string;
  quem: string;
  como: string;
  quanto: string;
  parecer_tecnico: ParecerTecnico | null;
  pontos_creditados: boolean;
  modelo_priorizacao?: ModeloPriorizacao;
  impacto: number | null;
  esforco: number | null;
  score_impacto_esforco: number | null;
} {
  return {
    o_que: String(raw?.o_que ?? raw?.what ?? "").trim(),
    por_que: String(raw?.por_que ?? raw?.why ?? "").trim(),
    onde: String(raw?.onde ?? raw?.where ?? "").trim(),
    quem: String(raw?.quem ?? raw?.who ?? "").trim(),
    como: String(raw?.como ?? raw?.how ?? "").trim(),
    quanto: String(raw?.quanto ?? raw?.how_much ?? "").trim(),
    parecer_tecnico: raw?.parecer_tecnico ?? null,
    pontos_creditados: Boolean(raw?.pontos_creditados),
    modelo_priorizacao: raw?.modelo_priorizacao,
    impacto: raw?.impacto ?? null,
    esforco: raw?.esforco ?? null,
    score_impacto_esforco: raw?.score_impacto_esforco ?? null,
  };
}

export function getBadgeStyleForColor(cor: string): string {
  switch (cor) {
    case "#526B60":
      return "bg-primaria-light text-primaria border-primaria/30";
    case "#D49A42":
      return "bg-alerta-light text-alerta border-alerta/30";
    case "#C64B45":
      return "bg-critico-light text-critico border-critico/30";
    default:
      return "bg-fundo text-grafite border-borda";
  }
}

export function resolveTipoFinalEtapa(
  slug: string,
  etapasMap: Record<string, EtapaKanban>
): TipoFinalEtapaKanban {
  const etapa = etapasMap[slug];
  if (etapa) return etapa.tipo_final;
  if (slug === "concluido") return "concluido";
  if (slug === "recusado") return "recusado";
  return null;
}

export function validateTransition(
  targetStatus: StatusAcaoKanban,
  etapasMap: Record<string, EtapaKanban>,
  draft: {
    tipo?: TipoAcaoKanban;
    modelo_priorizacao?: ModeloPriorizacao;
    responsavel_id: string | null;
    gut_gravidade: number | null;
    gut_urgencia: number | null;
    gut_tendencia: number | null;
    impacto?: number | null;
    esforco?: number | null;
    o_que: string;
    por_que: string;
    onde: string;
    quem: string;
    como: string;
    quanto: string;
    prazo: string | null;
    evidencia_conclusao: string | null;
    justificativa_recusa: string | null;
  }
): ValidationResult {
  const missing: string[] = [];
  const targetEtapa = etapasMap[targetStatus];
  const tipoFinal = resolveTipoFinalEtapa(targetStatus, etapasMap);
  const targetOrdem = targetEtapa?.ordem ?? 1;

  if (
    (targetStatus === "aprovado" ||
      targetOrdem >= 2 ||
      tipoFinal === "concluido") &&
    targetStatus !== "em_analise" &&
    tipoFinal !== "recusado" &&
    targetStatus !== "recusado"
  ) {
    if (!draft.responsavel_id) missing.push("responsavel_id");

    const gutPreenchido = Boolean(
      draft.gut_gravidade && draft.gut_urgencia && draft.gut_tendencia
    );
    const iePreenchido = Boolean(draft.impacto && draft.esforco);

    if (draft.tipo === "inovacao") {
      if (!gutPreenchido && !iePreenchido) {
        if (draft.modelo_priorizacao === "gut") {
          if (!draft.gut_gravidade) missing.push("gut_gravidade");
          if (!draft.gut_urgencia) missing.push("gut_urgencia");
          if (!draft.gut_tendencia) missing.push("gut_tendencia");
        } else {
          if (!draft.impacto) missing.push("impacto");
          if (!draft.esforco) missing.push("esforco");
        }
      }
    } else {
      if (!draft.gut_gravidade) missing.push("gut_gravidade");
      if (!draft.gut_urgencia) missing.push("gut_urgencia");
      if (!draft.gut_tendencia) missing.push("gut_tendencia");
    }

    if (missing.length > 0) {
      return {
        valid: false,
        missingFields: missing,
        targetTab: "detalhes_gut",
        message:
          draft.tipo === "inovacao"
            ? "Para avançar esta ação, defina o Responsável pela Execução e preencha Impacto e Esforço (ou as 3 notas da Matriz GUT)."
            : "Para avançar esta ação, defina o Responsável pela Execução e preencha as 3 notas da Matriz GUT (Gravidade, Urgência e Tendência).",
      };
    }
  }

  if (
    (targetStatus === "em_execucao" ||
      targetStatus === "em_verificacao" ||
      targetOrdem >= 3 ||
      tipoFinal === "concluido") &&
    targetStatus !== "em_analise" &&
    targetStatus !== "aprovado" &&
    tipoFinal !== "recusado" &&
    targetStatus !== "recusado"
  ) {
    if (!draft.o_que.trim()) missing.push("o_que");
    if (!draft.por_que.trim()) missing.push("por_que");
    if (!draft.onde.trim()) missing.push("onde");
    if (!draft.quem.trim()) missing.push("quem");
    if (!draft.como.trim()) missing.push("como");
    if (!draft.quanto.trim()) missing.push("quanto");
    if (!draft.prazo) missing.push("prazo");

    if (missing.length > 0) {
      return {
        valid: false,
        missingFields: missing,
        targetTab: "plano_5w2h",
        message:
          "Para avançar para execução/verificação, preencha todos os campos do Plano 5W2H e defina o Prazo de entrega.",
      };
    }
  }

  if (tipoFinal === "concluido") {
    if (!draft.evidencia_conclusao || !draft.evidencia_conclusao.trim()) {
      missing.push("evidencia_conclusao");
      return {
        valid: false,
        missingFields: missing,
        targetTab: "plano_5w2h",
        message:
          "Para concluir a ação, descreva a Evidência / Resultado Obtido.",
      };
    }
  }

  if (tipoFinal === "recusado") {
    if (!draft.justificativa_recusa || !draft.justificativa_recusa.trim()) {
      missing.push("justificativa_recusa");
      return {
        valid: false,
        missingFields: missing,
        targetTab: "plano_5w2h",
        message: "Para recusar a ação, informe a Justificativa de Recusa.",
      };
    }
  }

  return {
    valid: true,
    missingFields: [],
    targetTab: "detalhes_gut",
    message: "",
  };
}

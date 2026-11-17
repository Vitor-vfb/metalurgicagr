export type UserRole = "diretoria" | "gestor" | "colaborador";

export type TipoFormulario = "ideia" | "problema";

export type TipoCampoFormulario =
  | "texto_curto"
  | "texto_longo"
  | "selecao_unica"
  | "selecao_multipla"
  | "area_dinamica"
  | "identificacao_condicional"
  | "selecao"
  | "escala";

export type TipoAcaoKanban = "melhoria_processo" | "inovacao";

export type ModeloPriorizacao = "gut" | "impacto_esforco";

export type StatusEficacia =
  | "aguardando_verificacao"
  | "eficaz"
  | "necessita_ajuste";

export type StatusAcaoKanban = string;

export type TipoFinalEtapaKanban = "concluido" | "recusado" | null;

export type EtapaKanban = {
  id: string;
  slug: string;
  titulo: string;
  cor_topo: string;
  ordem: number;
  tipo_final: TipoFinalEtapaKanban;
  created_at: string;
  updated_at: string;
};

export type StatusSubmissao =
  | "sem_acao"
  | "em_andamento"
  | "solucionado"
  | "recusado";

export type Plano5W2H = {
  o_que?: string;
  por_que?: string;
  onde?: string;
  quando?: string;
  quem?: string;
  como?: string;
  quanto?: string;
  what?: string;
  why?: string;
  where?: string;
  when?: string;
  who?: string;
  how?: string;
  how_much?: string;
  parecer_tecnico?: ParecerTecnico | null;
  pontos_creditados?: boolean;
  modelo_priorizacao?: ModeloPriorizacao;
  impacto?: number | null;
  esforco?: number | null;
  score_impacto_esforco?: number | null;
  status_eficacia?: StatusEficacia;
  data_verificacao?: string | null;
  avaliador_eficacia_id?: string | null;
  avaliador_eficacia_nome?: string | null;
  parecer_eficacia?: string | null;
};

export type ParecerTecnico = {
  solicitado_em?: string;
  solicitante_id?: string;
  solicitante_nome?: string;
  area_parecer_id?: string;
  gestor_id?: string;
  gestor_nome?: string;
  pergunta?: string;
  resposta?: string;
  viavel?: boolean | null;
  respondido_em?: string;
};

export type ChecklistItemOS = {
  id: string;
  texto: string;
  obrigatorio?: boolean;
  concluido?: boolean;
};

export type EtapaProcessoItem = {
  id: string;
  numero: number;
  titulo: string;
  area_responsavel: string;
  marco_entrada: string;
  checklist: { id: string; texto: string }[];
  marco_saida: string;
  status_validacao: "validado" | "a_validar";
};

export type ProcessoFluxo = {
  id: string;
  titulo: string;
  descricao: string;
  categoria_ou_area: string;
  is_padrao: boolean;
  etapas: EtapaProcessoItem[];
  criado_por_id?: string | null;
  criado_por_nome: string | null;
  created_at: string;
  updated_at: string;
};

export type Area = {
  id: string;
  nome: string;
  ativa: boolean;
  created_at: string;
  updated_at: string;
};

export type Usuario = {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
  area_id: string | null;
  pontos_inovacao: number;
  created_at: string;
  updated_at: string;
};

export type UsuarioComArea = Usuario & {
  areas?: { nome: string } | { nome: string }[] | null;
  area?: Pick<Area, "id" | "nome"> | null;
};

export type PerfilUsuario = {
  id: string;
  nome: string;
  email: string;
  role: UserRole;
  area_id: string | null;
  area_nome?: string | null;
  areas?: { nome: string } | { nome: string }[] | null;
};

export type ConfiguracaoFormulario = {
  id: string;
  tipo_formulario: TipoFormulario;
  etapa: number;
  label: string;
  tipo_campo: TipoCampoFormulario;
  opcoes: string[] | null;
  placeholder: string | null;
  obrigatorio: boolean;
  ordem: number;
  ativo: boolean;
  created_at: string;
  updated_at: string;
};

export type AcaoKanban = {
  id: string;
  codigo: number;
  titulo: string;
  descricao: string | null;
  tipo: TipoAcaoKanban;
  status: StatusAcaoKanban;
  area_responsavel_id: string | null;
  responsavel_id: string | null;
  gut_gravidade: number | null;
  gut_urgencia: number | null;
  gut_tendencia: number | null;
  gut_score: number | null;
  modelo_priorizacao?: ModeloPriorizacao | null;
  impacto?: number | null;
  esforco?: number | null;
  score_impacto_esforco?: number | null;
  status_eficacia?: StatusEficacia | null;
  data_verificacao?: string | null;
  avaliador_eficacia_id?: string | null;
  avaliador_eficacia_nome?: string | null;
  parecer_eficacia?: string | null;
  plano_5w2h: Plano5W2H | null;
  prazo: string | null;
  justificativa_recusa: string | null;
  evidencia_conclusao: string | null;
  created_at: string;
  updated_at: string;
};

export type Submissao = {
  id: string;
  codigo: number;
  tipo: TipoFormulario;
  anonimo: boolean;
  nome_identificado: string | null;
  autor_id: string | null;
  area_destino_id: string | null;
  respostas_dinamicas: Record<string, unknown>;
  status: StatusSubmissao;
  acao_id: string | null;
  parecer_tecnico: ParecerTecnico | null;
  justificativa_recusa: string | null;
  analisado_fluxo: boolean;
  created_at: string;
  updated_at: string;
};

export type EtapaFluxoOS = {
  id: string;
  ordem: number;
  titulo: string;
  regra_entrada: string | null;
  checklist: ChecklistItemOS[];
  regra_saida: string | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      areas: {
        Row: Area;
        Insert: {
          id?: string;
          nome: string;
          ativa?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          nome?: string;
          ativa?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      usuarios: {
        Row: Usuario;
        Insert: {
          id: string;
          nome: string;
          email: string;
          role?: UserRole;
          area_id?: string | null;
          pontos_inovacao?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          nome?: string;
          email?: string;
          role?: UserRole;
          area_id?: string | null;
          pontos_inovacao?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      configuracao_formulario: {
        Row: ConfiguracaoFormulario;
        Insert: {
          id?: string;
          tipo_formulario: TipoFormulario;
          etapa?: number;
          label: string;
          tipo_campo: TipoCampoFormulario;
          opcoes?: string[] | null;
          placeholder?: string | null;
          obrigatorio?: boolean;
          ordem?: number;
          ativo?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tipo_formulario?: TipoFormulario;
          etapa?: number;
          label?: string;
          tipo_campo?: TipoCampoFormulario;
          opcoes?: string[] | null;
          placeholder?: string | null;
          obrigatorio?: boolean;
          ordem?: number;
          ativo?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      acoes_kanban: {
        Row: AcaoKanban;
        Insert: {
          id?: string;
          titulo: string;
          descricao?: string | null;
          tipo: TipoAcaoKanban;
          status?: StatusAcaoKanban;
          area_responsavel_id?: string | null;
          responsavel_id?: string | null;
          gut_gravidade?: number | null;
          gut_urgencia?: number | null;
          gut_tendencia?: number | null;
          plano_5w2h?: Plano5W2H | null;
          prazo?: string | null;
          justificativa_recusa?: string | null;
          evidencia_conclusao?: string | null;
          status_eficacia?: StatusEficacia | null;
          data_verificacao?: string | null;
          avaliador_eficacia_id?: string | null;
          avaliador_eficacia_nome?: string | null;
          parecer_eficacia?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          titulo?: string;
          descricao?: string | null;
          tipo?: TipoAcaoKanban;
          status?: StatusAcaoKanban;
          area_responsavel_id?: string | null;
          responsavel_id?: string | null;
          gut_gravidade?: number | null;
          gut_urgencia?: number | null;
          gut_tendencia?: number | null;
          plano_5w2h?: Plano5W2H | null;
          prazo?: string | null;
          justificativa_recusa?: string | null;
          evidencia_conclusao?: string | null;
          status_eficacia?: StatusEficacia | null;
          data_verificacao?: string | null;
          avaliador_eficacia_id?: string | null;
          avaliador_eficacia_nome?: string | null;
          parecer_eficacia?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      submissoes: {
        Row: Submissao;
        Insert: {
          id?: string;
          tipo: TipoFormulario;
          anonimo?: boolean;
          nome_identificado?: string | null;
          autor_id?: string | null;
          area_destino_id?: string | null;
          respostas_dinamicas?: Record<string, unknown>;
          status?: StatusSubmissao;
          acao_id?: string | null;
          parecer_tecnico?: ParecerTecnico | null;
          justificativa_recusa?: string | null;
          analisado_fluxo?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tipo?: TipoFormulario;
          anonimo?: boolean;
          nome_identificado?: string | null;
          autor_id?: string | null;
          area_destino_id?: string | null;
          respostas_dinamicas?: Record<string, unknown>;
          status?: StatusSubmissao;
          acao_id?: string | null;
          parecer_tecnico?: ParecerTecnico | null;
          justificativa_recusa?: string | null;
          analisado_fluxo?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      etapas_kanban: {
        Row: EtapaKanban;
        Insert: {
          id?: string;
          slug: string;
          titulo: string;
          cor_topo?: string;
          ordem?: number;
          tipo_final?: TipoFinalEtapaKanban;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          titulo?: string;
          cor_topo?: string;
          ordem?: number;
          tipo_final?: TipoFinalEtapaKanban;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      etapas_fluxo_os: {
        Row: EtapaFluxoOS;
        Insert: {
          id?: string;
          ordem: number;
          titulo: string;
          regra_entrada?: string | null;
          checklist?: ChecklistItemOS[];
          regra_saida?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          ordem?: number;
          titulo?: string;
          regra_entrada?: string | null;
          checklist?: ChecklistItemOS[];
          regra_saida?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      processos_fluxos: {
        Row: ProcessoFluxo;
        Insert: {
          id?: string;
          titulo: string;
          descricao?: string;
          categoria_ou_area?: string;
          is_padrao?: boolean;
          etapas?: EtapaProcessoItem[];
          criado_por_id?: string | null;
          criado_por_nome?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          titulo?: string;
          descricao?: string;
          categoria_ou_area?: string;
          is_padrao?: boolean;
          etapas?: EtapaProcessoItem[];
          criado_por_id?: string | null;
          criado_por_nome?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Check, AlertCircle } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { listarDadosPremiacao } from "@/services/premiacoes.service";
import type {
  AcaoKanban,
  Area,
  Submissao,
  Usuario,
} from "@/types/database";
import {
  PremiacoesRegras,
  PremiacoesHistorico,
  type RegrasPontuacao,
  type AcaoConcluidaHistoricoItem,
} from "@/features/premiacoes/PremiacoesRegras";
import {
  PremiacoesRanking,
  type RankingEntry,
  type ModoPeriodoRanking,
} from "@/features/premiacoes/PremiacoesRanking";

const STORAGE_KEY_REGRAS = "gr_inovacao_regras_premiacao";

const MESES_NOMES_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

function getMonthKey(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function PremiacoesPage() {
  const { isDiretoria } = useUser();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [submissoes, setSubmissoes] = useState<Submissao[]>([]);
  const [acoes, setAcoes] = useState<AcaoKanban[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);

  const [regras, setRegras] = useState<RegrasPontuacao>({
    pontosIdeiaEnviada: 2,
    pontosAcaoSolucionada: 10,
  });

  const hoje = new Date();
  const mesAtualKey = `${hoje.getFullYear()}-${String(
    hoje.getMonth() + 1
  ).padStart(2, "0")}`;
  const anoAtualStr = String(hoje.getFullYear());

  const [modoPeriodo, setModoPeriodo] = useState<ModoPeriodoRanking>("geral");
  const [mesSelecionado, setMesSelecionado] = useState<string>(mesAtualKey);
  const [anoSelecionado, setAnoSelecionado] = useState<string>(anoAtualStr);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_REGRAS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          typeof parsed.pontosIdeiaEnviada === "number" &&
          typeof parsed.pontosAcaoSolucionada === "number"
        ) {
          setRegras(parsed);
        }
      }
    } catch {
      // Fallback silencioso para padrões 2 e 10
    }
  }, []);

  const showFeedback = useCallback(
    (type: "success" | "error", message: string) => {
      setFeedback({ type, message });
      setTimeout(() => {
        setFeedback((prev) => (prev?.message === message ? null : prev));
      }, 3500);
    },
    []
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const dados = await listarDadosPremiacao();
      setUsuarios(dados.usuarios);
      setSubmissoes(dados.submissoes);
      setAcoes(dados.acoes);
      setAreas(dados.areas);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function handleSaveRegras(novasRegras: RegrasPontuacao) {
    setRegras(novasRegras);
    try {
      window.localStorage.setItem(
        STORAGE_KEY_REGRAS,
        JSON.stringify(novasRegras)
      );
    } catch {
      // Ignora erro de storage
    }
    showFeedback("success", "Regras de pontuação atualizadas com sucesso.");
  }

  const areasMap = useMemo(() => {
    const map: Record<string, string> = {};
    areas.forEach((a) => {
      map[a.id] = a.nome;
    });
    return map;
  }, [areas]);

  const usuariosMap = useMemo(() => {
    const map: Record<string, string> = {};
    usuarios.forEach((u) => {
      map[u.id] = u.nome;
    });
    return map;
  }, [usuarios]);

  const mesesDisponiveis = useMemo(() => {
    const keys = new Set<string>([mesAtualKey]);
    submissoes.forEach((s) => keys.add(getMonthKey(s.created_at)));
    acoes.forEach((a) => keys.add(getMonthKey(a.updated_at)));

    return Array.from(keys)
      .sort((a, b) => b.localeCompare(a))
      .map((key) => {
        const [ano, mes] = key.split("-");
        const mesIdx = Number(mes) - 1;
        return {
          value: key,
          label: `${MESES_NOMES_PT[mesIdx] ?? mes}/${ano}`,
        };
      });
  }, [submissoes, acoes, mesAtualKey]);

  const anosDisponiveis = useMemo(() => {
    const anos = new Set<string>([anoAtualStr]);
    submissoes.forEach((s) =>
      anos.add(String(new Date(s.created_at).getFullYear()))
    );
    acoes.forEach((a) =>
      anos.add(String(new Date(a.updated_at).getFullYear()))
    );
    return Array.from(anos).sort((a, b) => b.localeCompare(a));
  }, [submissoes, acoes, anoAtualStr]);

  const submissoesFiltradasRanking = useMemo(() => {
    if (modoPeriodo === "geral") return submissoes;
    return submissoes.filter((s) => {
      if (modoPeriodo === "mensal") {
        return getMonthKey(s.created_at) === mesSelecionado;
      }
      return String(new Date(s.created_at).getFullYear()) === anoSelecionado;
    });
  }, [submissoes, modoPeriodo, mesSelecionado, anoSelecionado]);

  const ranking = useMemo(() => {
    const map = new Map<string, RankingEntry>();

    usuarios.forEach((u) => {
      map.set(`user:${u.id}`, {
        key: `user:${u.id}`,
        usuarioId: u.id,
        nome: u.nome,
        setor: u.area_id ? areasMap[u.area_id] ?? "—" : "—",
        ideiasEnviadas: 0,
        problemasEnviados: 0,
        solucionados: 0,
        pontosTotal: 0,
      });
    });

    submissoesFiltradasRanking.forEach((s) => {
      if (s.anonimo) return;

      let entry: RankingEntry | undefined;

      if (s.autor_id && map.has(`user:${s.autor_id}`)) {
        entry = map.get(`user:${s.autor_id}`);
      } else if (s.nome_identificado && s.nome_identificado.trim()) {
        const nomeNorm = s.nome_identificado.trim().toLowerCase();
        const existingByName = Array.from(map.values()).find(
          (item) => item.nome.trim().toLowerCase() === nomeNorm
        );

        if (existingByName) {
          entry = existingByName;
        } else {
          const customKey = `nome:${nomeNorm}`;
          const setorOrigem =
            typeof s.respostas_dinamicas?._setor_origem === "string"
              ? s.respostas_dinamicas._setor_origem
              : s.area_destino_id
              ? areasMap[s.area_destino_id] ?? "—"
              : "—";

          entry = {
            key: customKey,
            usuarioId: null,
            nome: s.nome_identificado.trim(),
            setor: setorOrigem,
            ideiasEnviadas: 0,
            problemasEnviados: 0,
            solucionados: 0,
            pontosTotal: 0,
          };
          map.set(customKey, entry);
        }
      }

      if (!entry) return;

      if (s.tipo === "ideia") {
        entry.ideiasEnviadas += 1;
      } else {
        entry.problemasEnviados += 1;
      }

      if (s.status === "solucionado") {
        entry.solucionados += 1;
      }
    });

    return Array.from(map.values())
      .map((item) => ({
        ...item,
        pontosTotal:
          item.ideiasEnviadas * regras.pontosIdeiaEnviada +
          item.solucionados * regras.pontosAcaoSolucionada,
      }))
      .filter(
        (item) =>
          item.pontosTotal > 0 ||
          item.ideiasEnviadas > 0 ||
          item.problemasEnviados > 0
      )
      .sort((a, b) => {
        if (b.pontosTotal !== a.pontosTotal) {
          return b.pontosTotal - a.pontosTotal;
        }
        if (b.solucionados !== a.solucionados) {
          return b.solucionados - a.solucionados;
        }
        return b.ideiasEnviadas - a.ideiasEnviadas;
      });
  }, [usuarios, submissoesFiltradasRanking, areasMap, regras]);

  const totalIdeias = submissoes.filter((s) => s.tipo === "ideia").length;
  const acoesConcluidas = useMemo(
    () => acoes.filter((a) => a.status === "concluido"),
    [acoes]
  );

  const itensHistorico = useMemo<AcaoConcluidaHistoricoItem[]>(() => {
    return acoesConcluidas.map((acao) => {
      const relatosVinculados = submissoes.filter(
        (s) => s.acao_id === acao.id
      );
      const nomesUnicos = Array.from(
        new Set(
          relatosVinculados
            .filter((s) => !s.anonimo)
            .map((s) => {
              if (s.nome_identificado && s.nome_identificado.trim()) {
                return s.nome_identificado.trim();
              }
              if (s.autor_id && usuariosMap[s.autor_id]) {
                return usuariosMap[s.autor_id];
              }
              return null;
            })
            .filter((nome): nome is string => Boolean(nome))
        )
      );

      return {
        acao,
        idealizadores: nomesUnicos,
        responsavelSolucao: acao.responsavel_id
          ? usuariosMap[acao.responsavel_id] ?? null
          : null,
      };
    });
  }, [acoesConcluidas, submissoes, usuariosMap]);

  return (
    <div className="t-reveal w-full max-w-[1800px] mx-auto space-y-6">
      <PremiacoesRegras
        loading={loading}
        totalIdeias={totalIdeias}
        totalAcoesConcluidas={acoesConcluidas.length}
        totalPontuados={ranking.length}
        regras={regras}
        podeEditarRegras={isDiretoria}
        onSaveRegras={handleSaveRegras}
      />

      {feedback && (
        <div
          className={`flex items-center gap-2 px-4 py-2.5 rounded-md border text-xs font-medium ${
            feedback.type === "success"
              ? "bg-primaria-light text-primaria border-primaria/30"
              : "bg-critico-light text-critico border-critico/30"
          }`}
        >
          {feedback.type === "success" ? (
            <Check className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <PremiacoesRanking
        loading={loading}
        ranking={ranking}
        modoPeriodo={modoPeriodo}
        onChangeModoPeriodo={setModoPeriodo}
        mesSelecionado={mesSelecionado}
        onChangeMesSelecionado={setMesSelecionado}
        mesesDisponiveis={mesesDisponiveis}
        anoSelecionado={anoSelecionado}
        onChangeAnoSelecionado={setAnoSelecionado}
        anosDisponiveis={anosDisponiveis}
      />

      <PremiacoesHistorico
        itensHistorico={itensHistorico}
        mesesDisponiveis={mesesDisponiveis}
        anosDisponiveis={anosDisponiveis}
        mesAtualKey={mesAtualKey}
        anoAtualStr={anoAtualStr}
      />
    </div>
  );
}

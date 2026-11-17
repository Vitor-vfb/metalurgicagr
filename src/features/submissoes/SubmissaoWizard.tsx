"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Lightbulb,
  Wrench,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Send,
  Search,
  Loader2,
} from "lucide-react";
import { getPerguntasPadrao } from "@/lib/formularios-padrao";
import { useOptionalUser } from "@/contexts/UserContext";
import {
  carregarContextoSubmissao,
  criarSubmissao,
} from "@/services/submissoes.service";
import type { Area, TipoFormulario } from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EtapaPerguntasDinamicas } from "./EtapaPerguntasDinamicas";
import {
  EtapaIdentificacaoArea,
  NAO_SEI_AREA_VALUE,
  ProtocoloSucessoCard,
} from "./EtapaIdentificacaoArea";

const ETAPA_TITULOS: Record<TipoFormulario, Record<number, string>> = {
  problema: {
    1: "Contexto da Proposta",
    2: "Diagnóstico e Impacto",
    3: "Direcionamento e Identificação",
  },
  ideia: {
    1: "Apresentação da Ideia",
    2: "Benefícios e Viabilidade",
    3: "Direcionamento, Participação e Identificação",
  },
};

interface SubmissaoWizardProps {
  theme?: "light" | "dark";
}

export function SubmissaoWizard({ theme = "light" }: SubmissaoWizardProps) {
  const perfilContext = useOptionalUser();
  const [programaSelecionado, setProgramaSelecionado] =
    useState<TipoFormulario | null>(null);
  const [ultimoTipo, setUltimoTipo] = useState<TipoFormulario | null>(null);
  const tipo: TipoFormulario = programaSelecionado ?? "problema";
  const [etapaAtualIndex, setEtapaAtualIndex] = useState(0);

  const [areasAtivas, setAreasAtivas] = useState<Area[]>([]);
  const [autorId, setAutorId] = useState<string | null>(
    perfilContext?.id ?? null
  );

  // Perguntas oficiais diretas
  const perguntas = useMemo(() => getPerguntasPadrao(tipo), [tipo]);

  // Respostas indexadas por pergunta.id
  const [respostas, setRespostas] = useState<Record<string, unknown>>({});

  // Campos de identificação condicional
  const [modoIdentificacao, setModoIdentificacao] = useState<
    "identificado" | "anonimo" | null
  >(null);
  const [nomeIdentificado, setNomeIdentificado] = useState(
    perfilContext?.nome ?? ""
  );
  const [areaColaborador, setAreaColaborador] = useState<string>(
    perfilContext?.area_id ?? ""
  );

  // Área dinâmica selecionada
  const [areaSelecionada, setAreaSelecionada] = useState<string>("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [protocoloGerado, setProtocoloGerado] = useState<number | null>(null);

  useEffect(() => {
    async function loadInitial() {
      const ctx = await carregarContextoSubmissao(perfilContext);
      setAreasAtivas(ctx.areasAtivas);
      setAutorId(ctx.autorId);
      if (ctx.nomeIdentificado) setNomeIdentificado(ctx.nomeIdentificado);
      if (
        perfilContext?.area_id &&
        ctx.areasAtivas.some((a) => a.id === perfilContext.area_id)
      ) {
        setAreaColaborador(perfilContext.area_id);
      }
    }

    loadInitial();
  }, [perfilContext]);

  // Agrupa perguntas por etapa
  const etapas = useMemo(() => {
    const map = new Map<number, typeof perguntas>();
    perguntas.forEach((p) => {
      const numEtapa = p.etapa ?? 1;
      if (!map.has(numEtapa)) {
        map.set(numEtapa, []);
      }
      map.get(numEtapa)!.push(p);
    });

    return Array.from(map.entries())
      .sort(([a], [b]) => a - b)
      .map(([numero, items]) => ({
        numero,
        titulo: ETAPA_TITULOS[tipo]?.[numero] ?? `Etapa ${numero}`,
        perguntas: items,
      }));
  }, [perguntas, tipo]);

  const totalEtapas = etapas.length;
  const etapaAtual = etapas[etapaAtualIndex] ?? null;

  function handleSelectPrograma(novoTipo: TipoFormulario) {
    if (ultimoTipo !== null && ultimoTipo !== novoTipo) {
      setRespostas({});
      setAreaSelecionada("");
      setModoIdentificacao(null);
    }
    setProgramaSelecionado(novoTipo);
    setUltimoTipo(novoTipo);
    setEtapaAtualIndex(0);
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleChangeValor(perguntaId: string, novoValor: unknown) {
    if (errorMsg) setErrorMsg(null);
    setRespostas((prev) => ({
      ...prev,
      [perguntaId]: novoValor,
    }));
  }

  function toggleMultiOption(perguntaId: string, opcao: string) {
    if (errorMsg) setErrorMsg(null);
    setRespostas((prev) => {
      const atual = Array.isArray(prev[perguntaId])
        ? (prev[perguntaId] as string[])
        : [];
      const existe = atual.includes(opcao);
      const proximo = existe
        ? atual.filter((item) => item !== opcao)
        : [...atual, opcao];
      return { ...prev, [perguntaId]: proximo };
    });
  }

  function validarEtapaAtual(): boolean {
    setErrorMsg(null);
    if (!etapaAtual) return true;

    for (const p of etapaAtual.perguntas) {
      if (p.tipo_campo === "area_dinamica") {
        if (p.obrigatorio && !areaSelecionada) {
          setErrorMsg(`Selecione uma resposta para: "${p.label}".`);
          return false;
        }
        continue;
      }

      if (p.tipo_campo === "identificacao_condicional") {
        if (p.obrigatorio && !modoIdentificacao) {
          setErrorMsg(`Selecione uma opção em: "${p.label}".`);
          return false;
        }
        if (modoIdentificacao === "identificado") {
          if (!nomeIdentificado.trim()) {
            setErrorMsg("Informe seu Nome Completo para se identificar.");
            return false;
          }
          if (!areaColaborador.trim()) {
            setErrorMsg("Selecione sua Área / Setor para se identificar.");
            return false;
          }
        }
        continue;
      }

      if (!p.obrigatorio) continue;

      const valor = respostas[p.id];
      if (p.tipo_campo === "selecao_multipla") {
        if (!Array.isArray(valor) || valor.length === 0) {
          setErrorMsg(`Selecione pelo menos uma opção em: "${p.label}".`);
          return false;
        }
      } else {
        if (
          valor === undefined ||
          valor === null ||
          String(valor).trim() === ""
        ) {
          setErrorMsg(`Preencha o campo obrigatório: "${p.label}".`);
          return false;
        }
      }
    }

    return true;
  }

  function handleNextStep() {
    if (!validarEtapaAtual()) return;
    if (etapaAtualIndex < totalEtapas - 1) {
      setEtapaAtualIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handlePrevStep() {
    setErrorMsg(null);
    if (etapaAtualIndex > 0) {
      setEtapaAtualIndex((prev) => prev - 1);
    } else {
      setProgramaSelecionado(null);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (etapaAtualIndex !== totalEtapas - 1) return;
    if (!validarEtapaAtual()) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const respostasJson: Record<string, unknown> = {};

      perguntas.forEach((p) => {
        if (p.tipo_campo === "area_dinamica") {
          if (areaSelecionada === NAO_SEI_AREA_VALUE) {
            respostasJson[p.label] = "Não sei / Preciso de orientação";
          } else if (areaSelecionada) {
            const areaObj = areasAtivas.find((a) => a.id === areaSelecionada);
            respostasJson[p.label] = areaObj?.nome ?? areaSelecionada;
          }
          return;
        }

        if (p.tipo_campo === "identificacao_condicional") {
          respostasJson[p.label] =
            modoIdentificacao === "identificado"
              ? "Sim, quero me identificar"
              : "Não, prefiro enviar anonimamente";
          return;
        }

        const val = respostas[p.id];
        if (Array.isArray(val) && val.length > 0) {
          respostasJson[p.label] = val.join(", ");
        } else if (
          val !== undefined &&
          val !== null &&
          String(val).trim() !== ""
        ) {
          respostasJson[p.label] = val;
        }
      });

      const isAnonimo = modoIdentificacao !== "identificado";
      if (!isAnonimo && areaColaborador.trim()) {
        const areaColabObj = areasAtivas.find((a) => a.id === areaColaborador);
        respostasJson["Área / Setor do Colaborador"] =
          areaColabObj?.nome ?? areaColaborador.trim();
      }

      const areaDestinoIdFinal =
        areaSelecionada && areaSelecionada !== NAO_SEI_AREA_VALUE
          ? areaSelecionada
          : null;

      const [inserted] = await Promise.all([
        criarSubmissao({
          tipo,
          anonimo: isAnonimo,
          nome_identificado: isAnonimo ? null : nomeIdentificado.trim(),
          autor_id: isAnonimo ? null : autorId,
          area_destino_id: areaDestinoIdFinal,
          respostas_dinamicas: respostasJson,
          status: "sem_acao",
        }),
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);

      setProtocoloGerado(inserted.codigo);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Não foi possível registrar a proposta."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setProtocoloGerado(null);
    setProgramaSelecionado(null);
    setUltimoTipo(null);
    setEtapaAtualIndex(0);
    setRespostas({});
    setAreaSelecionada("");
    setModoIdentificacao(null);
    setErrorMsg(null);
  }

  const { totalObrigatorias, obrigatoriasRespondidas } = useMemo(() => {
    const obrigatorias = perguntas.filter((p) => p.obrigatorio && p.ativo);
    let total = 0;
    let respondidas = 0;

    for (const p of obrigatorias) {
      if (p.tipo_campo === "area_dinamica") {
        total += 1;
        if (areaSelecionada) respondidas += 1;
        continue;
      }

      if (p.tipo_campo === "identificacao_condicional") {
        total += 1;
        if (modoIdentificacao === "anonimo") {
          respondidas += 1;
        } else if (modoIdentificacao === "identificado") {
          respondidas += 1;
          total += 2;
          if (nomeIdentificado.trim() !== "") respondidas += 1;
          if (areaColaborador.trim() !== "") respondidas += 1;
        }
        continue;
      }

      total += 1;
      const val = respostas[p.id];
      if (p.tipo_campo === "selecao_multipla") {
        if (Array.isArray(val) && val.length > 0) respondidas += 1;
      } else if (
        val !== undefined &&
        val !== null &&
        String(val).trim() !== ""
      ) {
        respondidas += 1;
      }
    }

    return { totalObrigatorias: total, obrigatoriasRespondidas: respondidas };
  }, [
    perguntas,
    respostas,
    areaSelecionada,
    modoIdentificacao,
    nomeIdentificado,
    areaColaborador,
  ]);

  const progressoPercent =
    totalObrigatorias > 0
      ? Math.round((obrigatoriasRespondidas / totalObrigatorias) * 100)
      : 0;

  if (protocoloGerado !== null) {
    return (
      <ProtocoloSucessoCard
        protocoloGerado={protocoloGerado}
        onReset={handleReset}
      />
    );
  }

  if (submitting) {
    return (
      <Card padding="lg" className="text-center py-14 space-y-4 t-reveal">
        <div className="w-12 h-12 rounded-full bg-[#526B60]/10 text-[#526B60] flex items-center justify-center mx-auto">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <div className="space-y-1">
          <p className="text-base font-bold text-[#292D30]">
            Registrando sua contribuição...
          </p>
          <p className="text-xs text-gray-500">
            Gerando seu número de protocolo.
          </p>
        </div>
      </Card>
    );
  }

  // Tela Inicial de Escolha do Programa (Etapa 0)
  if (programaSelecionado === null) {
    const isDark = theme === "dark";

    return (
      <div className="space-y-6 t-reveal">
        <div className="text-center space-y-1.5">
          <h2
            className={
              isDark
                ? "text-2xl font-bold text-white"
                : "text-2xl font-extrabold text-[#292D30]"
            }
          >
            Como você gostaria de contribuir hoje?
          </h2>
          <p className={`text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>
            Selecione um dos programas abaixo para iniciar o envio da sua
            contribuição.
          </p>
        </div>

        {/* 2 Cards principais lado a lado */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleSelectPrograma("problema")}
            className={`group flex flex-col justify-between p-6 rounded-2xl bg-white text-left cursor-pointer hover:bg-gradient-to-br hover:from-[#526B60] hover:via-[#3E534A] hover:to-[#24282B] hover:border-[#6E8D7F] transition-all duration-300 ${
              isDark
                ? "border border-white/10 shadow-lg"
                : "border border-gray-300/85 shadow-sm hover:shadow-md"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#526B60]/10 text-[#526B60] group-hover:bg-white/15 group-hover:text-white transition-colors duration-300 shrink-0">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <p className="text-lg font-bold text-[#292D30] group-hover:text-white transition-colors duration-300 leading-snug">
                  Programa de Propostas de Melhorias
                </p>
                <p className="text-sm text-gray-600 group-hover:text-gray-200 transition-colors duration-300 leading-relaxed mt-1.5">
                  Identificação de problemas existentes, dificuldades
                  operacionais, desperdícios e melhorias nas atividades atuais.
                </p>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-gray-100 group-hover:border-white/20 flex items-center justify-end text-xs font-semibold text-[#526B60] group-hover:text-white transition-colors duration-300">
              <span className="inline-flex items-center group-hover:translate-x-0.5 transition-transform duration-300">
                Selecionar programa
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleSelectPrograma("ideia")}
            className={`group flex flex-col justify-between p-6 rounded-2xl bg-white text-left cursor-pointer hover:bg-gradient-to-br hover:from-[#526B60] hover:via-[#3E534A] hover:to-[#24282B] hover:border-[#6E8D7F] transition-all duration-300 ${
              isDark
                ? "border border-white/10 shadow-lg"
                : "border border-gray-300/85 shadow-sm hover:shadow-md"
            }`}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#526B60]/10 text-[#526B60] group-hover:bg-white/15 group-hover:text-white transition-colors duration-300 shrink-0">
                <Lightbulb className="w-6 h-6" />
              </div>
              <div>
                <p className="text-lg font-bold text-[#292D30] group-hover:text-white transition-colors duration-300 leading-snug">
                  Programa de Inovação
                </p>
                <p className="text-sm text-gray-600 group-hover:text-gray-200 transition-colors duration-300 leading-relaxed mt-1.5">
                  Ideias para novas oportunidades, produtos, serviços e novas
                  formas de trabalhar.
                </p>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-gray-100 group-hover:border-white/20 flex items-center justify-end text-xs font-semibold text-[#526B60] group-hover:text-white transition-colors duration-300">
              <span className="inline-flex items-center group-hover:translate-x-0.5 transition-transform duration-300">
                Selecionar programa
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </span>
            </div>
          </button>
        </div>

        {/* Botão Consultar Protocolo na Tela Inicial */}
        <div className="flex justify-center pt-1">
          <Link
            href="/consultar"
            className={`inline-flex items-center gap-2 text-sm rounded-xl transition-colors ${
              isDark
                ? "px-4 py-2.5 font-medium bg-white/10 hover:bg-white/15 text-white border border-white/15"
                : "px-5 py-2.5 font-semibold bg-white hover:bg-gray-50 text-[#292D30] border border-gray-300 shadow-xs"
            }`}
          >
            <Search
              className={`w-4 h-4 ${isDark ? "text-white" : "text-[#526B60]"}`}
            />
            Consultar Protocolo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 t-reveal">
      {/* Card Principal do Wizard com Barra de Progresso */}
      <Card padding="none" className="overflow-hidden">
        <form onSubmit={handleSubmit}>
          {/* Cabeçalho da Etapa e Barra de Progresso */}
          <div className="px-5 py-3.5 border-b border-borda bg-white space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#F4F5F3] text-[#526B60] border border-gray-200">
                {programaSelecionado === "problema" ? (
                  <>
                    <Wrench className="w-3.5 h-3.5" />
                    Programa de Propostas de Melhorias
                  </>
                ) : (
                  <>
                    <Lightbulb className="w-3.5 h-3.5" />
                    Programa de Inovação
                  </>
                )}
              </span>
            </div>

            <div className="flex items-end justify-between gap-4">
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-gray-500">
                  ETAPA {etapaAtualIndex + 1} DE {totalEtapas}
                </span>
                <h2 className="text-xl font-bold text-[#292D30]">
                  {etapaAtual?.titulo}
                </h2>
              </div>
              <span className="text-sm font-medium text-gray-600 shrink-0">
                {progressoPercent}% concluído
              </span>
            </div>

            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="bg-[#526B60] h-full transition-all duration-300"
                style={{ width: `${progressoPercent}%` }}
              />
            </div>
          </div>

          {/* Perguntas da Etapa Atual */}
          <div className="p-5 space-y-4">
            {etapaAtual?.perguntas.map((p) => {
              if (
                p.tipo_campo === "area_dinamica" ||
                p.tipo_campo === "identificacao_condicional"
              ) {
                return (
                  <EtapaIdentificacaoArea
                    key={p.id}
                    pergunta={p}
                    areasAtivas={areasAtivas}
                    areaSelecionada={areaSelecionada}
                    onChangeArea={(val) => {
                      if (errorMsg) setErrorMsg(null);
                      setAreaSelecionada(val);
                    }}
                    modoIdentificacao={modoIdentificacao}
                    onChangeModoIdentificacao={(val) => {
                      if (errorMsg) setErrorMsg(null);
                      setModoIdentificacao(val);
                    }}
                    nomeIdentificado={nomeIdentificado}
                    onChangeNomeIdentificado={(val) => {
                      if (errorMsg) setErrorMsg(null);
                      setNomeIdentificado(val);
                    }}
                    areaColaborador={areaColaborador}
                    onChangeAreaColaborador={(val) => {
                      if (errorMsg) setErrorMsg(null);
                      setAreaColaborador(val);
                    }}
                  />
                );
              }

              return (
                <EtapaPerguntasDinamicas
                  key={p.id}
                  pergunta={p}
                  valor={respostas[p.id]}
                  onChangeValor={handleChangeValor}
                  onToggleMultiOption={toggleMultiOption}
                />
              );
            })}

            {errorMsg && (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-alerta-light border border-alerta/40 text-xs font-medium text-grafite">
                <AlertCircle className="w-4 h-4 text-alerta shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Rodapé de Navegação entre Etapas */}
          <div className="px-5 py-3.5 border-t border-borda bg-[#F4F5F3]/50 flex items-center justify-between gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={handlePrevStep}
              className="text-sm font-semibold px-6 py-2.5"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar
            </Button>

            {etapaAtualIndex < totalEtapas - 1 ? (
              <Button
                key="btn-next-step"
                type="button"
                variant="primary"
                onClick={handleNextStep}
                className="text-sm font-semibold px-6 py-2.5"
              >
                Próxima Etapa
                <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                key="btn-submit-step"
                type="submit"
                variant="primary"
                disabled={submitting}
                className="text-sm font-semibold px-6 py-2.5"
              >
                <Send className="w-4 h-4" />
                Enviar Contribuição
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import { Card } from "@/components/ui/Card";

const DUVIDAS_FREQUENTES = [
  {
    pergunta:
      "Recebi uma contribuição na minha área que pertence a outro setor. Como transfiro?",
    resposta:
      "Na tela Relatos, clique sobre o card desejado para abrir os detalhes completos. Na seção 'Transferir Área Responsável', escolha o departamento correto no menu suspenso e clique em 'Salvar Área'. O registro sairá imediatamente da sua fila e aparecerá para o gestor do setor escolhido.",
  },
  {
    pergunta:
      "Vários colaboradores enviaram contribuições diferentes sobre o mesmo tema. Preciso criar várias ações?",
    resposta:
      "Não. Crie apenas uma Ação no Kanban para tratar a causa raiz. Depois, abra cada uma das outras contribuições relacionadas na tela Relatos e, no seletor 'Vincular a uma Ação do Kanban', escolha a ação já criada. Quando essa ação for concluída, todos os protocolos vinculados serão marcados como Solucionados de uma só vez.",
  },
  {
    pergunta:
      "Como funciona o envio anônimo vs. identificado para premiações?",
    resposta:
      "Na Etapa 3 do formulário, o colaborador escolhe se deseja se identificar ou enviar anonimamente. Envios anônimos são tratados normalmente pelos gestores em Relatos e Kanban, mas não somam pontos no Ranking de Premiações porque o sistema não vincula o autor. Para concorrer às premiações, o colaborador deve escolher 'Sim, quero me identificar'.",
  },
  {
    pergunta:
      "Como a Diretoria cria novas etapas no Kanban ou vincula um novo Gestor?",
    resposta:
      "Para criar colunas no Kanban, a Diretoria acessa a tela Kanban e clica em '+ Nova Etapa' no topo direito, definindo nome, cor do topo e comportamento. Para vincular um novo Gestor ou alterar permissões, basta acessar Administração > Usuários e Permissões e selecionar o Nível de Acesso e a Área Vinculada na linha do colaborador.",
  },
];

export function FaqRotina() {
  const [faqAbertoIndex, setFaqAbertoIndex] = useState<number | null>(null);

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <HelpCircle className="w-5 h-5 text-[#526B60]" />
        <h2 className="text-lg font-bold text-[#292D30]">
          Dúvidas Comuns no Dia a Dia
        </h2>
      </div>

      <Card padding="md" className="space-y-3">
        {DUVIDAS_FREQUENTES.map((faq, idx) => {
          const aberto = faqAbertoIndex === idx;
          return (
            <div
              key={faq.pergunta}
              className="rounded-lg border border-gray-300 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setFaqAbertoIndex(aberto ? null : idx)}
                className="w-full px-4 py-3.5 bg-[#F4F5F3] hover:bg-gray-200/70 flex items-center justify-between gap-4 text-left cursor-pointer transition-colors"
              >
                <span className="text-base font-semibold text-[#292D30]">
                  {faq.pergunta}
                </span>
                <span className="inline-flex items-center gap-2 shrink-0">
                  <span className="text-xs font-medium text-gray-600 hidden sm:inline">
                    {aberto ? "Ocultar" : "Ver detalhes"}
                  </span>
                  <span className="w-7 h-7 rounded-full bg-white border border-gray-300 flex items-center justify-center text-[#292D30]">
                    {aberto ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </span>
                </span>
              </button>
              {aberto && (
                <div className="p-4 bg-white border-t border-gray-200 text-sm text-[#292D30] leading-relaxed">
                  {faq.resposta}
                </div>
              )}
            </div>
          );
        })}
      </Card>
    </section>
  );
}

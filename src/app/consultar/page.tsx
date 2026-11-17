"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, FilePlus2 } from "lucide-react";
import {
  consultarProtocoloPublico,
  type ProtocoloPublicoResult,
} from "@/services/submissoes.service";
import type { StatusSubmissao } from "@/types/database";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";

const statusMap: Record<
  StatusSubmissao,
  { label: string; variant: BadgeVariant }
> = {
  sem_acao: { label: "Sem ação", variant: "warning" },
  em_andamento: { label: "Em andamento", variant: "neutral" },
  solucionado: { label: "Solucionado", variant: "success" },
  recusado: { label: "Recusado", variant: "critical" },
};

function ConsultarProtocoloContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("protocolo") ?? "";

  const [codigoInput, setCodigoInput] = useState(initialParam);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [resultado, setResultado] = useState<ProtocoloPublicoResult | null>(
    null
  );

  const buscarProtocolo = useCallback(async (valorBruto: string) => {
    const limpo = valorBruto.replace(/[^0-9]/g, "");
    const numero = Number(limpo);

    if (!limpo || Number.isNaN(numero) || numero <= 0) {
      return;
    }

    setLoading(true);
    setNotFound(false);
    setResultado(null);

    try {
      const dados = await consultarProtocoloPublico(numero);
      if (!dados) {
        setNotFound(true);
        return;
      }
      setResultado(dados);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialParam) {
      buscarProtocolo(initialParam);
    }
  }, [initialParam, buscarProtocolo]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    buscarProtocolo(codigoInput);
  }

  return (
    <div className="space-y-5">
      <Card padding="md">
        <form onSubmit={handleSubmit} className="space-y-3">
          <label
            htmlFor="protocolo-input"
            className="block text-xs font-medium text-grafite"
          >
            Número do Protocolo
          </label>
          <div className="flex items-center gap-2">
            <input
              id="protocolo-input"
              type="text"
              inputMode="numeric"
              required
              value={codigoInput}
              onChange={(e) => setCodigoInput(e.target.value)}
              placeholder="Ex: 28 ou #28"
              className="flex-1 h-10 px-3 text-sm bg-superficie text-grafite border border-borda rounded-md focus:outline-none focus:ring-2 focus:ring-primaria/30"
            />
            <Button type="submit" variant="primary" disabled={loading}>
              <Search className="w-4 h-4" />
              {loading ? "Consultando..." : "Consultar"}
            </Button>
          </div>
        </form>
      </Card>

      {notFound && (
        <Card padding="md" className="text-center text-sm text-grafite-muted">
          Protocolo não localizado. Verifique o número informado.
        </Card>
      )}

      {resultado && (
        <Card padding="md" className="space-y-4">
          <div className="flex items-center justify-between border-b border-borda pb-3">
            <div>
              <span className="text-xs font-medium text-grafite-muted">
                Protocolo
              </span>
              <p className="text-xl font-bold text-grafite">
                #{resultado.codigo}
              </p>
            </div>
            <Badge variant={statusMap[resultado.status].variant}>
              {statusMap[resultado.status].label}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-grafite-muted block">Categoria</span>
              <span className="font-medium text-grafite mt-0.5 block">
                {resultado.tipo === "ideia"
                  ? "Inovação"
                  : "Melhoria"}
              </span>
            </div>

            <div>
              <span className="text-grafite-muted block">Área Destino</span>
              <span className="font-medium text-grafite mt-0.5 block">
                {resultado.area_nome ?? "Geral / Comitê"}
              </span>
            </div>

            <div>
              <span className="text-grafite-muted block">Data de Registro</span>
              <span className="font-medium text-grafite mt-0.5 block">
                {new Date(resultado.created_at).toLocaleDateString("pt-BR")}
              </span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

export default function ConsultarPublicPage() {
  const [logoError, setLogoError] = useState(false);

  return (
    <div className="min-h-screen bg-fundo text-grafite flex flex-col">
      <header className="bg-superficie border-b border-borda px-4 sm:px-6 py-3.5 shrink-0">
        <div className="w-full max-w-2xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {!logoError ? (
              <img
                src="/logopreta.png"
                alt="Metalúrgica GR"
                className="h-8 w-auto object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="text-base font-semibold tracking-tight text-grafite">
                Metalúrgica GR
              </span>
            )}
            <span className="h-4 w-px bg-borda hidden sm:inline-block" />
            <h1 className="text-sm font-medium text-grafite">
              Consulta de Protocolo
            </h1>
          </div>

          <Link
            href="/enviar"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-grafite hover:bg-fundo border border-borda transition-colors shrink-0"
          >
            <FilePlus2 className="w-3.5 h-3.5 text-primaria" />
            Novo Envio
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-2xl">
          <Suspense
            fallback={
              <Card
                padding="md"
                className="text-center text-sm text-grafite-muted"
              >
                Carregando consulta...
              </Card>
            }
          >
            <ConsultarProtocoloContent />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

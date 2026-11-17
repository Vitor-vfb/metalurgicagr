"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Check, AlertCircle, ShieldAlert } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import type { Area, Usuario } from "@/types/database";
import { listarAreas, listarUsuarios } from "@/services/admin.service";
import { Card } from "@/components/ui/Card";
import { AdminAreasTab } from "@/features/admin/AdminAreasTab";
import { AdminUsuariosTab } from "@/features/admin/AdminUsuariosTab";

type AdminTab = "areas" | "usuarios";

export default function AdminPage() {
  const { podeAcessarAdmin, loadingUser } = useUser();
  const [activeTab, setActiveTab] = useState<AdminTab>("areas");
  const [areas, setAreas] = useState<Area[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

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
    if (!podeAcessarAdmin) return;
    setLoading(true);
    try {
      const [loadedAreas, loadedUsuarios] = await Promise.all([
        listarAreas(),
        listarUsuarios(),
      ]);
      setAreas(loadedAreas);
      setUsuarios(loadedUsuarios);
    } finally {
      setLoading(false);
    }
  }, [podeAcessarAdmin]);

  useEffect(() => {
    if (!loadingUser && podeAcessarAdmin) {
      fetchData();
    }
  }, [loadingUser, podeAcessarAdmin, fetchData]);

  if (loadingUser) {
    return (
      <div className="w-full max-w-[1800px] mx-auto">
        <Card padding="lg" className="text-center text-sm text-grafite-muted">
          Verificando permissões de acesso...
        </Card>
      </div>
    );
  }

  if (!podeAcessarAdmin) {
    return (
      <div className="w-full max-w-[1800px] mx-auto">
        <Card
          padding="lg"
          className="flex items-center gap-3 bg-alerta-light border-alerta/40 text-grafite"
        >
          <ShieldAlert className="w-5 h-5 text-alerta shrink-0" />
          <div className="text-xs space-y-0.5">
            <p className="font-semibold text-sm">
              Acesso Restrito à Diretoria
            </p>
            <p className="text-grafite-muted">
              Apenas membros com perfil Diretoria possuem permissão para
              gerenciar áreas e níveis de acesso de usuários.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="t-reveal w-full max-w-[1800px] mx-auto space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#292D30]">Administração</h1>
          <p className="text-sm text-gray-600 mt-0.5">
            Estrutura organizacional, áreas, usuários e permissões de acesso
          </p>
        </div>

        <div className="inline-flex bg-white border border-gray-200 rounded-lg p-1 self-start lg:self-auto shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("areas")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === "areas"
                ? "bg-[#526B60] text-white"
                : "text-[#292D30] hover:bg-[#F4F5F3]"
            }`}
          >
            Áreas / Departamentos
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("usuarios")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              activeTab === "usuarios"
                ? "bg-[#526B60] text-white"
                : "text-[#292D30] hover:bg-[#F4F5F3]"
            }`}
          >
            Usuários e Permissões
          </button>
        </div>
      </div>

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

      {activeTab === "areas" ? (
        <AdminAreasTab
          areas={areas}
          usuarios={usuarios}
          loading={loading}
          onRefresh={fetchData}
          onFeedback={showFeedback}
          onNavigateToUsuarios={() => setActiveTab("usuarios")}
        />
      ) : (
        <AdminUsuariosTab
          areas={areas}
          usuarios={usuarios}
          loading={loading}
          onUserUpdated={(updated) =>
            setUsuarios((prev) =>
              prev.map((item) => (item.id === updated.id ? updated : item))
            )
          }
          onRefresh={fetchData}
          onFeedback={showFeedback}
        />
      )}
    </div>
  );
}

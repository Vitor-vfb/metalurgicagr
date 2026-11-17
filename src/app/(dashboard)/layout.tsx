import React from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { getPerfilUsuarioServer } from "@/lib/supabase/get-perfil-usuario";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const perfilUsuario = await getPerfilUsuarioServer();

  return (
    <DashboardShell perfilUsuario={perfilUsuario}>{children}</DashboardShell>
  );
}

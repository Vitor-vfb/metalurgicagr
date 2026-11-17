"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { UserProvider } from "@/contexts/UserContext";
import type { PerfilUsuario } from "@/types/database";

interface DashboardShellProps {
  perfilUsuario: PerfilUsuario | null;
  children: React.ReactNode;
}

export function DashboardShell({
  perfilUsuario,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isFullHeightBoard =
    (pathname?.startsWith("/kanban") || pathname?.startsWith("/relatos")) ??
    false;
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleProfileUpdated = () => {
      router.refresh();
    };
    window.addEventListener("gr:profile-updated", handleProfileUpdated);
    return () => {
      window.removeEventListener("gr:profile-updated", handleProfileUpdated);
    };
  }, [router]);

  function handleToggleSidebar() {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setSidebarCollapsed((prev) => !prev);
    }
  }

  return (
    <UserProvider perfilUsuario={perfilUsuario}>
      <div
        className={`flex flex-col bg-[#F4F5F3] text-grafite print:bg-white ${
          isFullHeightBoard ? "h-screen overflow-hidden" : "min-h-screen"
        }`}
      >
        <Header
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={handleToggleSidebar}
        />

        <div
          className={
            isFullHeightBoard
              ? "flex flex-1 min-h-0"
              : "flex flex-1 min-h-[calc(100vh-80px)]"
          }
        >
          <Sidebar
            collapsed={sidebarCollapsed}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />

          <main
            className={
              isFullHeightBoard
                ? "flex-1 min-h-0 flex flex-col overflow-hidden p-4 lg:p-6 print:p-0"
                : "flex-1 flex flex-col min-w-0 w-full p-4 md:p-6 lg:p-8 print:p-0"
            }
          >
            {children}
          </main>
        </div>
      </div>
    </UserProvider>
  );
}

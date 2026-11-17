"use client";

import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FilePlus2,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Trophy,
  BookOpen,
  Settings,
  UserCheck,
  RefreshCw,
  ClipboardCheck,
  X,
} from "lucide-react";
import type { UserRole } from "@/types/database";
import { useUser } from "@/contexts/UserContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

interface NavGroup {
  group: string;
  items: NavItem[];
}

const GRUPO_OPERACIONAL: NavGroup = {
  group: "OPERACIONAL",
  items: [
    {
      label: "Meu Painel",
      href: "/minhas-submissoes",
      icon: UserCheck,
    },
    {
      label: "Nova Contribuição",
      href: "/nova-submissao",
      icon: FilePlus2,
    },
    {
      label: "Como Funciona",
      href: "/como-funciona",
      icon: BookOpen,
    },
    {
      label: "Mapeamento de Processos",
      href: "/fluxo-os",
      icon: ClipboardCheck,
    },
  ],
};

const GRUPO_GESTAO_AREA: NavGroup = {
  group: "GESTÃO & PROCESSOS",
  items: [
    {
      label: "Relatos",
      href: "/relatos",
      icon: Inbox,
    },
    {
      label: "Kanban",
      href: "/kanban",
      icon: FolderKanban,
    },
    {
      label: "Melhoria Contínua",
      href: "/melhoria-continua",
      icon: RefreshCw,
    },
  ],
};

const GRUPO_COMITE_DIRETORIA: NavGroup = {
  group: "COMITÊ / DIRETORIA",
  items: [
    {
      label: "Painel",
      href: "/painel",
      icon: LayoutDashboard,
    },
    {
      label: "Premiações",
      href: "/premiacoes",
      icon: Trophy,
    },
    {
      label: "Administração",
      href: "/admin",
      icon: Settings,
      exact: true,
    },
  ],
};

function getGroupsForRole(role: UserRole | undefined): NavGroup[] {
  if (!role) return [];
  const normalizedRole = String(role).toLowerCase().trim();

  if (normalizedRole === "diretoria") {
    return [GRUPO_OPERACIONAL, GRUPO_GESTAO_AREA, GRUPO_COMITE_DIRETORIA];
  }

  if (normalizedRole === "gestor") {
    return [GRUPO_OPERACIONAL, GRUPO_GESTAO_AREA];
  }

  return [GRUPO_OPERACIONAL];
}

interface SidebarProps {
  collapsed: boolean;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({
  collapsed,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const { perfilUsuario, loadingUser } = useUser();
  const visibleGroups = getGroupsForRole(perfilUsuario?.role);

  const [activePath, setActivePath] = useState<string>(pathname ?? "");
  const desktopNavRef = useRef<HTMLElement | null>(null);
  const desktopItemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState<{
    top: number;
    height: number;
    visible: boolean;
    animate: boolean;
  }>({ top: 0, height: 0, visible: false, animate: false });
  const hasMeasuredRef = useRef(false);

  useEffect(() => {
    if (pathname) {
      setActivePath(pathname);
    }
  }, [pathname]);

  function isItemActive(item: NavItem): boolean {
    if (item.exact) return activePath === item.href;
    return (
      activePath === item.href || activePath.startsWith(`${item.href}/`)
    );
  }

  useLayoutEffect(() => {
    const navEl = desktopNavRef.current;
    if (!navEl) return;

    let cancelled = false;
    let rafId = 0;

    const measure = () => {
      if (cancelled) return;
      const activeHref = visibleGroups
        .flatMap((g) => g.items)
        .find((item) => isItemActive(item))?.href;

      const targetEl = activeHref ? desktopItemRefs.current[activeHref] : null;
      if (!targetEl) {
        setIndicator((prev) =>
          prev.visible ? { ...prev, visible: false } : prev
        );
        return;
      }

      const navRect = navEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      const top = targetRect.top - navRect.top + navEl.scrollTop;
      const height = targetRect.height;

      if (height <= 0) return;

      const shouldAnimate = hasMeasuredRef.current;
      hasMeasuredRef.current = true;
      setIndicator({ top, height, visible: true, animate: shouldAnimate });
    };

    measure();
    rafId = requestAnimationFrame(measure);

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) requestAnimationFrame(measure);
      });
    }

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        requestAnimationFrame(measure);
      });
      observer.observe(navEl);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePath, collapsed, perfilUsuario?.role, loadingUser]);

  const navContent = (isMobile: boolean) => {
    if (loadingUser && !perfilUsuario) {
      return (
        <div className="flex-1 py-5 px-3 space-y-3">
          <div className="h-3 w-20 bg-white/10 rounded animate-pulse mx-3" />
          <div className="h-9 bg-white/10 rounded animate-pulse" />
          <div className="h-9 bg-white/10 rounded animate-pulse" />
          <div className="h-9 bg-white/10 rounded animate-pulse" />
        </div>
      );
    }

    return (
      <nav
        ref={isMobile ? undefined : desktopNavRef}
        className="relative flex-1 py-5 px-3 overflow-y-auto"
      >
        {/* Indicador Deslizante Otimista (Desktop) */}
        {!isMobile && (
          <div
            aria-hidden="true"
            style={{
              transform: `translateY(${indicator.top}px)`,
              height: `${indicator.height}px`,
            }}
            className={`pointer-events-none absolute left-3 right-3 top-0 rounded-md bg-[#526B60] border border-white/10 shadow-sm z-0 ${
              indicator.visible ? "opacity-100" : "opacity-0"
            } ${
              indicator.animate
                ? "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                : ""
            }`}
          />
        )}

        <div className="space-y-6">
          {visibleGroups.map((group) => (
          <div key={group.group} className="relative z-10">
            {(!collapsed || isMobile) && (
              <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
                {group.group}
              </p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = isItemActive(item);

                return (
                  <li key={item.href}>
                    <Link
                      ref={
                        isMobile
                          ? undefined
                          : (el) => {
                              desktopItemRefs.current[item.href] = el;
                            }
                      }
                      href={item.href}
                      prefetch={true}
                      onClick={() => {
                        setActivePath(item.href);
                        if (isMobile && onCloseMobile) {
                          onCloseMobile();
                        }
                      }}
                      title={collapsed && !isMobile ? item.label : undefined}
                      className={`relative z-10 flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                        isActive
                          ? isMobile
                            ? "bg-[#526B60] text-white"
                            : "text-white"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                      } ${collapsed && !isMobile ? "justify-center" : ""}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {(!collapsed || isMobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        </div>
      </nav>
    );
  };

  return (
    <>
      {/* Sidebar Desktop Fixa na Lateral Esquerda */}
      <aside
        className={`hidden md:flex flex-col shrink-0 bg-grafite text-white border-r border-borda transition-all duration-200 print:hidden ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        {navContent(false)}
      </aside>

      {/* Drawer Responsivo Mobile */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs md:hidden flex"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-64 max-w-[80vw] h-full bg-grafite text-white flex flex-col shadow-xl"
          >
            <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between shrink-0">
              <img
                src="/logobranca.png"
                alt="Logo da empresa"
                className="h-7 w-auto object-contain"
              />
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-md text-white/70 hover:text-white hover:bg-white/10"
                aria-label="Fechar menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}

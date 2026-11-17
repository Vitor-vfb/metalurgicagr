import type { Area, UserRole, Usuario } from "@/types/database";

const ROLE_LABELS: Record<UserRole, string> = {
  diretoria: "Diretoria",
  gestor: "Gestor",
  colaborador: "Colaborador",
};

/**
 * Converte o identificador de perfil do usuário para um rótulo legível.
 */
export function formatUserRoleLabel(role?: UserRole | string | null): string {
  if (!role) return "Colaborador";
  return ROLE_LABELS[role as UserRole] ?? role;
}

/**
 * Resolve o ID (UUID) da área a partir de um valor que pode ser o ID ou o nome da área.
 */
export function resolveAreaId(
  selectedArea: string,
  areas: Pick<Area, "id" | "nome">[]
): string {
  const trimmed = selectedArea.trim();
  if (!trimmed) return "";

  const normalized = trimmed.toLowerCase();
  const match = areas.find(
    (area) =>
      area.id.trim().toLowerCase() === normalized ||
      area.nome.trim().toLowerCase() === normalized
  );

  return match ? match.id.trim() : trimmed;
}

/**
 * Filtra os usuários vinculados à área selecionada e ordena alfabeticamente por nome.
 */
export function filterAndSortUsuariosByArea<
  T extends Pick<Usuario, "id" | "nome" | "role" | "area_id">
>(
  usuarios: T[],
  selectedArea: string,
  areas: Pick<Area, "id" | "nome">[]
): T[] {
  const targetAreaId = resolveAreaId(selectedArea, areas).toLowerCase();

  const filtered = targetAreaId
    ? usuarios.filter(
        (u) => (u.area_id ?? "").trim().toLowerCase() === targetAreaId
      )
    : usuarios;

  return [...filtered].sort((a, b) =>
    a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" })
  );
}

/**
 * Formata a opção de exibição do responsável no formato "Nome — Perfil".
 */
export function formatUsuarioResponsavelOption(
  usuario: Pick<Usuario, "nome" | "role">
): string {
  return `${usuario.nome} — ${formatUserRoleLabel(usuario.role)}`;
}

import type { SupabaseClient } from "@supabase/supabase-js";
import { Permission, DEFAULT_ROLE_PERMISSIONS, PERMISSION_LABELS } from "../types/permissions";

/**
 * Couche « permissions par défaut éditables par rôle » (table role_permissions).
 *
 * Résolution effective (hors surcharge user_permissions, gérée ailleurs) :
 *   - si la permission a une ligne en base pour ce rôle → valeur de la ligne
 *   - sinon → repli sur DEFAULT_ROLE_PERMISSIONS (code)
 *   - super_admin garde TOUJOURS tout (verrou anti-lockout).
 *
 * Le repli se fait PERMISSION PAR PERMISSION, et non plus rôle par rôle : un
 * rôle « matérialisé » en base n'a des lignes que pour les permissions qui
 * existaient à ce moment-là. Avec l'ancienne règle (« rôle configuré → seule la
 * base fait foi »), chaque permission ajoutée ensuite au code était refusée à
 * ce rôle, et l'ajout d'un module en coupait l'accès aux comptes concernés.
 *
 * Si la table n'existe pas encore (migration non appliquée) ou en cas d'erreur /
 * hors-ligne, on retourne une map vide → tout retombe sur les défauts du code.
 *
 * Module sans dépendance navigateur : utilisé aussi côté serveur (routes d'API).
 */

// Liste exhaustive des permissions (les clés de PERMISSION_LABELS couvrent tout le type).
export const ALL_PERMISSIONS = Object.keys(PERMISSION_LABELS) as Permission[];

// role -> (permission -> accordée ?), uniquement pour les lignes présentes en base.
// La présence d'une clé de rôle signifie que le rôle est « configuré » ; une
// permission absente de sa Map suit le défaut du code.
export type RolePermissionMap = Record<string, Map<Permission, boolean>>;

interface RolePermissionRow {
  role: string;
  permission: Permission;
  granted: boolean;
}

export async function fetchRolePermissionMap(supabase: SupabaseClient): Promise<RolePermissionMap> {
  try {
    const { data, error } = await supabase
      .from("role_permissions")
      .select("role, permission, granted");
    if (error || !data) return {};
    const map: RolePermissionMap = {};
    for (const row of data as RolePermissionRow[]) {
      if (!map[row.role]) map[row.role] = new Map<Permission, boolean>();
      map[row.role].set(row.permission, row.granted === true);
    }
    return map;
  } catch {
    return {};
  }
}

/** Un rôle est-il « configuré » en base (ses défauts ne viennent plus du code) ? */
export function isRoleConfigured(role: string, map: RolePermissionMap): boolean {
  return Object.prototype.hasOwnProperty.call(map, role);
}

/** La permission est-elle accordée par défaut au rôle (ligne en base, sinon code) ? */
export function roleHasPermission(role: string | null | undefined, permission: Permission, map: RolePermissionMap): boolean {
  if (!role) return false;
  if (role === "super_admin") return true; // verrou anti-lockout
  const stored = map[role]?.get(permission);
  if (stored !== undefined) return stored;
  return DEFAULT_ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/** Ensemble effectif des permissions du rôle (ligne en base, sinon code). */
export function getEffectiveRolePermissions(role: string, map: RolePermissionMap): Permission[] {
  if (role === "super_admin") return [...ALL_PERMISSIONS];
  return ALL_PERMISSIONS.filter((permission) => roleHasPermission(role, permission, map));
}

/**
 * Permission effective d'un compte : surcharge individuelle (accord OU refus
 * explicite) prioritaire, sinon défaut du rôle. Même règle que le hook
 * usePermissions et que la fonction SQL compta_has_permission.
 */
export function resolvePermission(
  role: string | null | undefined,
  permission: Permission,
  map: RolePermissionMap,
  overrides: ReadonlyArray<{ permission: string; granted: boolean }>,
): boolean {
  if (role === "super_admin") return true;
  const override = overrides.find((entry) => entry.permission === permission);
  if (override) return override.granted === true;
  return roleHasPermission(role, permission, map);
}

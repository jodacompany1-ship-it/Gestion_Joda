import type { UserRole } from './auth-context';
import type { MobilePermission } from './permissions';

/* ============================================================
   Accès par rôle de l'app Admin — reproduit les sections de menu
   du web (`(app)/layout.tsx` §Accès par rôle du handoff).
   ============================================================ */

const RANK: Record<UserRole, number> = {
  student: 0,
  user: 1,
  agent: 2,
  supervisor: 3,
  admin: 4,
  super_admin: 5,
};

export type AdminModule =
  | 'performances'
  | 'candidatures'
  | 'etudiants'
  | 'dossiers'
  | 'messagerie'
  | 'newsletter'
  | 'universites'
  | 'frais'
  | 'cours'
  | 'comptabilite'
  | 'rh'
  | 'utilisateurs'
  | 'logs'
  | 'config_frais'
  | 'stockage'
  | 'notifications';

/** Rôle minimal requis par module (aligné sur la sidebar web). */
const MIN_RANK: Record<AdminModule, number> = {
  performances: RANK.supervisor,
  candidatures: RANK.agent,
  etudiants: RANK.agent,
  dossiers: RANK.agent,
  messagerie: RANK.agent,
  newsletter: RANK.agent,
  universites: RANK.agent,
  frais: RANK.agent,
  cours: RANK.agent,
  comptabilite: RANK.agent,
  rh: RANK.supervisor,
  utilisateurs: RANK.admin,
  logs: RANK.admin,
  config_frais: RANK.admin,
  stockage: RANK.super_admin,
  notifications: RANK.user,
};

/**
 * Modules régis par une permission granulaire plutôt que par le rang du rôle
 * (même clé que le menu web, `ITEM_PERMISSIONS` dans (app)/layout.tsx).
 */
const MODULE_PERMISSION: Partial<Record<AdminModule, MobilePermission>> = {
  rh: 'hr.view',
};

/**
 * `can` vient de `usePermissions()`. Sans lui, un module régi par une
 * permission reste masqué (échec fermé).
 */
export function canAccess(
  role: UserRole | undefined,
  module: AdminModule,
  can?: (permission: MobilePermission) => boolean,
): boolean {
  if (!role) return false;
  const permission = MODULE_PERMISSION[module];
  if (permission) return !!can && can(permission);
  return (RANK[role] ?? 0) >= MIN_RANK[module];
}

export function roleLabel(role: UserRole | undefined): string {
  switch (role) {
    case 'super_admin':
      return 'Super administrateur';
    case 'admin':
      return 'Administrateur';
    case 'supervisor':
      return 'Superviseur';
    case 'agent':
      return 'Agent';
    case 'user':
      return 'Utilisateur';
    default:
      return 'Membre';
  }
}

import { useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';

import { supabase } from './supabase';
import { useAuth, type UserRole } from './auth-context';

/* ============================================================
   Permissions granulaires côté mobile — sous-ensemble RH.

   Même règle que le web (src/app/lib/rolePermissions.ts →
   resolvePermission) et que la base (fonction SQL hr_has_permission,
   migrations/harden_rls_hr_permissions.sql) :
     super_admin → tout
     surcharge individuelle (user_permissions) → prioritaire
     ligne du rôle (role_permissions) → sinon
     défaut du code → sinon (RH et performances : supervisor, admin)

   La base reste la vraie barrière (RLS) : ce module ne fait qu'aligner
   l'interface sur ce que la RLS laissera passer. Si vous changez les
   défauts RH, changez-les aux trois endroits.
   ============================================================ */

export type MobilePermission =
  | 'hr.view'
  | 'hr.employees'
  | 'hr.leaves'
  | 'hr.payroll'
  | 'hr.evaluations'
  | 'hr.config'
  | 'performance.view';

const HR_PERMISSIONS: readonly MobilePermission[] = [
  'hr.view',
  'hr.employees',
  'hr.leaves',
  'hr.payroll',
  'hr.evaluations',
  'hr.config',
  'performance.view',
];

/** Défauts du code (DEFAULT_ROLE_PERMISSIONS du web), restreints aux permissions ci-dessus. */
const DEFAULT_ROLE_PERMISSIONS: Partial<Record<UserRole, readonly MobilePermission[]>> = {
  supervisor: HR_PERMISSIONS,
  admin: HR_PERMISSIONS,
};

type Row = { permission: string; granted: boolean };
type PermissionData = { roleRows: Row[]; userRows: Row[] };

export function resolvePermission(
  role: UserRole | undefined,
  permission: MobilePermission,
  data: PermissionData,
): boolean {
  if (!role || role === 'student') return false;
  if (role === 'super_admin') return true;
  const override = data.userRows.find((r) => r.permission === permission);
  if (override) return override.granted === true;
  const roleRow = data.roleRows.find((r) => r.permission === permission);
  if (roleRow) return roleRow.granted === true;
  return DEFAULT_ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/**
 * Permissions effectives de l'utilisateur connecté.
 * Échoue FERMÉ : tant que les permissions ne sont pas lues (ou si la lecture
 * échoue), `can()` renvoie false — sauf super_admin, qui n'en dépend pas.
 */
export function usePermissions() {
  const { user } = useAuth();
  const role = user?.role;

  const query = useQuery({
    queryKey: ['permissions', user?.id, role],
    enabled: !!user?.id && !!role && role !== 'student' && role !== 'super_admin',
    staleTime: 60 * 1000,
    queryFn: async (): Promise<PermissionData> => {
      const [roleRes, userRes] = await Promise.all([
        supabase.from('role_permissions').select('permission, granted').eq('role', role!),
        supabase.from('user_permissions').select('permission, granted').eq('user_id', user!.id),
      ]);
      if (roleRes.error) throw roleRes.error;
      if (userRes.error) throw userRes.error;
      return { roleRows: (roleRes.data as Row[]) ?? [], userRows: (userRes.data as Row[]) ?? [] };
    },
  });

  const data = query.data;
  const can = useCallback(
    (permission: MobilePermission): boolean => {
      if (role === 'super_admin') return true;
      if (!data) return false;
      return resolvePermission(role, permission, data);
    },
    [role, data],
  );

  return {
    can,
    loading: role !== 'super_admin' && role !== 'student' && query.isLoading,
  };
}

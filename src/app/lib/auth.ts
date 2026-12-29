import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import type { Permission } from '../types/permissions';
import { resolvePermission, type RolePermissionMap } from './rolePermissions';

export interface AuthSession {
  user: {
    id: string;
    email: string;
    role: string;
  };
  /**
   * Permission granulaire effective du compte (surcharge individuelle, sinon
   * défaut du rôle). Échoue FERMÉ : une erreur de lecture refuse la permission.
   */
  can: (permission: Permission) => Promise<boolean>;
}

// Construit un client Supabase pour la requête entrante :
//   - Mobile (natif) : session via en-tête `Authorization: Bearer <access_token>`
//   - Web : session via cookies (@supabase/ssr)
async function createRequestClient(req: NextRequest) {
  const authHeader = req.headers.get('authorization');
  const bearer = authHeader?.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : null;

  if (bearer) {
    return createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        global: { headers: { Authorization: `Bearer ${bearer}` } },
        auth: { persistSession: false, autoRefreshToken: false },
      }
    );
  }

  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    }
  );
}

export async function getServerSession(req: NextRequest): Promise<AuthSession | null> {
  const supabase = await createRequestClient(req);

  // getUser() vérifie le token auprès du serveur Auth (contrairement à getSession())
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  // Récupérer le rôle depuis la table users
  const { data: userData } = await supabase
    .from('users')
    .select('role, is_active')
    .eq('id', user.id)
    .single();

  if (!userData) return null;

  // Un compte désactivé n'a plus de session valide, quel que soit le canal.
  // `is_active` n'était vérifié que dans `AuthContext`, donc côté navigateur et
  // sur le web uniquement : le jeton d'un compte désactivé restait accepté par
  // toutes les routes d'API, et les applications mobiles (qui n'exécutent pas
  // `AuthContext` et s'authentifient par en-tête Bearer) conservaient un accès
  // complet. La désactivation n'avait donc aucun effet réel côté serveur.
  if (userData.is_active === false) return null;

  // Chargement paresseux et mis en cache pour la durée de la requête : la
  // plupart des routes ne vérifient qu'une permission, certaines aucune.
  let permissionData: Promise<{ map: RolePermissionMap; overrides: { permission: string; granted: boolean }[] } | null> | null = null;
  const loadPermissionData = () => {
    permissionData ??= (async () => {
      const [roleRows, userRows] = await Promise.all([
        supabase.from('role_permissions').select('permission, granted').eq('role', userData.role),
        supabase.from('user_permissions').select('permission, granted').eq('user_id', user.id),
      ]);
      // Côté serveur, on ne retombe PAS silencieusement sur les défauts du code
      // en cas d'erreur : un refus explicite (user_permissions) serait ignoré.
      if (roleRows.error || userRows.error) {
        console.error('Lecture des permissions impossible:', roleRows.error?.message ?? userRows.error?.message);
        return null;
      }
      const map: RolePermissionMap = {};
      if (roleRows.data.length > 0) {
        map[userData.role] = new Map(
          roleRows.data.map((row) => [row.permission as Permission, row.granted === true]),
        );
      }
      return { map, overrides: userRows.data };
    })();
    return permissionData;
  };

  return {
    user: {
      id: user.id,
      email: user.email!,
      role: userData.role,
    },
    can: async (permission: Permission) => {
      if (userData.role === 'super_admin') return true;
      const data = await loadPermissionData();
      if (!data) return false;
      return resolvePermission(userData.role, permission, data.map, data.overrides);
    },
  };
}

export function requireAuth(
  handler: (req: NextRequest, session: AuthSession) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    const session = await getServerSession(req);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    return handler(req, session);
  };
}

export function requireRole(
  allowedRoles: string[],
  handler: (req: NextRequest, session: AuthSession) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    const session = await getServerSession(req);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    if (!allowedRoles.includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Accès refusé' },
        { status: 403 }
      );
    }

    return handler(req, session);
  };
}

/**
 * Exige une permission granulaire (cf. types/permissions.ts). C'est la même
 * règle que l'interface : accorder ou retirer une permission dans la gestion
 * des utilisateurs change donc aussi ce que l'API accepte.
 */
export function requirePermission(
  permission: Permission,
  handler: (req: NextRequest, session: AuthSession) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    const session = await getServerSession(req);

    if (!session) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    if (!(await session.can(permission))) {
      return NextResponse.json(
        { error: 'Accès refusé', permission },
        { status: 403 }
      );
    }

    return handler(req, session);
  };
}

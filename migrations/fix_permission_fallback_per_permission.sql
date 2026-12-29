-- ================================================================
-- PERMISSIONS — repli sur le défaut du code PERMISSION PAR PERMISSION
-- ================================================================
-- À exécuter dans l'éditeur SQL Supabase APRÈS relecture.
-- Idempotent (CREATE OR REPLACE). Aucune donnée modifiée.
--
-- Problème : compta_has_permission appliquait « rôle configuré dans
-- role_permissions → seule la base fait foi ». Or un rôle est « configuré »
-- (matérialisé) avec les permissions qui existaient à ce moment-là. Toute
-- permission ajoutée ensuite (accounting.disburse, accounting.close…) n'a
-- donc aucune ligne pour ce rôle et était REFUSÉE, alors que le défaut du
-- code l'accorde.
--
-- Correction : une ligne (role, permission) fait foi si elle existe ; sinon
-- on retombe sur le défaut du code. Même règle que src/app/lib/rolePermissions.ts
-- (roleHasPermission) et que les routes d'API (lib/auth.ts → requirePermission).
--
-- Retour arrière : réexécuter la section 1 de add_sorties_tracabilite_phase1.sql.

CREATE OR REPLACE FUNCTION public.compta_has_permission(p_perm text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_active boolean;
  v_override boolean;
  v_role_grant boolean;
BEGIN
  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  -- Rôle et statut lus dans public.users (écriture réservée aux admins), pas
  -- dans le JWT : un compte désactivé perd l'accès immédiatement.
  SELECT role, COALESCE(is_active, true) INTO v_role, v_active
  FROM public.users
  WHERE id = v_uid;

  IF v_role IS NULL OR NOT v_active THEN
    RETURN false;
  END IF;

  -- Verrou anti-lockout, comme rolePermissions.roleHasPermission.
  IF v_role = 'super_admin' THEN
    RETURN true;
  END IF;

  -- 1) Surcharge individuelle (accord OU refus explicite) : elle prime.
  SELECT granted INTO v_override
  FROM public.user_permissions
  WHERE user_id = v_uid AND permission = p_perm
  LIMIT 1;
  IF FOUND THEN
    RETURN COALESCE(v_override, false);
  END IF;

  -- 2) Ligne du rôle pour CETTE permission, si elle existe.
  SELECT granted INTO v_role_grant
  FROM public.role_permissions
  WHERE role = v_role AND permission = p_perm
  LIMIT 1;
  IF FOUND THEN
    RETURN COALESCE(v_role_grant, false);
  END IF;

  -- 3) Défaut du code (DEFAULT_ROLE_PERMISSIONS) : accounting.* = admin.
  RETURN v_role = 'admin' AND p_perm LIKE 'accounting.%';
END;
$$;

GRANT EXECUTE ON FUNCTION public.compta_has_permission(text) TO authenticated;

-- ----------------------------------------------------------------
-- Vérification : rôles configurés auxquels il manque des lignes
-- (ces permissions suivent désormais le défaut du code au lieu d'être refusées)
-- ----------------------------------------------------------------
SELECT role, COUNT(*) AS lignes
FROM public.role_permissions
GROUP BY role
ORDER BY role;

-- ================================================================
-- RH — règles d'accès en base pilotées par les permissions granulaires
-- ================================================================
-- À exécuter dans l'éditeur SQL Supabase APRÈS relecture.
-- Idempotent (CREATE OR REPLACE, DROP POLICY IF EXISTS). Aucune donnée modifiée.
-- Pré-requis : tables user_permissions et role_permissions (add_user_permissions.sql,
-- add_role_permissions.sql).
--
-- Avant : toutes les tables RH étaient ouvertes « en bloc » aux rôles
-- supervisor/admin/super_admin. L'écran de gestion des permissions ne pouvait
-- donc rien y changer : retirer hr.payroll à un superviseur n'empêchait pas
-- une lecture directe des bulletins via l'API Supabase, et accorder hr.view à
-- un agent ouvrait la page mais renvoyait des tables vides.
--
-- Après : chaque table suit la permission correspondante, résolue comme côté
-- application (lib/rolePermissions.ts → resolvePermission) :
--   surcharge individuelle > ligne du rôle > défaut du code > refus.
-- Les défauts du code donnent hr.* et performance.view à supervisor et admin :
-- personne ne gagne ni ne perd d'accès à l'exécution de ce script.
--
--   table                      lecture                          écriture
--   employees                  hr.view | performance.view       hr.employees
--   daily_reports              hr.view | performance.view       hr.employees
--   leave_requests             hr.view                          hr.leaves
--   payslips                   hr.payroll                       hr.payroll
--   hr_deduction_occurrences   hr.payroll                       hr.payroll
--   hr_deduction_rules         hr.payroll | hr.config           hr.config
--   hr_payment_schedules       hr.payroll | hr.config           hr.config
--   hr_employee_pay_config     hr.payroll | hr.config           hr.config
--   hr_employee_evaluations    hr.evaluations | performance.view hr.evaluations
--
-- performance.view garde la lecture des employés, rapports et évaluations :
-- l'écran Performances calcule son indice employé à partir de ces tables.
--
-- Le service role (routes d'API, triggers SECURITY DEFINER) n'est pas soumis
-- à la RLS : génération des bulletins, PIN, rapports publics inchangés.
--
-- Retour arrière : réexécuter les sections RLS de add_hr_module.sql,
-- add_hr_payroll_config.sql et add_hr_employee_evaluations.sql, puis
-- DROP FUNCTION public.hr_has_permission(text).

-- ================================================================
-- 1) Résolution d'une permission RH pour l'appelant
-- ================================================================
CREATE OR REPLACE FUNCTION public.hr_has_permission(p_perm text)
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
  v_grant boolean;
BEGIN
  -- Ne résout que les permissions RH : les défauts ci-dessous ne valent que pour elles.
  IF p_perm IS NULL OR NOT (p_perm LIKE 'hr.%' OR p_perm = 'performance.view') THEN
    RETURN false;
  END IF;

  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  -- Rôle et statut lus dans public.users, pas dans le JWT : un compte
  -- désactivé ou rétrogradé perd l'accès immédiatement.
  SELECT role, COALESCE(is_active, true) INTO v_role, v_active
  FROM public.users
  WHERE id = v_uid;

  -- Un compte étudiant n'a jamais accès aux données RH, même si une
  -- permission lui a été accordée par erreur dans l'écran des permissions.
  IF v_role IS NULL OR NOT v_active OR v_role = 'student' THEN
    RETURN false;
  END IF;

  -- Verrou anti-lockout, comme côté application.
  IF v_role = 'super_admin' THEN
    RETURN true;
  END IF;

  -- 1) Surcharge individuelle (accord OU refus explicite).
  SELECT granted INTO v_grant
  FROM public.user_permissions
  WHERE user_id = v_uid AND permission = p_perm
  LIMIT 1;
  IF FOUND THEN
    RETURN COALESCE(v_grant, false);
  END IF;

  -- 2) Ligne du rôle pour CETTE permission, si elle existe.
  SELECT granted INTO v_grant
  FROM public.role_permissions
  WHERE role = v_role AND permission = p_perm
  LIMIT 1;
  IF FOUND THEN
    RETURN COALESCE(v_grant, false);
  END IF;

  -- 3) Défaut du code (DEFAULT_ROLE_PERMISSIONS) : RH et performances
  --    pour supervisor et admin.
  RETURN v_role IN ('supervisor', 'admin');
END;
$$;

REVOKE ALL ON FUNCTION public.hr_has_permission(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hr_has_permission(text) TO authenticated;

-- ================================================================
-- 2) Policies par table (lecture / écriture séparées)
-- ================================================================

-- ---- employees -------------------------------------------------
DROP POLICY IF EXISTS "hr_employees_all"    ON public.employees;
DROP POLICY IF EXISTS "hr_employees_select" ON public.employees;
DROP POLICY IF EXISTS "hr_employees_write"  ON public.employees;
CREATE POLICY "hr_employees_select" ON public.employees
  FOR SELECT
  USING (public.hr_has_permission('hr.view') OR public.hr_has_permission('performance.view'));
CREATE POLICY "hr_employees_write" ON public.employees
  FOR ALL
  USING (public.hr_has_permission('hr.employees'))
  WITH CHECK (public.hr_has_permission('hr.employees'));

-- ---- daily_reports ---------------------------------------------
DROP POLICY IF EXISTS "hr_daily_reports_all"    ON public.daily_reports;
DROP POLICY IF EXISTS "hr_daily_reports_select" ON public.daily_reports;
DROP POLICY IF EXISTS "hr_daily_reports_write"  ON public.daily_reports;
CREATE POLICY "hr_daily_reports_select" ON public.daily_reports
  FOR SELECT
  USING (public.hr_has_permission('hr.view') OR public.hr_has_permission('performance.view'));
CREATE POLICY "hr_daily_reports_write" ON public.daily_reports
  FOR ALL
  USING (public.hr_has_permission('hr.employees'))
  WITH CHECK (public.hr_has_permission('hr.employees'));

-- ---- leave_requests --------------------------------------------
DROP POLICY IF EXISTS "hr_leave_requests_all"    ON public.leave_requests;
DROP POLICY IF EXISTS "hr_leave_requests_select" ON public.leave_requests;
DROP POLICY IF EXISTS "hr_leave_requests_write"  ON public.leave_requests;
CREATE POLICY "hr_leave_requests_select" ON public.leave_requests
  FOR SELECT
  USING (public.hr_has_permission('hr.view'));
CREATE POLICY "hr_leave_requests_write" ON public.leave_requests
  FOR ALL
  USING (public.hr_has_permission('hr.leaves'))
  WITH CHECK (public.hr_has_permission('hr.leaves'));

-- ---- payslips --------------------------------------------------
DROP POLICY IF EXISTS "hr_payslips_all" ON public.payslips;
CREATE POLICY "hr_payslips_all" ON public.payslips
  FOR ALL
  USING (public.hr_has_permission('hr.payroll'))
  WITH CHECK (public.hr_has_permission('hr.payroll'));

-- ---- hr_deduction_occurrences ----------------------------------
DROP POLICY IF EXISTS "hr_ded_occ_all" ON public.hr_deduction_occurrences;
CREATE POLICY "hr_ded_occ_all" ON public.hr_deduction_occurrences
  FOR ALL
  USING (public.hr_has_permission('hr.payroll'))
  WITH CHECK (public.hr_has_permission('hr.payroll'));

-- ---- configuration de paie : règles, échéanciers, config employé ----
DROP POLICY IF EXISTS "hr_ded_rules_all"    ON public.hr_deduction_rules;
DROP POLICY IF EXISTS "hr_ded_rules_select" ON public.hr_deduction_rules;
DROP POLICY IF EXISTS "hr_ded_rules_write"  ON public.hr_deduction_rules;
CREATE POLICY "hr_ded_rules_select" ON public.hr_deduction_rules
  FOR SELECT
  USING (public.hr_has_permission('hr.payroll') OR public.hr_has_permission('hr.config'));
CREATE POLICY "hr_ded_rules_write" ON public.hr_deduction_rules
  FOR ALL
  USING (public.hr_has_permission('hr.config'))
  WITH CHECK (public.hr_has_permission('hr.config'));

DROP POLICY IF EXISTS "hr_schedules_all"    ON public.hr_payment_schedules;
DROP POLICY IF EXISTS "hr_schedules_select" ON public.hr_payment_schedules;
DROP POLICY IF EXISTS "hr_schedules_write"  ON public.hr_payment_schedules;
CREATE POLICY "hr_schedules_select" ON public.hr_payment_schedules
  FOR SELECT
  USING (public.hr_has_permission('hr.payroll') OR public.hr_has_permission('hr.config'));
CREATE POLICY "hr_schedules_write" ON public.hr_payment_schedules
  FOR ALL
  USING (public.hr_has_permission('hr.config'))
  WITH CHECK (public.hr_has_permission('hr.config'));

DROP POLICY IF EXISTS "hr_pay_config_all"    ON public.hr_employee_pay_config;
DROP POLICY IF EXISTS "hr_pay_config_select" ON public.hr_employee_pay_config;
DROP POLICY IF EXISTS "hr_pay_config_write"  ON public.hr_employee_pay_config;
CREATE POLICY "hr_pay_config_select" ON public.hr_employee_pay_config
  FOR SELECT
  USING (public.hr_has_permission('hr.payroll') OR public.hr_has_permission('hr.config'));
CREATE POLICY "hr_pay_config_write" ON public.hr_employee_pay_config
  FOR ALL
  USING (public.hr_has_permission('hr.config'))
  WITH CHECK (public.hr_has_permission('hr.config'));

-- ---- hr_employee_evaluations -----------------------------------
DROP POLICY IF EXISTS "hr_eval_all"    ON public.hr_employee_evaluations;
DROP POLICY IF EXISTS "hr_eval_select" ON public.hr_employee_evaluations;
DROP POLICY IF EXISTS "hr_eval_write"  ON public.hr_employee_evaluations;
CREATE POLICY "hr_eval_select" ON public.hr_employee_evaluations
  FOR SELECT
  USING (public.hr_has_permission('hr.evaluations') OR public.hr_has_permission('performance.view'));
CREATE POLICY "hr_eval_write" ON public.hr_employee_evaluations
  FOR ALL
  USING (public.hr_has_permission('hr.evaluations'))
  WITH CHECK (public.hr_has_permission('hr.evaluations'));

-- ================================================================
-- 3) Fonctions SECURITY DEFINER appelables par n'importe qui
-- ================================================================
-- Postgres accorde EXECUTE à PUBLIC par défaut, et Supabase expose les
-- fonctions du schéma public via son API — y compris avec la clé anon,
-- publique par nature. Ces deux fonctions contournent la RLS :
--   - hr_generate_due_payslips : crée des bulletins (et, par trigger, des
--     sorties comptables) sans passer par /api/hr/generate-payslips ni par
--     la vérification hr.payroll ;
--   - hr_employee_monthly_summary : lit la synthèse mensuelle d'un employé.
-- Seule la route d'API (service role) appelle la première ; la seconde
-- n'est appelée nulle part dans le code.
DO $$
DECLARE
  fn regprocedure;
BEGIN
  FOR fn IN
    SELECT p.oid::regprocedure
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname IN ('hr_generate_due_payslips', 'hr_employee_monthly_summary')
  LOOP
    EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', fn);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', fn);
  END LOOP;
END;
$$;

-- ================================================================
-- Vérification
-- ================================================================
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('employees', 'daily_reports', 'leave_requests', 'payslips',
                    'hr_deduction_occurrences', 'hr_deduction_rules',
                    'hr_payment_schedules', 'hr_employee_pay_config',
                    'hr_employee_evaluations')
ORDER BY tablename, policyname;

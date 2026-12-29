-- ================================================================
-- Restreint public.reconcile_comptabilite_solde()
-- ================================================================
-- La fonction est SECURITY DEFINER et renvoie le solde de la caisse en FCFA.
-- Les migrations add_accounting_currency.sql et add_treasury_balance_cache.sql
-- l'avaient ouverte à tout compte connecté (GRANT ... TO authenticated), et
-- PostgreSQL l'ouvre aussi à PUBLIC par défaut : n'importe quel compte, même
-- étudiant, pouvait l'appeler par RPC et lire le solde de trésorerie.
--
-- L'application ne l'appelle pas : elle sert uniquement à la maintenance
-- (éditeur SQL ou service_role). On retire donc l'accès aux clients.
-- ================================================================

REVOKE ALL ON FUNCTION public.reconcile_comptabilite_solde() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.reconcile_comptabilite_solde() FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reconcile_comptabilite_solde() TO service_role;

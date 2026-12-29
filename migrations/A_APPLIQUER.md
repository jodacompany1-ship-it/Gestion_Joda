# Migrations à appliquer

État au 29/12/2026, après la fusion de `feat/compta-tracabilite-sorties` dans `main`.

Toutes se lancent dans **Supabase › SQL Editor**, une par une, dans l'ordre ci-dessous.
Elles sont toutes réexécutables sans risque (idempotentes).

> Préalable : le projet Supabase doit être rétabli (il ne répond plus, d'où l'échec des connexions).

## Déjà appliquées (pour mémoire)

D'après l'en-tête de `pause_controles_compta.sql` :

- `add_sorties_tracabilite_phase1.sql`
- `add_bons_caisse_phase2.sql`
- `add_controle_tresorerie_phase3.sql`
- `pause_controles_compta.sql` : les contrôles comptables sont **en pause**
  tant que l'ancien code est en ligne.

## À appliquer

| # | Fichier | Quand | Effet |
|---|---------|-------|-------|
| 1 | `reprise_controles_compta.sql` | **Juste après** le déploiement du nouveau code (web + apps mobiles) | Remet en marche les contrôles des sorties d'argent : justificatif et bénéficiaire obligatoires, pas d'auto-validation, sortie validée verrouillée. |
| 2 | `fix_permission_fallback_per_permission.sql` | Avec le n° 1 | Les autorisations ajoutées récemment (remise d'argent de la caisse, clôture du mois…) ne sont plus refusées aux rôles déjà configurés. |
| 3 | `harden_rls_hr_permissions.sql` | Après vérification ci-dessous | Les données RH (employés, congés, paie, évaluations) suivent les autorisations de l'écran de gestion, y compris en accès direct à la base. |
| 4 | `restrict_reconcile_comptabilite_solde.sql` | N'importe quand | Empêche les comptes connectés (étudiants compris) de lire le solde de caisse via la fonction de recalcul. |

### Avant le n° 1

Les sorties saisies pendant la pause et restées « en attente » devront être
complétées (bénéficiaire + justificatif) avant de pouvoir être validées.

### Avant le n° 3

L'écran « Valider les rapports » de l'app des agents lit les rapports
journaliers. D'après les fichiers de migration, les agents n'y ont jamais eu
accès en base : vérifier en production qu'aucune règle supplémentaire ne leur
donne cet accès.

```sql
SELECT policyname, cmd, qual
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'daily_reports';
```

Si une règle ouvre la table aux agents, la signaler avant d'exécuter le n° 3 :
ses nouvelles règles ne donnent cet accès qu'aux comptes ayant l'autorisation
d'ouvrir les ressources humaines ou de voir les performances.

## Après application

Supprimer les lignes correspondantes de ce fichier.

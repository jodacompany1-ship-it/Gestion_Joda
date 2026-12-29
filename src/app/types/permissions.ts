// Système de permissions granulaires

export type Permission = 
  // Étudiants
  | 'students.view'
  | 'students.create'
  | 'students.edit'
  | 'students.delete'
  
  // Candidatures
  | 'applications.view'
  | 'applications.create'
  | 'applications.edit'
  | 'applications.delete'
  
  // Dossiers
  | 'dossiers.view'
  | 'dossiers.create'
  | 'dossiers.edit'
  | 'dossiers.delete'
  | 'dossiers.validate'
  
  // Universités
  | 'universities.view'
  | 'universities.create'
  | 'universities.edit'
  | 'universities.delete'
  
  // Paiements
  | 'payments.view'
  | 'payments.create'
  | 'payments.edit'
  | 'payments.delete'
  | 'payments.validate'
  
  // Comptabilité
  | 'accounting.view'
  | 'accounting.create'
  | 'accounting.edit'
  | 'accounting.delete'
  | 'accounting.validate'
  | 'accounting.export'
  | 'accounting.disburse'
  | 'accounting.close'
  
  // Utilisateurs
  | 'users.view'
  | 'users.create'
  | 'users.edit'
  | 'users.delete'
  | 'users.manage_permissions'
  
  // Rapports
  | 'reports.view'
  | 'reports.export'
  
  // Logs
  | 'logs.view'
  
  // Stockage
  | 'storage.view'
  | 'storage.manage'

  // Communication (messagerie étudiants + SMS)
  | 'communication.view'
  | 'communication.send'

  // Newsletter
  | 'newsletter.view'
  | 'newsletter.send'

  // Cours de langues
  | 'courses.view'
  | 'courses.manage'

  // Performances de l'équipe
  | 'performance.view'

  // Ressources humaines
  | 'hr.view'
  | 'hr.employees'
  | 'hr.leaves'
  | 'hr.payroll'
  | 'hr.evaluations'
  | 'hr.config'

  // Configuration des frais (tranches, pénalités, délais)
  | 'fee_config.view'
  | 'fee_config.edit';

export interface UserPermissions {
  userId: string;
  permissions: Permission[];
  customPermissions?: Permission[];
  deniedPermissions?: Permission[];
}

// Permissions par défaut par rôle
export const DEFAULT_ROLE_PERMISSIONS: Record<string, Permission[]> = {
  student: [
    'applications.view',
    'dossiers.view',
    'payments.view',
  ],
  
  agent: [
    'students.view',
    'students.create',
    'students.edit',
    // Candidatures : réservées au super_admin (ou comptes explicitement autorisés)
    'dossiers.view',
    'dossiers.create',
    'dossiers.edit',
    'universities.view',
    'payments.view',
    'payments.create',
    'payments.edit',
    // Communication / cours : mêmes accès qu'avant (gardes de rôle « agent »)
    'communication.view',
    'communication.send',
    'newsletter.view',
    'newsletter.send',
    'courses.view',
    'courses.manage',
  ],

  supervisor: [
    'students.view',
    'students.create',
    'students.edit',
    'students.delete',
    // Candidatures : réservées au super_admin (ou comptes explicitement autorisés)
    'dossiers.view',
    'dossiers.create',
    'dossiers.edit',
    'dossiers.delete',
    'dossiers.validate',
    'universities.view',
    'universities.create',
    'universities.edit',
    'payments.view',
    'payments.create',
    'payments.edit',
    'payments.validate',
    // Comptabilité : réservée à admin/super_admin (ou comptes explicitement autorisés)
    'reports.view',
    'reports.export',
    // Communication : consultation seulement, l'envoi (SMS, messages) était refusé
    // au superviseur par l'API ; un admin peut l'accorder.
    'communication.view',
    'newsletter.view',
    'newsletter.send',
    'courses.view',
    'courses.manage',
    // Performances + RH : accès historique du superviseur
    'performance.view',
    'hr.view',
    'hr.employees',
    'hr.leaves',
    'hr.payroll',
    'hr.evaluations',
    'hr.config',
  ],

  admin: [
    'students.view',
    'students.create',
    'students.edit',
    'students.delete',
    // Candidatures : réservées au super_admin (ou comptes explicitement autorisés)
    'dossiers.view',
    'dossiers.create',
    'dossiers.edit',
    'dossiers.delete',
    'dossiers.validate',
    'universities.view',
    'universities.create',
    'universities.edit',
    'universities.delete',
    'payments.view',
    'payments.create',
    'payments.edit',
    'payments.delete',
    'payments.validate',
    'accounting.view',
    'accounting.create',
    'accounting.edit',
    'accounting.delete',
    'accounting.validate',
    'accounting.export',
    'accounting.disburse',
    'accounting.close',
    'users.view',
    'users.create',
    'users.edit',
    'users.delete',
    'users.manage_permissions',
    'reports.view',
    'reports.export',
    'logs.view',
    'storage.view',
    'storage.manage',
    // Modules ajoutés : accès historique de l'admin
    'communication.view',
    'communication.send',
    'newsletter.view',
    'newsletter.send',
    'courses.view',
    'courses.manage',
    'performance.view',
    'hr.view',
    'hr.employees',
    'hr.leaves',
    'hr.payroll',
    'hr.evaluations',
    'hr.config',
    'fee_config.view',
    'fee_config.edit',
  ],
  
  super_admin: [
    'students.view',
    'students.create',
    'students.edit',
    'students.delete',
    'applications.view',
    'applications.create',
    'applications.edit',
    'applications.delete',
    'dossiers.view',
    'dossiers.create',
    'dossiers.edit',
    'dossiers.delete',
    'dossiers.validate',
    'universities.view',
    'universities.create',
    'universities.edit',
    'universities.delete',
    'payments.view',
    'payments.create',
    'payments.edit',
    'payments.delete',
    'payments.validate',
    'accounting.view',
    'accounting.create',
    'accounting.edit',
    'accounting.delete',
    'accounting.validate',
    'accounting.export',
    'accounting.disburse',
    'accounting.close',
    'users.view',
    'users.create',
    'users.edit',
    'users.delete',
    'users.manage_permissions',
    'reports.view',
    'reports.export',
    'logs.view',
    'storage.view',
    'storage.manage',
    'communication.view',
    'communication.send',
    'newsletter.view',
    'newsletter.send',
    'courses.view',
    'courses.manage',
    'performance.view',
    'hr.view',
    'hr.employees',
    'hr.leaves',
    'hr.payroll',
    'hr.evaluations',
    'hr.config',
    'fee_config.view',
    'fee_config.edit',
  ],
};

// Labels des permissions
export const PERMISSION_LABELS: Record<Permission, string> = {
  'students.view': 'Voir les étudiants',
  'students.create': 'Créer des étudiants',
  'students.edit': 'Modifier les étudiants',
  'students.delete': 'Supprimer les étudiants',
  
  'applications.view': 'Voir les candidatures',
  'applications.create': 'Créer des candidatures',
  'applications.edit': 'Modifier les candidatures',
  'applications.delete': 'Supprimer les candidatures',
  
  'dossiers.view': 'Voir les dossiers',
  'dossiers.create': 'Créer des dossiers',
  'dossiers.edit': 'Modifier les dossiers',
  'dossiers.delete': 'Supprimer les dossiers',
  'dossiers.validate': 'Valider les dossiers',
  
  'universities.view': 'Voir les universités',
  'universities.create': 'Créer des universités',
  'universities.edit': 'Modifier les universités',
  'universities.delete': 'Supprimer les universités',
  
  'payments.view': 'Voir les paiements',
  'payments.create': 'Créer des paiements',
  'payments.edit': 'Modifier les paiements',
  'payments.delete': 'Supprimer les paiements',
  'payments.validate': 'Valider les paiements',
  
  'accounting.view': 'Voir la comptabilité',
  'accounting.create': 'Créer des écritures',
  'accounting.edit': 'Modifier la comptabilité',
  'accounting.delete': 'Annuler / supprimer des écritures',
  'accounting.validate': 'Valider la comptabilité',
  'accounting.export': 'Exporter la comptabilité',
  'accounting.disburse': 'Décaisser (bons de caisse)',
  'accounting.close': 'Clôturer un mois comptable',
  
  'users.view': 'Voir les utilisateurs',
  'users.create': 'Créer des utilisateurs',
  'users.edit': 'Modifier les utilisateurs',
  'users.delete': 'Supprimer les utilisateurs',
  'users.manage_permissions': 'Gérer les permissions',
  
  'reports.view': 'Voir les rapports',
  'reports.export': 'Exporter les rapports',
  
  'logs.view': 'Voir les logs',
  
  'storage.view': 'Voir le stockage',
  'storage.manage': 'Gérer le stockage',

  'communication.view': 'Voir la messagerie étudiants',
  'communication.send': 'Envoyer messages et SMS',

  'newsletter.view': 'Voir la newsletter',
  'newsletter.send': 'Envoyer des campagnes',

  'courses.view': 'Voir les cours de langues',
  'courses.manage': 'Gérer les cours de langues',

  'performance.view': "Voir les performances de l'équipe",

  'hr.view': 'Accéder aux ressources humaines',
  'hr.employees': 'Gérer les employés',
  'hr.leaves': 'Traiter les congés',
  'hr.payroll': 'Gérer la paie',
  'hr.evaluations': 'Évaluer les employés',
  'hr.config': 'Configurer les RH',

  'fee_config.view': 'Voir la configuration des frais',
  'fee_config.edit': 'Modifier la configuration des frais',
};

// Descriptions : ce que chaque permission autorise concrètement, affiché en
// info-bulle/aide dans l'écran de gestion des permissions.
export const PERMISSION_DESCRIPTIONS: Record<Permission, string> = {
  'students.view': "Consulter la liste des étudiants et leurs fiches détaillées.",
  'students.create': "Enregistrer de nouveaux étudiants dans le système.",
  'students.edit': "Modifier les informations d'un étudiant existant.",
  'students.delete': "Supprimer définitivement la fiche d'un étudiant.",

  'applications.view': "Consulter les candidatures déposées.",
  'applications.create': "Créer une nouvelle candidature.",
  'applications.edit': "Modifier une candidature et changer son statut.",
  'applications.delete': "Supprimer définitivement une candidature.",

  'dossiers.view': "Consulter les dossiers de bourse et leur avancement.",
  'dossiers.create': "Ouvrir un nouveau dossier de bourse.",
  'dossiers.edit': "Modifier un dossier, ses notes et son statut.",
  'dossiers.delete': "Supprimer définitivement un dossier de bourse.",
  'dossiers.validate': "Valider officiellement un dossier (étape de contrôle).",

  'universities.view': "Consulter les universités partenaires.",
  'universities.create': "Ajouter une nouvelle université partenaire.",
  'universities.edit': "Modifier une université ou l'activer/désactiver.",
  'universities.delete': "Supprimer définitivement une université.",

  'payments.view': "Consulter les frais et l'historique des paiements.",
  'payments.create': "Enregistrer un nouveau paiement de frais.",
  'payments.edit': "Modifier un paiement existant.",
  'payments.delete': "Supprimer définitivement un paiement.",
  'payments.validate': "Valider un paiement et lever les pénalités de retard.",

  'accounting.view': "Accéder au livre comptable (entrées et sorties).",
  'accounting.create': "Saisir une nouvelle écriture comptable (une sortie exige bénéficiaire et justificatif).",
  'accounting.edit': "Modifier une entrée, ou une sortie encore en attente (une sortie validée est verrouillée).",
  'accounting.delete': "Annuler une sortie avec motif (elle reste tracée) ou supprimer une entrée.",
  'accounting.validate': "Valider une sortie saisie par un autre compte (contrôle financier).",
  'accounting.export': "Exporter les données comptables (Excel/PDF).",
  'accounting.disburse': "Remettre l'argent d'un bon de caisse approuvé (tenue de la caisse).",
  'accounting.close': "Clôturer un mois terminé : ses écritures sont alors figées (seul un super admin peut le rouvrir).",

  'users.view': "Consulter la liste des comptes utilisateurs.",
  'users.create': "Créer de nouveaux comptes utilisateurs.",
  'users.edit': "Modifier un compte (rôle, infos, statut).",
  'users.delete': "Supprimer définitivement un compte utilisateur.",
  'users.manage_permissions': "Accorder ou retirer les permissions des comptes (cet écran).",

  'reports.view': "Consulter les rapports et indicateurs.",
  'reports.export': "Exporter les rapports générés.",

  'logs.view': "Consulter les journaux d'activité sensibles.",

  'storage.view': "Voir le monitoring du stockage et de la base de données.",
  'storage.manage': "Gérer le stockage (nettoyage, opérations de maintenance).",

  'communication.view': "Ouvrir la messagerie et consulter les conversations avec les étudiants.",
  'communication.send': "Envoyer des messages et des SMS aux étudiants (consomme le crédit SMS).",

  'newsletter.view': "Consulter les campagnes email et les relances automatiques.",
  'newsletter.send': "Créer et envoyer des campagnes email aux étudiants.",

  'courses.view': "Consulter les inscriptions aux cours de Mandarin et d'Anglais.",
  'courses.manage': "Inscrire, modifier et marquer comme payées les inscriptions aux cours.",

  'performance.view': "Consulter les indicateurs de toute l'équipe (lit aussi employés, rapports d'activité et notes d'évaluation).",

  'hr.view': "Ouvrir le module RH : fiches employés, congés et rapports d'activité, en lecture.",
  'hr.employees': "Créer, modifier et archiver les fiches employés, saisir ou supprimer leurs rapports d'activité, régénérer leur PIN.",
  'hr.leaves': "Saisir, approuver, refuser et supprimer les demandes de congé.",
  'hr.payroll': "Voir, générer, modifier et envoyer les bulletins de paie ; gérer les retenues et le bilan annuel.",
  'hr.evaluations': "Consulter, saisir et supprimer les évaluations des employés.",
  'hr.config': "Modifier les paramètres de paie : règles de retenue, échéanciers, configuration par employé.",

  'fee_config.view': "Consulter les tranches, pénalités et délais de paiement.",
  'fee_config.edit': "Modifier les tranches, pénalités et délais de paiement.",
};

// Groupes de permissions
export const PERMISSION_GROUPS = {
  'Étudiants': ['students.view', 'students.create', 'students.edit', 'students.delete'],
  'Candidatures': ['applications.view', 'applications.create', 'applications.edit', 'applications.delete'],
  'Dossiers': ['dossiers.view', 'dossiers.create', 'dossiers.edit', 'dossiers.delete', 'dossiers.validate'],
  'Universités': ['universities.view', 'universities.create', 'universities.edit', 'universities.delete'],
  'Paiements': ['payments.view', 'payments.create', 'payments.edit', 'payments.delete', 'payments.validate'],
  'Comptabilité': ['accounting.view', 'accounting.create', 'accounting.edit', 'accounting.delete', 'accounting.validate', 'accounting.export', 'accounting.disburse', 'accounting.close'],
  'Utilisateurs': ['users.view', 'users.create', 'users.edit', 'users.delete', 'users.manage_permissions'],
  'Rapports': ['reports.view', 'reports.export'],
  'Communication': ['communication.view', 'communication.send', 'newsletter.view', 'newsletter.send'],
  'Cours de langues': ['courses.view', 'courses.manage'],
  'Ressources humaines': ['hr.view', 'hr.employees', 'hr.leaves', 'hr.payroll', 'hr.evaluations', 'hr.config', 'performance.view'],
  'Configuration des frais': ['fee_config.view', 'fee_config.edit'],
  'Système': ['logs.view', 'storage.view', 'storage.manage'],
} as const;

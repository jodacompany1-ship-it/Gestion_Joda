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

// Libellés affichés dans l'écran des autorisations : courts, en langage courant.
export const PERMISSION_LABELS: Record<Permission, string> = {
  'students.view': "Consulter les étudiants",
  'students.create': "Inscrire un étudiant",
  'students.edit': "Modifier un étudiant",
  'students.delete': "Supprimer un étudiant",
  'applications.view': "Consulter les candidatures",
  'applications.create': "Enregistrer une candidature",
  'applications.edit': "Traiter les candidatures",
  'applications.delete': "Supprimer une candidature",
  'dossiers.view': "Consulter les dossiers de bourse",
  'dossiers.create': "Ouvrir un dossier de bourse",
  'dossiers.edit': "Faire avancer les dossiers",
  'dossiers.delete': "Supprimer un dossier",
  'dossiers.validate': "Valider les dossiers",
  'universities.view': "Consulter les universités",
  'universities.create': "Ajouter une université",
  'universities.edit': "Modifier une université",
  'universities.delete': "Supprimer une université",
  'payments.view': "Consulter les paiements",
  'payments.create': "Enregistrer un paiement",
  'payments.edit': "Modifier un paiement",
  'payments.delete': "Supprimer un paiement",
  'payments.validate': "Valider les paiements",
  'accounting.view': "Consulter la comptabilité",
  'accounting.create': "Saisir une opération",
  'accounting.edit': "Corriger une opération",
  'accounting.delete': "Annuler une opération",
  'accounting.validate': "Valider les dépenses",
  'accounting.export': "Exporter la comptabilité",
  'accounting.disburse': "Remettre l'argent de la caisse",
  'accounting.close': "Clôturer un mois",
  'users.view': "Consulter les comptes",
  'users.create': "Créer un compte",
  'users.edit': "Modifier un compte",
  'users.delete': "Supprimer un compte",
  'users.manage_permissions': "Gérer les autorisations",
  'reports.view': "Consulter les rapports",
  'reports.export': "Exporter les rapports",
  'logs.view': "Consulter l'historique des actions",
  'storage.view': "Suivre l'espace de stockage",
  'storage.manage': "Faire de la place",
  'communication.view': "Lire la messagerie",
  'communication.send': "Envoyer messages et SMS",
  'newsletter.view': "Consulter la newsletter",
  'newsletter.send': "Envoyer une newsletter",
  'courses.view': "Consulter les cours de langues",
  'courses.manage': "Gérer les cours de langues",
  'performance.view': "Voir les performances de l'équipe",
  'hr.view': "Ouvrir les ressources humaines",
  'hr.employees': "Gérer les employés",
  'hr.leaves': "Gérer les congés",
  'hr.payroll': "Gérer la paie et les salaires",
  'hr.evaluations': "Évaluer les employés",
  'hr.config': "Régler les paramètres de paie",
  'fee_config.view': "Consulter les tarifs",
  'fee_config.edit': "Modifier les tarifs",
};

// Descriptions : ce que chaque permission permet concrètement, en langage
// courant (affichées sous le libellé dans l'écran des autorisations).
export const PERMISSION_DESCRIPTIONS: Record<Permission, string> = {
  'students.view': "Voir la liste des étudiants et ouvrir leur fiche.",
  'students.create': "Ajouter un nouvel étudiant.",
  'students.edit': "Corriger ou compléter les informations d'un étudiant.",
  'students.delete': "Effacer définitivement la fiche d'un étudiant.",
  'applications.view': "Voir les candidatures reçues.",
  'applications.create': "Ajouter une nouvelle candidature.",
  'applications.edit': "Modifier une candidature et faire avancer son statut.",
  'applications.delete': "Effacer définitivement une candidature.",
  'dossiers.view': "Voir les dossiers et leur avancement.",
  'dossiers.create': "Créer un nouveau dossier pour un étudiant.",
  'dossiers.edit': "Modifier un dossier, ajouter des notes, changer son étape.",
  'dossiers.delete': "Effacer définitivement un dossier de bourse.",
  'dossiers.validate': "Donner l'accord final sur un dossier après contrôle.",
  'universities.view': "Voir les universités partenaires.",
  'universities.create': "Enregistrer une nouvelle université partenaire.",
  'universities.edit': "Changer les informations d'une université, l'activer ou la désactiver.",
  'universities.delete': "Effacer définitivement une université partenaire.",
  'payments.view': "Voir les frais des étudiants et ce qu'ils ont déjà payé.",
  'payments.create': "Saisir un paiement reçu d'un étudiant.",
  'payments.edit': "Corriger un paiement déjà enregistré.",
  'payments.delete': "Effacer définitivement un paiement.",
  'payments.validate': "Confirmer un paiement déclaré par un étudiant et annuler des pénalités de retard.",
  'accounting.view': "Voir le livre de caisse : l'argent qui entre et les dépenses.",
  'accounting.create': "Enregistrer une entrée d'argent ou une dépense. Une dépense demande un bénéficiaire et un justificatif.",
  'accounting.edit': "Modifier une entrée, ou une dépense pas encore validée. Une dépense validée ne peut plus être modifiée.",
  'accounting.delete': "Annuler une dépense en indiquant pourquoi (elle reste visible), ou supprimer une entrée.",
  'accounting.validate': "Approuver une dépense saisie par quelqu'un d'autre (double contrôle).",
  'accounting.export': "Télécharger les opérations en Excel ou en PDF.",
  'accounting.disburse': "Donner l'argent d'une avance déjà approuvée et tenir la caisse.",
  'accounting.close': "Figer les opérations d'un mois terminé. Seul un super admin peut le rouvrir.",
  'users.view': "Voir la liste des comptes du personnel et des étudiants.",
  'users.create': "Ouvrir un accès pour une nouvelle personne.",
  'users.edit': "Changer le rôle ou les informations d'un compte, l'activer ou le désactiver.",
  'users.delete': "Effacer définitivement un compte.",
  'users.manage_permissions': "Décider qui a accès à quoi (cet écran).",
  'reports.view': "Voir les rapports et les chiffres clés.",
  'reports.export': "Télécharger les rapports.",
  'logs.view': "Voir qui a fait quoi, et quand, pour les actions sensibles.",
  'storage.view': "Voir la place occupée par les fichiers et les données.",
  'storage.manage': "Supprimer les fichiers inutiles et lancer l'entretien du stockage.",
  'communication.view': "Voir les conversations avec les étudiants.",
  'communication.send': "Écrire aux étudiants par message ou par SMS (les SMS sont payants).",
  'newsletter.view': "Voir les campagnes d'emails et les relances automatiques.",
  'newsletter.send': "Rédiger et envoyer un email à un groupe d'étudiants.",
  'courses.view': "Voir les inscriptions aux cours de mandarin et d'anglais.",
  'courses.manage': "Inscrire un étudiant à un cours et noter ses paiements.",
  'performance.view': "Voir les résultats et les notes de chaque membre de l'équipe.",
  'hr.view': "Voir les employés, leurs congés et leurs rapports d'activité.",
  'hr.employees': "Ajouter, modifier ou archiver un employé ; gérer ses rapports d'activité et son code d'accès.",
  'hr.leaves': "Saisir, accepter ou refuser les demandes de congé.",
  'hr.payroll': "Voir les salaires, préparer et envoyer les fiches de paie, gérer les retenues.",
  'hr.evaluations': "Voir et donner les notes des employés.",
  'hr.config': "Définir les règles de retenue et le calendrier de paie.",
  'fee_config.view': "Voir les montants, les tranches de paiement et les pénalités de retard.",
  'fee_config.edit': "Changer les montants, les tranches de paiement et les pénalités de retard.",
};

// Groupes affichés dans l'écran des autorisations (titres en langage courant).
export const PERMISSION_GROUPS = {
  "Étudiants": ['students.view', 'students.create', 'students.edit', 'students.delete'],
  "Candidatures": ['applications.view', 'applications.create', 'applications.edit', 'applications.delete'],
  "Dossiers de bourse": ['dossiers.view', 'dossiers.create', 'dossiers.edit', 'dossiers.delete', 'dossiers.validate'],
  "Universités partenaires": ['universities.view', 'universities.create', 'universities.edit', 'universities.delete'],
  "Paiements des étudiants": ['payments.view', 'payments.create', 'payments.edit', 'payments.delete', 'payments.validate'],
  "Comptabilité et caisse": ['accounting.view', 'accounting.create', 'accounting.edit', 'accounting.delete', 'accounting.validate', 'accounting.export', 'accounting.disburse', 'accounting.close'],
  "Comptes et autorisations": ['users.view', 'users.create', 'users.edit', 'users.delete', 'users.manage_permissions'],
  "Rapports": ['reports.view', 'reports.export'],
  "Communication": ['communication.view', 'communication.send', 'newsletter.view', 'newsletter.send'],
  "Cours de langues": ['courses.view', 'courses.manage'],
  "Ressources humaines": ['hr.view', 'hr.employees', 'hr.leaves', 'hr.payroll', 'hr.evaluations', 'hr.config', 'performance.view'],
  "Tarifs et frais": ['fee_config.view', 'fee_config.edit'],
  "Historique et stockage": ['logs.view', 'storage.view', 'storage.manage'],
} as const;

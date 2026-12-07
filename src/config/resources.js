const field = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });
const col = (field, header, sort = false) => ({ field, header, sort });
const code = field('code', 'Code', 'text', { required: true, pattern: '[A-Z][A-Z0-9_]{1,79}', max: 80 });
const description = field('description', 'Description', 'textarea', { max: 255 });
export const statuses = ['CREATED', 'EMAIL_VERIFICATION_PENDING', 'EMAIL_VERIFIED', 'PROFILE_INCOMPLETE', 'PENDING_APPROVAL', 'ACTIVE', 'PASSWORD_EXPIRED', 'DISABLED', 'LOCKED', 'SUSPENDED', 'INACTIVE', 'TERMINATED', 'ARCHIVED', 'DELETED'];
export const definitions = {
    users: {
        title: 'Liste des utilisateurs',
        key: 'id',
        sort: 'createdAt,desc',
        prefix: 'USER',
        columns: [col('id', 'ID', true), col('login', 'Login', true), col('email', 'Email', true), col('lastname', 'Nom', true), col('firstname', 'Prénoms', true), col('phone', 'Téléphone'), col('profile', 'Profil'), col('status', 'Statut')],
        fields: [
            field('lastname', 'Nom', 'text', { required: true }),
            field('firstname', 'Prénoms', 'text', { required: true }),
            field('login', 'Login', 'text', { required: true }),
            field('email', 'Email', 'email', { required: true }),
            field('phone', 'Téléphone', 'text', { required: true }),
            field('profile', 'Profil', 'remote', { resource: 'profiles', default: 'CUSTOMERS', createRequired: true, optionLabel: 'libelleProfile', optionValue: 'nomProfile', permission: 'ROLE_READ' }),
            field('password', 'Mot de passe', 'password', { createRequired: true, hint: 'Laisser vide pour conserver le mot de passe lors d’une modification.' }),
            field('confirmationPassword', 'Confirmer le mot de passe', 'password', { createRequired: true })
        ]
    },
    roles: {
        title: 'Rôles',
        key: 'id',
        sort: 'code,asc',
        prefix: 'ROLE',
        columns: [col('code', 'Code', true), col('description', 'Description'), col('permissions', 'Permissions'), col('system', 'Système')],
        fields: [code, description, field('permissions', 'Permissions', 'remote', { resource: 'permissions', optionLabel: 'code', optionValue: 'code', multiple: true, permission: 'PERMISSION_READ', default: [] })]
    },
    permissions: { title: 'Permissions', key: 'code', sort: 'code,asc', columns: [col('code', 'Code', true), col('description', 'Description')], fields: [] },
    categories: {
        title: 'Catégories de paramètres',
        key: 'id',
        sort: 'code,asc',
        prefix: 'PARAMETER',
        columns: [col('code', 'Code', true), col('label', 'Libellé', true), col('description', 'Description')],
        fields: [{ ...code, pattern: '[A-Z][A-Z0-9_]{1,49}', max: 50 }, field('label', 'Libellé', 'text', { required: true, max: 100 }), { ...description, max: 2000 }]
    },
    parameters: {
        title: 'Paramètres',
        key: 'code',
        sort: 'paramKey,asc',
        prefix: 'PARAMETER',
        columns: [col('code', 'Code', 'paramKey'), col('value', 'Valeur'), col('type', 'Type'), col('category', 'Catégorie'), col('active', 'Actif'), col('sensitive', 'Confidentiel'), col('system', 'Système')],
        fields: [
            { ...code, immutable: true, pattern: '[A-Z][A-Z0-9_]{1,99}', max: 100 },
            field('type', 'Type', 'select', { required: true, immutable: true, options: ['STRING', 'INTEGER', 'DECIMAL', 'BOOLEAN', 'DATE', 'DATETIME', 'JSON'], default: 'STRING' }),
            field('defaultValue', 'Valeur par défaut', 'textarea', { max: 16000, default: '' }),
            field('category', 'Catégorie', 'remote', { required: true, resource: 'categories', optionLabel: 'label', optionValue: 'code', permission: 'PARAMETER_READ' }),
            description,
            field('active', 'Actif', 'boolean', { default: true }),
            field('sensitive', 'Confidentiel', 'boolean', { default: false })
        ]
    },
    profiles: {
        title: 'Gestion des profils',
        key: 'profileId',
        sort: 'nomProfile,asc',
        prefix: 'ROLE',
        columns: [col('nomProfile', 'Nom du profil', true), col('libelleProfile', 'Libellé'), col('menus', 'Menus')],
        fields: [
            field('nomProfile', 'Nom du profil', 'text', { required: true }),
            field('libelleProfile', 'Libellé', 'text', { required: true }),
            field('menuIds', 'Menus', 'remote', { resource: 'menus', optionLabel: 'label', optionValue: 'menuId', multiple: true, permission: 'MENU_READ', default: [] })
        ]
    },
    menus: {
        title: 'Menus',
        key: 'menuId',
        sort: 'label,asc',
        prefix: 'MENU',
        columns: [col('label', 'Libellé', true), col('items', 'Rubriques')],
        fields: [field('label', 'Libellé', 'text', { required: true }), field('items', 'Rubriques', 'menu', { default: [] })]
    },
    notifications: {
        title: 'Mes notifications',
        key: 'id',
        sort: 'createdAt,desc',
        createPermission: 'NOTIFICATION_SEND',
        columns: [col('title', 'Titre', true), col('body', 'Message'), col('channel', 'Canal'), col('status', 'État'), col('createdAt', 'Date', true), col('readAt', 'Lu le', true)],
        fields: [
            field('userId', 'Destinataire', 'remote', { required: true, resource: 'users', optionLabel: 'email', optionValue: 'id', permission: 'USER_READ' }),
            field('channel', 'Canal', 'select', { options: ['IN_APP', 'EMAIL'], default: 'IN_APP', required: true, hint: 'Les emails sont mis en file d’envoi. Leur livraison dépend de la configuration du serveur.' }),
            field('title', 'Titre', 'text', { required: true }),
            field('body', 'Message', 'textarea', { required: true, max: 16000 })
        ]
    },
    files: {
        title: 'Fichiers',
        key: 'id',
        sort: 'createdAt,desc',
        createPermission: 'FILE_CREATE',
        deletePermission: 'FILE_DELETE',
        columns: [col('name', 'Nom', true), col('contentType', 'Type'), col('size', 'Taille (octets)', true), col('ownerId', 'Propriétaire'), col('createdAt', 'Date', true)],
        fields: [field('file', 'Fichier', 'file', { required: true, hint: 'PDF, PNG, JPEG ou texte ; limite standard de 10 Mo, contrôlée par le serveur.' })]
    },
    audit: {
        title: 'Journal d’audit',
        key: 'id',
        sort: 'createdAt,desc',
        columns: [col('createdAt', 'Date', true), col('actor', 'Acteur', true), col('action', 'Action', true), col('module', 'Module', true), col('entityType', 'Type'), col('entityId', 'Identifiant'), col('ipAddress', 'Adresse IP')],
        fields: []
    }
};
export const navigation = [
    { label: 'Tableau de bord', icon: 'pi pi-fw pi-home', to: '/dashboard', permissions: ['DASHBOARD_READ', 'AUDIT_READ'] },
    { label: 'Utilisateurs', icon: 'pi pi-fw pi-users', to: '/listing-users', permissions: ['USER_READ'] },
    { label: 'Validation des utilisateurs', icon: 'pi pi-fw pi-check-circle', to: '/validate-users', permissions: ['USER_READ', 'USER_APPROVE'] },
    { label: 'Rôles', icon: 'pi pi-fw pi-shield', to: '/roles', permissions: ['ROLE_READ'] },
    { label: 'Permissions', icon: 'pi pi-fw pi-lock', to: '/permissions', permissions: ['PERMISSION_READ'] },
    { label: 'Profils', icon: 'pi pi-fw pi-id-card', to: '/profiles', permissions: ['ROLE_READ'] },
    { label: 'Menus', icon: 'pi pi-fw pi-bars', to: '/menus', permissions: ['MENU_READ'] },
    { label: 'Paramètres', icon: 'pi pi-fw pi-cog', to: '/parameters', permissions: ['PARAMETER_READ'] },
    { label: 'Catégories', icon: 'pi pi-fw pi-tags', to: '/parameter-categories', permissions: ['PARAMETER_READ'] },
    { label: 'Fichiers', icon: 'pi pi-fw pi-file', to: '/files', permissions: ['FILE_READ'] },
    { label: 'Audit', icon: 'pi pi-fw pi-history', to: '/audit', permissions: ['AUDIT_READ'] },
    { label: 'Notifications', icon: 'pi pi-fw pi-inbox', to: '/notifications', permissions: [] },
    { label: 'Mon compte', icon: 'pi pi-fw pi-user', to: '/account', permissions: [] }
];

// Keep the flat navigation above as the source of route permissions.
const menuGroup = (label, icon, paths) => ({ label, icon: `pi pi-fw ${icon}`, items: paths.map((path) => navigation.find((item) => item.to === path)) });
export const navigationGroups = [
    navigation.find((item) => item.to === '/dashboard'),
    menuGroup('Utilisateurs et accès', 'pi-users', ['/listing-users', '/validate-users', '/profiles', '/roles', '/permissions']),
    menuGroup('Configuration', 'pi-cog', ['/parameters', '/parameter-categories', '/menus']),
    menuGroup('Documents et suivi', 'pi-folder', ['/files', '/audit']),
    menuGroup('Espace personnel', 'pi-user', ['/notifications', '/account'])
];

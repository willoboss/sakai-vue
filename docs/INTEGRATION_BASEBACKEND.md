# Intégration de Sakai Vue avec BaseBackend

## Périmètre et audit

Le frontend conserve Vue, Pinia, Axios, PrimeVue 4, Aura, les feuilles de style Sakai, la barre supérieure, la sidebar et le layout responsive. Les tableaux/formulaires répétés des anciennes pages utilisateurs et du modèle CRUD ont été mutualisés dans ResourceView et ResourceFields. Les composants de démonstration restent disponibles comme références ; leurs données ne sont pas utilisées dans le dashboard connecté.

Source des contrats : contrôleurs, DTO, services et migrations de C:/Users/techo/IdeaProjects/base-backend. L'API est préfixée par /api/v1. Aucune API de comptes bancaires, services, formules ou abonnements n'existe dans ce backend.

## Correspondance API → frontend

| API réelle | Service | État / composable | Page |
| --- | --- | --- | --- |
| POST /auth/authenticate, /auth/logout | api/auth.js | stores/auth.js | Login, barre supérieure |
| POST /auth/register, /auth/resend-verification | api/auth.js | état local du formulaire | Register, AuthFlow |
| POST /auth/forgot-password, /auth/reset-password, /auth/set-password | api/auth.js | état local du formulaire | AuthFlow |
| POST /auth/change-password | api/auth.js | stores/auth.js | Account |
| GET /admin/dashboard | dashboardApi | useDashboard | Dashboard et cinq widgets existants |
| GET /admin/users | resources.users | usePagedResource | /listing-users, /add-users, /validate-users |
| POST /backoffice/users/create ; PUT /backoffice/users/update/{id} ; DELETE /backoffice/users/delete/{id} | resources.users | ResourceView | formulaires utilisateurs |
| POST /backoffice/users/{email}/validate ; POST /bulk-delete et /bulk-validate sous /backoffice/users | resources.users | ResourceView + confirmation | validation / sélection multiple |
| PUT /admin/users/{email}/status ; GET /admin/users/{id}/history | resources.users | ResourceView | statut et historique |
| PUT /admin/users/{id}/roles | resources.users.assign | ResourceView | attribution des rôles personnalisés |
| GET/POST /roles ; PUT/DELETE /roles/{id} | resources.roles | usePagedResource | /roles |
| GET /permissions | resources.permissions | usePagedResource | /permissions, lecture seule |
| GET/POST /parameters ; PUT/DELETE /parameters/{key} ; PUT /parameters/{key}/value | resources.parameters | usePagedResource | /parameters |
| GET/POST /parameter-categories ; PUT/DELETE /parameter-categories/{id} | resources.categories | usePagedResource | /parameter-categories |
| GET /profiles/page ; POST /profiles ; PUT/DELETE /profiles/{id} | resources.profiles | usePagedResource | /profiles |
| GET /menus/page ; POST /menus ; PUT/DELETE /menus/{id} | resources.menus | usePagedResource | /menus |
| GET/POST /notifications ; PUT /notifications/{id}/read | resources.notifications | usePagedResource | /notifications |
| GET/POST /files ; GET/DELETE /files/{id} | resources.files | usePagedResource | /files |
| GET /audit | resources.audit | usePagedResource | /audit |

Les endpoints GET individuels des utilisateurs/rôles/paramètres/profils/menus et les anciennes listes non paginées existent également. L'interface utilise les listes paginées, dont les réponses contiennent les données nécessaires aux formulaires. Les clés du endpoint historique /menus/tree sont des index d'affichage, pas des identifiants ; l'association des profils utilise les vrais menuId.

## Configuration

1. Installer les dépendances avec npm ci.
2. Copier .env.example vers .env si aucune configuration locale n'existe.
3. Définir VITE_API_URL (origine, par défaut http://localhost:8090), ou VITE_API_BASE_URL (préfixe complet, prioritaire).
4. Démarrer BaseBackend avec sa base PostgreSQL et ses variables d'environnement habituelles ; configurer CORS_ALLOWED_ORIGINS pour l'origine du frontend.
5. Lancer npm run dev. Le backend reste nécessaire pour les données réelles.
6. Pour la production, renseigner VITE_API_BASE_URL avant npm run build, selon .env.production.example. Ces variables sont publiques et ne doivent contenir aucun secret.

Le changement d'une variable Vite nécessite un redémarrage du serveur de développement ou une nouvelle compilation.

## Authentification et autorisations

Le token et l'utilisateur retournés par authenticate alimentent Pinia. Le token est envoyé automatiquement en Bearer par le client Axios. Sans « Remember me », la session reste dans sessionStorage ; avec cette option, elle est dans localStorage jusqu'à l'expiration JWT. Les anciennes cookies d'authentification sont nettoyées lors de la connexion. Le backend ne propose ni renouvellement de token ni cookie HttpOnly : aucune capacité de ce type n'est simulée.

Les sessions expirées ou endommagées sont supprimées. Une réponse 401, l'échéance du JWT ou une déconnexion depuis un autre onglet pour une session mémorisée provoquent le retour à la connexion. Une réponse tardive d'une ancienne session ne supprime pas une nouvelle connexion. Le logout appelle le serveur pour révoquer les sessions ; si le serveur est indisponible, la session locale est néanmoins effacée et l'erreur est affichée.

Les permissions reçues du backend filtrent les routes, menus et boutons. Le backend revalide chaque action. Il n'existe pas de GET /me : l'identité et les permissions de présentation proviennent de la dernière authentification ; une modification des droits révoque les tokens côté serveur.

La page de validation est réservée à USER_READ + USER_APPROVE. Le contrôle de l'auteur/valideur reste au serveur. Aucun statut n'est imposé artificiellement dans un formulaire de création ou de modification.

## Données, erreurs et formulaires

La pagination est à base zéro et les réponses ont la forme { content, page, size, totalElements, totalPages }. Recherche, filtres et tri sont transmis au serveur ; seules les colonnes réellement autorisées sont triables. Les sélections de références se chargent par pages de 30 et proposent une recherche serveur. Les requêtes de liste obsolètes sont annulées. L'export CSV porte explicitement sur la page chargée.

Les erreurs 400/401/403/404/409/413/422/500/503 sont présentées dans les Message et Toast PrimeVue. Les validationErrors du backend sont affichées sous les champs concernés. Les formulaires restent ouverts en cas d'échec ; les mutations réussies ferment le dialogue et rechargent la liste. Suppressions et validations demandent confirmation avec ConfirmDialog.

Les paramètres sensibles sont masqués. Une valeur masquée n'est jamais renvoyée comme nouvelle valeur : sa modification exige une saisie explicite. Les identifiants/type des paramètres existants restent immuables. Les éléments système protégés n'affichent pas de suppression.

## Limites contractuelles explicites

- Les rôles actuels d'un utilisateur ne sont pas exposés par l'API. Le dialogue indique clairement qu'il remplace la liste des rôles personnalisés, sans présélection inventée ; le rôle standard est conservé par le serveur.
- Les droits de consultation des références (rôles, permissions, menus, profils) sont nécessaires à l'utilisation de leurs listes de sélection.
- SMS et PUSH ne sont pas configurés dans le backend : seuls IN_APP et EMAIL sont proposés. Un email mis en file n'est pas présenté comme livré.
- La fiche personnelle permet la consultation de l'identité et le changement de mot de passe. L'API ne propose pas de modification autonome des autres informations.
- Les fichiers sont limités aux types et tailles configurés côté serveur. Les actions restent soumises à la propriété et aux permissions globales.
- Services, formules, abonnements et calendrier sont signalés comme non disponibles ; les anciennes sources métier sont conservées pour une intégration future.
- Les exemples /uikit et /pages/crud restent des démonstrations du template ; ils ne sont pas des écrans métier connectés.

## Corrections backend nécessaires

Les essais navigateur ont révélé un HTTP 500 sur DELETE /parameter-categories/{id}. Spring Data interprétait mal la propriété identifiante historique param_id dans une requête exists dérivée. La correction remplace uniquement cette projection par une requête JPQL explicite dans ParamDefinitionRepository, sans changement de schéma ni de contrat HTTP.

Un test de non-régression couvre le refus de supprimer une catégorie utilisée, la suppression de son paramètre, la suppression de la catégorie devenue vide et le 404 pour une seconde suppression.

Le profil est obligatoire lors d’une création backoffice, alors que le DTO le déclarait facultatif et le service renvoyait HTTP 500 en son absence. Le formulaire propose le profil standard CUSTOMERS, réellement initialisé par les migrations. Le DTO impose désormais le profil et un profil inconnu produit HTTP 400. Un second test couvre ces deux erreurs.

## Tests reproductibles

Les tests Playwright utilisent des requêtes HTTP et un navigateur réels, sans interception ni réponse API simulée.

Variables pour npm run test:integration :
- E2E_BASE_URL : origine du frontend (défaut http://localhost:5173).
- E2E_API_URL : API de l'environnement isolé (défaut http://localhost:18090/api/v1).
- E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD.
- E2E_REVIEWER_EMAIL / E2E_REVIEWER_PASSWORD : administrateur distinct pour la validation.
- E2E_BROWSER : navigateur Playwright installé (défaut msedge).

Le scénario de vérification des liens email lit uniquement la boîte de sortie de la base isolée. Variables facultatives : E2E_DB_NAME, E2E_DB_HOST, E2E_DB_PORT, E2E_DB_USER et E2E_PSQL (chemin du client psql). Il est ignoré si cet accès local n’est pas configuré ; les autres scénarios restent exécutables.

Utiliser exclusivement une base de test : les scénarios créent, modifient et suppriment réellement des données. MAIL_ENABLED=false évite les envois externes. Les identifiants de la session de vérification locale sont conservés uniquement dans .integration-runtime, exclu de Git. Les traces réseau sont désactivées pour ne pas enregistrer les mots de passe et tokens.

Commandes de contrôle : npm run lint:integration ; npm run build ; npm run test:integration. Le rapport navigateur est produit dans playwright-report/integration. Le contrôle général historique peut être exécuté avec npm run lint -- --no-fix --quiet pour préserver les fichiers non concernés.

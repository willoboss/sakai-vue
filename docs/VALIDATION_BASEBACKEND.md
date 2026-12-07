# Rapport d’intégration et de validation — 3 octobre 2026

## Résultat

Sakai Vue communique avec les API réelles de BaseBackend. Les essais ont utilisé la compilation du frontend, le serveur Java et PostgreSQL 17.4, sans simulation des réponses HTTP.

## APIs détectées et pages connectées

Authentification et gestion des mots de passe ; utilisateurs et validation indépendante ; rôles ; permissions en lecture seule ; profils et menus ; paramètres et catégories ; notifications ; fichiers ; audit ; statistiques du dashboard.

La cartographie complète des méthodes, routes, services et écrans est décrite dans [INTEGRATION_BASEBACKEND.md](INTEGRATION_BASEBACKEND.md).

## Composants du template réutilisés

Layout Sakai, sidebar et AppMenuItem, barre supérieure et SplitButton, configurateur Aura, cartes du dashboard, Chart, DataTable, Column, Toolbar, Dialog, ConfirmDialog, InputText, Password, Select, MultiSelect, ToggleSwitch, Checkbox, Tag, Message et Toast.

Les styles, typographies, espacements et couleurs du thème sont conservés. Le graphique reprend les couleurs dynamiques du configurateur. Sur petit écran, le nom de l’application se tronque si nécessaire pour garder les boutons accessibles ; aucun contrôle ne déborde de la largeur de 390 pixels.

Les formulaires et tableaux d’administration répétés sont regroupés dans ResourceView et ResourceFields. RemoteSelect gère les listes de références paginées, MenuFields l’édition des rubriques imbriquées.

## Services, store et composables

- api/client.js : URL centralisée, Axios, ajout automatique du token et gestion des erreurs.
- api/auth.js : authentification, inscription, déconnexion et mots de passe.
- api/resources.js : API réelles de toutes les ressources administratives.
- api/session.js et stores/auth.js : persistance, expiration, identité, permissions.
- usePagedResource : listes, recherche, filtres, tri, pagination, annulation des requêtes périmées.
- useDashboard : indicateurs et notifications réels.
- useApiFeedback : notifications de succès et d’erreur PrimeVue.

## Authentification et CRUD

Les routes et actions sont filtrées par les permissions renvoyées à la connexion. Le serveur reste responsable des autorisations, de la propriété des fichiers et de la séparation entre créateur et valideur.

Création, lecture, modification et suppression sont connectées lorsqu’elles existent dans l’API. Permissions et audit restent en lecture seule. Les notifications peuvent être envoyées et marquées comme lues ; les fichiers peuvent être déposés, téléchargés et supprimés.

Les opérations groupées demandent confirmation. Une sélection est effacée lors d’un changement de filtre ou de page, afin de ne pas agir sur des éléments devenus invisibles.

## Tests navigateur réels

Suite complète : **9 scénarios réussis**, zéro échec, zéro scénario ignoré, sur Microsoft Edge sans interface visible. Durée du passage complet : environ 1 min 36 s.

| Scénario | Résultat |
| --- | --- |
| Connexion, dashboard réel, rechargement de session, affichage mobile | Réussi |
| Catégories et paramètres : création, modification, valeur, confidentialité, suppression | Réussi |
| Menus imbriqués et profils : création, association, modification, suppression | Réussi |
| Rôles et permissions : création, modification, recherche, pagination et tri serveur | Réussi |
| Utilisateurs : création, modification, refus d’auto-validation, attribution de rôle, approbation par un second administrateur, restrictions de lecture seule, statut, révocation et suppression | Réussi |
| Notifications, lecture, dépôt et téléchargement vérifié d’un fichier réel, suppression et consultation de l’audit | Réussi |
| Déconnexion avec révocation vérifiée par HTTP 401, routes protégées, échec de connexion, inscription, récupération et refus d’un token invalide | Réussi |
| Approbation et suppression groupées, suppression d’un rôle libre et affichage d’un conflit HTTP 409 | Réussi |
| Inscription, renvoi et lecture du lien de vérification dans la boîte de sortie locale, mot de passe initial, changement, révocation de l’ancien token, réinitialisation et reconnexion | Réussi |

Après la correction de la barre supérieure mobile, le scénario connexion/dashboard/mobile a été rejoué : **1 scénario réussi**. Le contrôle vérifie aussi la largeur du document et la position du bouton du menu.

Le parcours email a lu la boîte de sortie PostgreSQL de test. MAIL_ENABLED=false : aucun email externe n’a été envoyé.

## Corrections minimales du backend

1. La suppression d’une catégorie provoquait HTTP 500 à cause d’une projection Spring Data dérivée sur l’ancien identifiant param_id. Une requête JPQL explicite corrige la vérification d’utilisation.
2. Le profil requis lors de la création backoffice n’était pas déclaré obligatoire dans le DTO. Le formulaire renseigne le profil standard et le backend renvoie maintenant HTTP 400 pour un profil absent ou inconnu.

Les deux corrections sont couvertes par de nouveaux tests. La suite backend complète compte désormais **63 tests réussis**, zéro échec et zéro erreur, sur H2. Les parcours navigateur ont en complément exercé le serveur corrigé sur PostgreSQL.

## Compilation et contrôles

- npm run lint:integration : réussi, aucune erreur ni avertissement.
- npm run build : réussi. Vite conserve un avertissement sur la taille du bundle principal, supérieur à 500 ko.
- git diff --check : réussi.
- npm run lint -- --no-fix --quiet : 113 erreurs préexistantes dans les anciens modules métier non connectés et le dossier de tests historique. Ces fichiers ont été préservés ; le périmètre intégré passe son contrôle dédié.
- L’installation des dépendances a signalé 23 vulnérabilités dans l’arbre npm existant (1 faible, 5 modérées, 16 élevées, 1 critique). Aucune migration générale de versions n’a été entreprise dans ce chantier d’intégration.

## Fonctionnalités non connectées et limites

Services, formules, abonnements et calendrier ne disposent pas d’API dans BaseBackend. Leurs écrans sont signalés comme non disponibles ; leurs anciennes sources sont conservées. Les exemples du kit UI sont explicitement identifiés comme démonstrations.

L’API n’expose pas les rôles actuellement attribués à un utilisateur : le dialogue explique qu’il remplace les rôles personnalisés et ne présente pas de présélection fictive. Il n’existe pas de renouvellement automatique du JWT ni de route /me. La session s’appuie sur la réponse d’authentification et la révocation côté serveur.

## Livraison

Le code reste dans les deux dépôts locaux. La configuration frontend habituelle n’a pas été remplacée : VITE_API_URL reste compatible et VITE_API_BASE_URL permet de définir le préfixe complet. Les identifiants et fichiers temporaires de vérification sont exclus de Git.

Les serveurs et la base utilisés pour les vérifications sont isolés des données applicatives existantes. Aucun déploiement et aucun commit n’ont été effectués.

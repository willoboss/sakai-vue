Sakai is an application template for Vue based on the [create-vue](https://github.com/vuejs/create-vue), the recommended way to start a Vite-powered Vue projects.

Visit the [documentation](https://sakai.primevue.org/documentation) to get started.


## Intégration BaseBackend

Les pages d’administration utilisent les API réelles de BaseBackend. Voir [le guide d’intégration](docs/INTEGRATION_BASEBACKEND.md) pour les routes, les droits, la configuration et les tests.

Copier .env.example vers .env si nécessaire, puis lancer npm ci et npm run dev. VITE_API_BASE_URL peut définir le préfixe complet de l’API.

Contrôles : npm run lint:integration, npm run build et npm run test:integration (sur une base de test dédiée).

Résultats détaillés : [rapport de validation](docs/VALIDATION_BASEBACKEND.md).

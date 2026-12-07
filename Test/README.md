# Jeux de Test - Application SmartAssist

## 📋 Vue d'ensemble

Ce dossier contient tous les jeux de test pour l'application SmartAssist, incluant les tests manuels et automatisés.

## 📁 Structure des Fichiers

```
Test/
├── README.md                           # Ce fichier
├── jeux_de_test_smartassist.md        # Jeux de test complets
├── rapport_test_smartassist.md         # Rapport de test
├── rapport_test_smartassist.html       # Version HTML du rapport
├── rapport_test_smartassist.pdf        # Version PDF du rapport
├── scripts_test_automation.js          # Scripts de test automatisés
├── playwright.config.js                # Configuration Playwright
├── global-setup.js                     # Setup global des tests
├── global-teardown.js                  # Teardown global des tests
└── package.json                        # Dépendances de test
```

## 🧪 Types de Tests

### **Tests Manuels**
- **Documentation** : `jeux_de_test_smartassist.md`
- **18 cas de test** couvrant toutes les fonctionnalités
- **Priorités** : Critique, Haute, Moyenne, Basse
- **Statuts** : Réussi, À tester, Échoué

### **Tests Automatisés**
- **Scripts** : `scripts_test_automation.js`
- **Framework** : Playwright
- **Navigateurs** : Chromium, Firefox, WebKit, Mobile
- **Rapports** : HTML, JSON, JUnit

## 🚀 Installation et Configuration

### **Prérequis**
- Node.js >= 16.0.0
- Application SmartAssist démarrée sur localhost:5173

### **Installation des Dépendances**
```bash
cd Test/
npm install
```

### **Installation de Playwright**
```bash
npm run test:install
```

## 🎯 Exécution des Tests

### **Tests Automatisés**

#### **Tous les tests**
```bash
npm test
```

#### **Tests avec interface graphique**
```bash
npm run test:headed
```

#### **Tests en mode debug**
```bash
npm run test:debug
```

#### **Tests avec interface UI**
```bash
npm run test:ui
```

#### **Tests par navigateur**
```bash
# Chrome uniquement
npm run test:chromium

# Firefox uniquement
npm run test:firefox

# Safari uniquement
npm run test:webkit

# Tests mobiles
npm run test:mobile
```

### **Affichage des Rapports**
```bash
npm run test:report
```

## 📊 Matrice de Couverture

| Fonctionnalité | Tests Créés | Tests Réussis | Couverture |
|----------------|-------------|---------------|------------|
| Authentification | 4 | 1 | 25% |
| Navigation | 3 | 1 | 33% |
| Gestion Services | 5 | 1 | 20% |
| Gestion Formules | 1 | 0 | 0% |
| Gestion Abonnements | 1 | 0 | 0% |
| Interface Utilisateur | 2 | 0 | 0% |
| Performance | 2 | 0 | 0% |
| **TOTAL** | **18** | **3** | **17%** |

## 🎯 Priorités des Tests

### **Priorité Critique (Exécuter en premier)**
- ✅ Test 1.1 : Connexion Valide
- ✅ Test 2.1 : Navigation vers Services
- ✅ Test 3.1 : Ajout de Service Valide

### **Priorité Haute (Exécuter rapidement)**
- Test 1.2 : Connexion Invalide - Login Incorrect
- Test 1.3 : Connexion Invalide - Mot de Passe Incorrect
- Test 2.2 : Navigation vers Dashboard
- Test 2.3 : Navigation vers Formules
- Test 3.2 : Ajout de Service - Libellé Vide
- Test 3.4 : Modification de Service
- Test 3.5 : Suppression de Service
- Test 4.1 : Ajout de Formule
- Test 5.1 : Abonner un Client

### **Priorité Moyenne**
- Test 1.4 : Connexion Invalide - Champs Vides
- Test 3.3 : Ajout de Service - Description Vide
- Test 6.1 : Responsive Design
- Test 6.2 : Accessibilité
- Test 7.1 : Temps de Chargement

### **Priorité Basse**
- Test 7.2 : Gestion de la Mémoire

## 📝 Cas de Test Détaillés

### **Jeu de Test 1 : Authentification**
- **Objectif** : Vérifier la fonctionnalité de connexion
- **Cas de test** : 4 (1 réussi, 3 à tester)
- **Statut global** : 25% de couverture

### **Jeu de Test 2 : Navigation**
- **Objectif** : Vérifier la navigation dans l'interface
- **Cas de test** : 3 (1 réussi, 2 à tester)
- **Statut global** : 33% de couverture

### **Jeu de Test 3 : Gestion des Services**
- **Objectif** : Vérifier les fonctionnalités CRUD des services
- **Cas de test** : 5 (1 réussi, 4 à tester)
- **Statut global** : 20% de couverture

### **Jeu de Test 4 : Gestion des Formules**
- **Objectif** : Vérifier les fonctionnalités de gestion des formules
- **Cas de test** : 1 (0 réussi, 1 à tester)
- **Statut global** : 0% de couverture

### **Jeu de Test 5 : Gestion des Abonnements**
- **Objectif** : Vérifier les fonctionnalités de gestion des abonnements
- **Cas de test** : 1 (0 réussi, 1 à tester)
- **Statut global** : 0% de couverture

### **Jeu de Test 6 : Interface Utilisateur**
- **Objectif** : Vérifier l'interface utilisateur et l'expérience utilisateur
- **Cas de test** : 2 (0 réussi, 2 à tester)
- **Statut global** : 0% de couverture

### **Jeu de Test 7 : Performance**
- **Objectif** : Vérifier les performances de l'application
- **Cas de test** : 2 (0 réussi, 2 à tester)
- **Statut global** : 0% de couverture

## 🔧 Configuration

### **Variables d'Environnement**
```javascript
BASE_URL: 'http://localhost:5173'
ADMIN_LOGIN: 'admin'
ADMIN_PASSWORD: 'admin'
```

### **Configuration Playwright**
- **Timeout** : 30 secondes
- **Retry** : 2 en CI, 0 en local
- **Workers** : 1 en CI, auto en local
- **Rapports** : HTML, JSON, JUnit

## 📈 Rapports et Résultats

### **Rapports Générés**
- **HTML** : `test-results/html/`
- **JSON** : `test-results/results.json`
- **JUnit** : `test-results/results.xml`
- **Captures d'écran** : `test-results/`
- **Vidéos** : `test-results/`

### **Métriques de Qualité**
- **Couverture de test** : 17%
- **Tests automatisés** : 18 scripts
- **Navigateurs supportés** : 5 (Desktop + Mobile)
- **Temps d'exécution** : ~5-10 minutes

## 🚨 Dépannage

### **Problèmes Courants**

#### **Application non accessible**
```bash
# Vérifier que l'application est démarrée
curl http://localhost:5173/
```

#### **Tests qui échouent**
```bash
# Exécuter en mode debug
npm run test:debug

# Vérifier les logs
cat test-results/results.json
```

#### **Problèmes de navigateur**
```bash
# Réinstaller les navigateurs
npm run test:install
```

## 🔄 Prochaines Étapes

1. **Exécuter les tests de priorité haute**
2. **Automatiser les tests manuels restants**
3. **Améliorer la couverture de test**
4. **Intégrer dans le pipeline CI/CD**
5. **Ajouter des tests de sécurité**

## 📞 Support

Pour toute question concernant les tests :
- **Documentation** : Lire ce README
- **Issues** : Créer une issue sur GitHub
- **Tests** : Exécuter `npm run test:debug`

---

*Documentation générée le 05/08/2025* 


# beet set | Plateforme GRC Intégrée (ISO 27001/27002/27005)

**beet set** est une solution moderne et souveraine de Gouvernance, Risque et Conformité (GRC), certifiée par le design pour accompagner les organisations dans leur parcours de certification ISO et leur résilience cyber.

## 🚀 Fonctionnalités Clés

### 🛡️ Pilotage Normatif ISO
- **ISO 27001 (SMSI)** : Gestion complète du Système de Management de la Sécurité de l'Information, incluant l'auto-évaluation des clauses et la génération de la Déclaration d'Applicabilité (SoA).
- **ISO 27002 (Contrôles)** : Catalogue dynamique des 93 contrôles de sécurité avec suivi de conformité, liaison de preuves (Firndé) et historisation.
- **ISO 27005 (Risques)** : Méthodologie rigoureuse d'analyse des risques basée sur l'inventaire des actifs critiques, l'impact et la probabilité.

### 🤖 Intelligence Artificielle (Genkit)
- **Assistant Cyber GRC** : Agent conversationnel expert disponible 24/7 pour répondre aux questions sur les normes et conseiller sur l'implémentation des contrôles.
- **Générateur SoA Intelligent** : Rédaction assistée des justifications d'applicabilité basée sur le contexte métier de l'organisation.
- **Mapping Sémantique** : Identification automatique des correspondances entre différents référentiels (ISO, NIS2, Cyfun).
- **Aide à l'Atténuation** : Suggestions automatiques de mesures de sécurité pour traiter les risques identifiés.
- **Riposte Sévère IA** : Génération de stratégies de confinement technique immédiates en cas d'incident critique détecté.

### 📊 Analytique & Data Analysis
- **Tableaux de Bord Dynamiques** : Visualisation en temps réel du taux de conformité, de la maturité et de la distribution des risques.
- **Exports Data Analyst** : Fonctionnalité d'export CSV de toutes les données GRC pour des analyses approfondies sous Excel ou PowerBI.
- **Audit Trail Immuable** : Journalisation centralisée de toutes les actions utilisateurs pour faciliter les audits de certification.

### 🔒 Sécurité & Confidentialité (RGPD)
- **Conformité RGPD** : Module de portabilité des données (export JSON) et gestion du droit à l'oubli directement intégré au profil utilisateur.
- **Terminal de Défense** : Interface de commande (C2) pour les opérations de défense rapide et l'initialisation de l'environnement (`/seed`).
- **Localisation** : Support natif du **Français** et du **Wolof** pour une accessibilité optimale.

## 🛠 Stack Technique

- **Frontend** : Next.js 15 (App Router), React 19, Tailwind CSS, ShadCN UI.
- **Backend & Temps Réel** : Firebase (Firestore, Authentication).
- **Intelligence Artificielle** : Firebase Genkit avec Gemini 2.5 Flash.
- **Visualisation** : Recharts pour les graphiques analytiques.

## 🏗 Structure des Données (Firestore)

- `/controls` : État de conformité et preuves ISO 27002.
- `/risks` : Registre des scénarios de menaces ISO 27005.
- `/assets` : Inventaire des actifs stratégiques (Données, Infra, Humain).
- `/incidents` : Journal des alertes et plans de riposte IA.
- `/policies` : Référentiel documentaire et gouvernance.
- `/activities` : Journal d'audit global (Audit Trail).

---
*beet set : La cybersécurité intelligente, conforme et accessible.*


# beet set | Plateforme GRC Intégrée

**beet set** est une solution moderne de Gouvernance, Risque et Conformité (GRC) conçue pour aider les entreprises à gérer leur conformité aux référentiels de sécurité (ISO 27001/27002, NIS2, Cyfun) de manière dynamique, collaborative et data-driven.

## 🚀 Fonctionnalités Clés

- **Tableau de Bord Dynamique** : Visualisation en temps réel du taux de conformité global et des indicateurs de maturité via des graphiques interactifs.
- **Gestion Multi-Référentiels** : Suivi des contrôles de sécurité ISO 27002, NIS2 et Cyfun avec suggestions de correspondances par IA (Genkit).
- **Analytique & Data Analysis** : Section dédiée aux analystes avec graphiques de tendances sur 6 mois, distribution de criticité et **export CSV** pour traitement externe (Excel, PowerBI).
- **Gouvernance Documentaire** : Référentiel centralisé pour les politiques de sécurité (PSSI, PCA, etc.) avec gestion de versions.
- **Analyse des Risques & Actifs** : Inventaire des actifs critiques et registre des risques basé sur la méthodologie ISO 27005, avec calcul automatique des scores d'impact.
- **Gestion des Incidents** : Journalisation, suivi et alertes de sévérité pour les événements de sécurité.
- **Aide au traitement IA** : Recommandations stratégiques et mesures d'atténuation générées par l'IA (ISO 27005).
- **Protection des Données (RGPD)** : Module intégré de portabilité des données et gestion du droit à l'oubli pour les utilisateurs.
- **Terminal GRC** : Interface en ligne de commande intégrée pour des actions rapides (création d'incidents, statut système).
- **Audit Trail Immuable** : Journalisation automatique et visuelle de toutes les actions utilisateurs pour une traçabilité complète.
- **Localisation** : Support complet et fluide du **Français** et du **Wolof**.

## 🛠 Stack Technique

- **Framework** : Next.js 15 (App Router)
- **Style** : Tailwind CSS & ShadCN UI (Design Moderne / Glassmorphism)
- **Base de Données & Auth** : Firebase (Firestore temps réel, Authentication)
- **Intelligence Artificielle** : Firebase Genkit (Gemini 2.5 Flash)
- **Graphiques** : Recharts
- **Icônes** : Lucide React

## 📦 Installation

1. Clonez le dépôt.
2. Installez les dépendances : `npm install`.
3. Configurez les variables d'environnement dans `.env.local` (Firebase config).
4. Lancez le serveur : `npm run dev`.

## 🏗 Architecture des Données (Firestore)

- `/controls` : État de conformité des référentiels.
- `/risks` : Registre des menaces et évaluations.
- `/assets` : Inventaire des systèmes et données critiques.
- `/incidents` : Journal des alertes de sécurité.
- `/activities` : Traçabilité des actions utilisateurs (Audit Trail).

## 🔒 Sécurité & Confidentialité

- **Auth** : Accès protégé par Firebase Authentication.
- **RGPD** : Les utilisateurs peuvent exporter leurs données et demander la suppression via le module "Confidentialité" du profil.
- **Audit** : Chaque action critique déclenche une entrée dans l'audit trail pour garantir la non-répudiation.

---
*Développé avec passion pour une cybersécurité plus accessible, intelligente et respectueuse de la vie privée.*

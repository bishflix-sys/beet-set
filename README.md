# beet set | Plateforme GRC Intégrée

**beet set** est une solution moderne de Gouvernance, Risque et Conformité (GRC) conçue pour aider les entreprises à gérer leur conformité aux référentiels de sécurité (ISO 27001/27002, NIS2, Cyfun) de manière dynamique, collaborative et data-driven.

## 🚀 Fonctionnalités Clés

- **Tableau de Bord Dynamique** : Visualisation en temps réel du taux de conformité global et des indicateurs de maturité via des graphiques interactifs.
- **Gestion Multi-Référentiels** : Suivi des contrôles de sécurité ISO 27002, NIS2 et Cyfun avec suggestions de correspondances par IA (Genkit).
- **Analytique & Data Analysis** : Section dédiée aux analystes avec graphiques de tendances sur 6 mois, distribution de criticité et **export CSV** pour traitement externe (Excel, PowerBI).
- **Gouvernance Documentaire** : Référentiel centralisé pour les politiques de sécurité (PSSI, PCA, etc.) avec gestion de versions.
- **Analyse des Risques & Actifs** : Inventaire des actifs critiques et registre des risques basé sur la méthodologie ISO 27005, avec calcul automatique des scores d'impact.
- **Gestion des Incidents** : Journalisation, suivi et alertes de sévérité pour les événements de sécurité.
- **Générateur SoA (IA)** : Rédaction assistée de la Déclaration d'Applicabilité (Statement of Applicability) via Genkit (Gemini 2.5 Flash).
- **Terminal GRC** : Interface en ligne de commande intégrée pour des actions rapides (création d'incidents, statut système).
- **Fil d'Activité en Temps Réel** : Journalisation automatique et visuelle de toutes les actions utilisateurs sur la plateforme.
- **Localisation** : Support complet et fluide du **Français** et du **Wolof**.

## 🛠 Stack Technique

- **Framework** : Next.js 15 (App Router)
- **Langage** : TypeScript
- **Style** : Tailwind CSS & ShadCN UI (Design Moderne / Glassmorphism)
- **Base de Données & Auth** : Firebase (Firestore temps réel, Authentication)
- **Intelligence Artificielle** : Firebase Genkit (Gemini 2.5 Flash)
- **Graphiques** : Recharts
- **Icônes** : Lucide React

## 📦 Installation

1. Clonez le dépôt :
   ```bash
   git clone [url-du-repo]
   ```

2. Installez les dépendances :
   ```bash
   npm install
   ```

3. Configurez les variables d'environnement dans un fichier `.env.local` :
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=votre_cle
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=votre_domaine
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=votre_projet_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=votre_bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=votre_id
   NEXT_PUBLIC_FIREBASE_APP_ID=votre_app_id
   ```

4. Lancez le serveur de développement :
   ```bash
   npm run dev
   ```

## 🏗 Architecture des Données (Firestore)

La structure des données est centralisée dans `docs/backend.json` :
- `/controls` : État de conformité des référentiels.
- `/risks` : Registre des menaces et évaluations.
- `/assets` : Inventaire des systèmes et données critiques.
- `/incidents` : Journal des alertes de sécurité.
- `/activities` : Traçabilité des actions utilisateurs.

## 🔒 Sécurité

L'accès à la plateforme est protégé par Firebase Authentication. Les composants utilisent des hooks personnalisés (`useCollection`, `useUser`) pour garantir une récupération de données sécurisée et performante, avec une gestion centralisée des erreurs de permissions.

---
*Développé avec passion pour une cybersécurité plus accessible et intelligente.*
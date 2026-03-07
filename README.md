# beet set | Plateforme GRC Intégrée

**beet set** est une solution moderne de Gouvernance, Risque et Conformité (GRC) conçue pour aider les entreprises à gérer leur conformité aux référentiels de sécurité (ISO 27001/27002, NIS2, Cyfun) de manière dynamique et collaborative.

## 🚀 Fonctionnalités Clés

- **Tableau de Bord Dynamique** : Visualisation en temps réel du taux de conformité global et des indicateurs de maturité.
- **Gestion Multi-Référentiels** : Suivi des contrôles de sécurité ISO 27002, NIS2 et Cyfun avec suggestions de correspondances par IA.
- **Gouvernance Documentaire** : Référentiel centralisé pour les politiques de sécurité (PSSI, PCA, etc.).
- **Analyse des Risques** : Inventaire des actifs critiques et registre des risques basé sur la méthodologie ISO 27005.
- **Gestion des Incidents** : Journalisation et suivi des événements de sécurité avec notifications de sévérité.
- **Générateur SoA (IA)** : Rédaction assistée de la Déclaration d'Applicabilité (Statement of Applicability) via Genkit.
- **Terminal GRC** : Interface en ligne de commande intégrée pour des actions rapides et un contrôle administratif.
- **Fil d'Activité** : Suivi visuel en temps réel des actions effectuées par les utilisateurs sur la plateforme.
- **Localisation** : Support complet du **Français** et du **Wolof**.

## 🛠 Stack Technique

- **Framework** : Next.js 15 (App Router)
- **Langage** : TypeScript
- **Style** : Tailwind CSS & ShadCN UI
- **Base de Données & Auth** : Firebase (Firestore, Authentication)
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

## 🏗 Architecture Firebase

La structure des données est définie dans `docs/backend.json` et comprend les collections suivantes :
- `/controls` : Référentiels de sécurité.
- `/risks` : Évaluations de risques et actifs.
- `/incidents` : Journal des alertes de sécurité.
- `/activities` : Journalisation de l'activité utilisateur.

## 🔒 Sécurité

L'application utilise Firebase Authentication pour sécuriser l'accès. Les règles de sécurité Firestore (configurées via le studio) garantissent que les données ne sont accessibles qu'aux utilisateurs authentifiés.

---
*Développé avec passion pour une cybersécurité plus accessible.*
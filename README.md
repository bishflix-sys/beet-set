
# beet set | Plateforme GRC Intégrée (ISO 27001/27002/27005)

**beet set** est une solution moderne de Gouvernance, Risque et Conformité (GRC) certifiée par le design pour aider les entreprises à gérer leur conformité aux référentiels internationaux et régionaux.

## 🚀 Fonctionnalités Clés

- **Pilotage ISO Intégré** :
  - **ISO 27001** : Gestion du SMSI et génération assistée par IA de la Déclaration d'Applicabilité (SoA).
  - **ISO 27002** : Catalogue complet des contrôles de sécurité avec suivi de conformité et gestion des preuves.
  - **ISO 27005** : Méthodologie rigoureuse de gestion des risques basée sur l'impact et la probabilité.
- **Intelligence Artificielle (Genkit)** : 
  - Mapping sémantique entre référentiels (ISO, NIS2, Cyfun).
  - Suggestions automatiques de mesures d'atténuation des risques.
  - Rédaction intelligente des justifications d'applicabilité.
- **Analytique & Data Analysis** : Tableaux de bord interactifs et exports CSV pour les analystes.
- **Audit Trail & Transparence** : Journalisation immuable de toutes les actions pour faciliter les audits de certification.
- **Protection des Données (RGPD)** : Module de portabilité et gestion des droits utilisateurs intégré.
- **Localisation** : Support complet du **Français** et du **Wolof**.

## 🛠 Stack Technique

- **Framework** : Next.js 15 (App Router)
- **Base de Données & Auth** : Firebase (Firestore temps réel, Authentication)
- **IA** : Firebase Genkit (Gemini 2.5 Flash)
- **Graphiques** : Recharts
- **Style** : Tailwind CSS & ShadCN UI

## 🏗 Architecture des Données

- `/controls` : État de conformité ISO 27002.
- `/risks` : Registre des menaces ISO 27005.
- `/assets` : Inventaire des actifs critiques.
- `/incidents` : Journal des événements de sécurité.
- `/activities` : Audit trail global.

## 🔒 Sécurité & Confidentialité

La plateforme est conçue pour respecter les exigences de la norme ISO 27001 en matière de contrôle d'accès et de traçabilité. Les utilisateurs disposent d'un contrôle total sur leurs données personnelles via le module "Confidentialité".

---
*beet set : La cybersécurité intelligente, conforme et accessible.*

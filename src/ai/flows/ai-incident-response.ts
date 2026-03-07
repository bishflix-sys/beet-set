'use server';
/**
 * @fileOverview Agent IA pour générer des stratégies de riposte sévère aux cyberattaques.
 *
 * - suggestIncidentResponse - Suggère des mesures de confinement et d'éradication.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IncidentResponseInputSchema = z.object({
  title: z.string().describe('Le titre ou la nature de l\'incident.'),
  severity: z.enum(['Critique', 'Élevé', 'Moyen', 'Faible']).describe('Le niveau de sévérité.'),
  description: z.string().describe('Description détaillée de l\'attaque ou de l\'anomalie.'),
});
export type IncidentResponseInput = z.infer<typeof IncidentResponseInputSchema>;

const RiposteActionSchema = z.object({
  action: z.string().describe('L\'action technique ou organisationnelle à entreprendre immédiatement.'),
  priority: z.enum(['Immédiate', 'Haute', 'Moyenne']).describe('La priorité d\'exécution.'),
  consequence: z.string().describe('L\'impact potentiel de cette riposte sur l\'activité.'),
});

const IncidentResponseOutputSchema = z.object({
  strategy: z.string().describe('Nom de la stratégie globale (ex: Confinement Total, Isolation Sélective).'),
  immediateActions: z.array(RiposteActionSchema).describe('Actions de riposte sévère à exécuter sans délai.'),
  legalObligations: z.string().describe('Rappel des obligations légales (ex: Notification APDP, RGPD).'),
  reasoning: z.string().describe('Justification basée sur les frameworks NIST et ISO 27035.'),
});
export type IncidentResponseOutput = z.infer<typeof IncidentResponseOutputSchema>;

export async function suggestIncidentResponse(input: IncidentResponseInput): Promise<IncidentResponseOutput> {
  return suggestIncidentResponseFlow(input);
}

const ripostePrompt = ai.definePrompt({
  name: 'suggestIncidentResponsePrompt',
  input: {schema: IncidentResponseInputSchema},
  output: {schema: IncidentResponseOutputSchema},
  prompt: `Tu es un expert en réponse aux incidents de cybersécurité (CSIRT/CERT).
Un incident de niveau {{severity}} a été détecté : "{{title}}".
Détails : {{{description}}}

Génère une riposte sévère et structurée. Les actions doivent être précises (ex: "Isoler le VLAN 10", "Révoquer tous les jetons OAuth").
Priorise le confinement de la menace pour éviter la propagation latérale.

Ta réponse doit être froide, technique et conforme aux standards ISO 27035.`,
});

const suggestIncidentResponseFlow = ai.defineFlow(
  {
    name: 'suggestIncidentResponseFlow',
    inputSchema: IncidentResponseInputSchema,
    outputSchema: IncidentResponseOutputSchema,
  },
  async input => {
    const {output} = await ripostePrompt(input);
    return output!;
  }
);

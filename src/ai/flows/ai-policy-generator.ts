'use server';
/**
 * @fileOverview Agent IA pour la rédaction de brouillons de politiques de sécurité (PSSI, Charte, etc.).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PolicyGeneratorInputSchema = z.object({
  title: z.string().describe('Le titre de la politique à générer (ex: Politique de mots de passe).'),
  organizationContext: z.string().describe('Le contexte de l\'organisation.'),
  targetAudience: z.string().describe('Le public cible (ex: Employés, Administrateurs IT).'),
  framework: z.enum(['ISO 27001', 'ISO 27002', 'RGPD']).default('ISO 27001'),
});
export type PolicyGeneratorInput = z.infer<typeof PolicyGeneratorInputSchema>;

const PolicyGeneratorOutputSchema = z.object({
  content: z.string().describe('Le contenu complet du brouillon de la politique au format Markdown.'),
  keyControls: z.array(z.string()).describe('Les contrôles clés abordés dans ce document.'),
  nextSteps: z.string().describe('Recommandations pour la validation et l\'implémentation.'),
});
export type PolicyGeneratorOutput = z.infer<typeof PolicyGeneratorOutputSchema>;

export async function generatePolicyDraft(input: PolicyGeneratorInput): Promise<PolicyGeneratorOutput> {
  return generatePolicyDraftFlow(input);
}

const policyPrompt = ai.definePrompt({
  name: 'generatePolicyDraftPrompt',
  input: {schema: PolicyGeneratorInputSchema},
  output: {schema: PolicyGeneratorOutputSchema},
  prompt: `Tu es un expert senior en GRC et en rédaction normative ISO 27001.
Ta mission est de rédiger un brouillon professionnel et structuré pour la politique suivante : "{{title}}".

Contexte de l'organisation : {{{organizationContext}}}
Public cible : {{{targetAudience}}}
Référentiel : {{{framework}}}

Le document doit être rédigé en français, avec un ton formel et impératif. Utilise le format Markdown pour la structure (Titres, listes à puces).
Inclus les sections standard : Objet, Domaine d'application, Responsabilités, Description des règles, Sanctions et Références.`,
});

const generatePolicyDraftFlow = ai.defineFlow(
  {
    name: 'generatePolicyDraftFlow',
    inputSchema: PolicyGeneratorInputSchema,
    outputSchema: PolicyGeneratorOutputSchema,
  },
  async input => {
    const {output} = await policyPrompt(input);
    return output!;
  }
);

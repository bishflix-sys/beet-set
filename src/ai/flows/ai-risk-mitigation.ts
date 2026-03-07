'use server';
/**
 * @fileOverview Agent IA pour suggérer des mesures d'atténuation des risques de cybersécurité.
 *
 * - suggestRiskMitigation - Suggère des traitements basés sur un scénario de risque.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RiskMitigationInputSchema = z.object({
  scenario: z.string().describe('Le scénario de risque identifié.'),
  threat: z.string().describe('La menace associée au risque.'),
  impact: z.number().describe('Le niveau d\'impact (1-5).'),
  likelihood: z.number().describe('La probabilité d\'occurrence (1-5).'),
});
export type RiskMitigationInput = z.infer<typeof RiskMitigationInputSchema>;

const MitigationMeasureSchema = z.object({
  measure: z.string().describe('Description de la mesure de sécurité suggérée.'),
  type: z.enum(['Préventive', 'Détectives', 'Corrective']).describe('Le type de mesure.'),
  difficulty: z.enum(['Faible', 'Moyenne', 'Élevée']).describe('La difficulté d\'implémentation.'),
});

const RiskMitigationOutputSchema = z.object({
  suggestedStrategy: z.string().describe('La stratégie globale recommandée (Éviter, Transférer, Atténuer, Accepter).'),
  detailedMeasures: z.array(MitigationMeasureSchema).describe('Liste détaillée des mesures techniques ou organisationnelles.'),
  reasoning: z.string().describe('Explication de la recommandation basée sur les standards ISO 27005.'),
});
export type RiskMitigationOutput = z.infer<typeof RiskMitigationOutputSchema>;

export async function suggestRiskMitigation(input: RiskMitigationInput): Promise<RiskMitigationOutput> {
  return suggestRiskMitigationFlow(input);
}

const mitigationPrompt = ai.definePrompt({
  name: 'suggestRiskMitigationPrompt',
  input: {schema: RiskMitigationInputSchema},
  output: {schema: RiskMitigationOutputSchema},
  prompt: `Tu es un expert en gestion des risques de cybersécurité (ISO 27005).
Analyse le risque suivant et propose une stratégie de traitement appropriée ainsi que des mesures concrètes.

Scénario : {{{scenario}}}
Menace : {{{threat}}}
Score (Impact x Probabilité) : {{impact}} x {{likelihood}}

Génère une réponse structurée incluant la stratégie recommandée et au moins 3 mesures de sécurité précises.`,
});

const suggestRiskMitigationFlow = ai.defineFlow(
  {
    name: 'suggestRiskMitigationFlow',
    inputSchema: RiskMitigationInputSchema,
    outputSchema: RiskMitigationOutputSchema,
  },
  async input => {
    const {output} = await mitigationPrompt(input);
    return output!;
  }
);

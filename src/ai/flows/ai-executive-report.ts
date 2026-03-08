'use server';
/**
 * @fileOverview Agent IA pour la génération de rapports de synthèse destinés au Comité de Direction (CODIR).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExecutiveReportInputSchema = z.object({
  securityScore: z.number().describe('Le score de sécurité global actuel.'),
  complianceRate: z.number().describe('Le taux de conformité ISO 27002.'),
  activeIncidentsCount: z.number().describe('Le nombre d\'incidents en cours.'),
  openVulnsCount: z.number().describe('Le nombre de vulnérabilités non corrigées.'),
  topRisks: z.array(z.string()).describe('Les 3 risques les plus critiques.'),
});
export type ExecutiveReportInput = z.infer<typeof ExecutiveReportInputSchema>;

const ExecutiveReportOutputSchema = z.object({
  executiveSummary: z.string().describe('Synthèse de haut niveau pour les décideurs.'),
  strategicRecommendations: z.array(z.string()).describe('Recommandations stratégiques à court terme.'),
  trendAnalysis: z.string().describe('Analyse de la trajectoire de sécurité.'),
  resourceNeeds: z.string().describe('Besoins éventuels en ressources ou investissements.'),
});
export type ExecutiveReportOutput = z.infer<typeof ExecutiveReportOutputSchema>;

export async function generateExecutiveReport(input: ExecutiveReportInput): Promise<ExecutiveReportOutput> {
  return executiveReportFlow(input);
}

const reportPrompt = ai.definePrompt({
  name: 'generateExecutiveReportPrompt',
  input: {schema: ExecutiveReportInputSchema},
  output: {schema: ExecutiveReportOutputSchema},
  prompt: `Tu es un RSSI (CISO) senior s'adressant au Comité de Direction d'une entreprise souveraine. 
Ton objectif est de présenter l'état de la cybersécurité de manière claire, non technique et axée sur les risques business.

Données actuelles :
- Score Global : {{securityScore}}/100
- Conformité ISO : {{complianceRate}}%
- Incidents Actifs : {{activeIncidentsCount}}
- Failles Ouvertes : {{openVulnsCount}}
- Top Risques :
{{#each topRisks}}
  * {{{this}}}
{{/each}}

Rédige un rapport structuré incluant une synthèse, des recommandations stratégiques et une analyse de tendance. 
Utilise un ton professionnel, rassurant mais lucide sur les menaces. Met en avant l'importance de la souveraineté numérique.`,
});

const executiveReportFlow = ai.defineFlow(
  {
    name: 'executiveReportFlow',
    inputSchema: ExecutiveReportInputSchema,
    outputSchema: ExecutiveReportOutputSchema,
  },
  async input => {
    const {output} = await reportPrompt(input);
    return output!;
  }
);

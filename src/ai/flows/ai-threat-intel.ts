'use server';
/**
 * @fileOverview Agent IA de Threat Intelligence (ISO 27002:2022 - Control 5.7).
 * Analyse les menaces globales pour suggérer des points de vigilance.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ThreatIntelInputSchema = z.object({
  industry: z.string().default('Finance/Tech'),
  region: z.string().default('West Africa'),
});
export type ThreatIntelInput = z.infer<typeof ThreatIntelInputSchema>;

const ThreatSchema = z.object({
  title: z.string(),
  description: z.string(),
  severity: z.enum(['Haute', 'Moyenne', 'Faible']),
  recommendation: z.string(),
});

const ThreatIntelOutputSchema = z.object({
  lastUpdate: z.string(),
  trendingThreats: z.array(ThreatSchema),
  generalAdvisory: z.string(),
});
export type ThreatIntelOutput = z.infer<typeof ThreatIntelOutputSchema>;

export async function generateThreatIntel(input: ThreatIntelInput): Promise<ThreatIntelOutput> {
  return threatIntelFlow(input);
}

const threatPrompt = ai.definePrompt({
  name: 'generateThreatIntelPrompt',
  input: {schema: ThreatIntelInputSchema},
  output: {schema: ThreatIntelOutputSchema},
  prompt: `Tu es un analyste de Threat Intelligence (CTI). 
Génère un bulletin d'information sur les cybermenaces actuelles pour une organisation du secteur {{{industry}}} située en {{{region}}}.

Inclus des menaces réalistes comme le phishing ciblé, les vulnérabilités sur les serveurs Linux/Windows, et les risques liés au Cloud. 
Utilise un ton professionnel et informatif conforme au contrôle 5.7 de l'ISO 27002.`,
});

const threatIntelFlow = ai.defineFlow(
  {
    name: 'threatIntelFlow',
    inputSchema: ThreatIntelInputSchema,
    outputSchema: ThreatIntelOutputSchema,
  },
  async input => {
    const {output} = await threatPrompt(input);
    return output!;
  }
);
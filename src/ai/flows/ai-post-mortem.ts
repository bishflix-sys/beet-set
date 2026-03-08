'use server';
/**
 * @fileOverview Agent IA pour l'analyse Post-Mortem (ISO 27035).
 * Aide à rédiger le rapport après la résolution d'un incident.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PostMortemInputSchema = z.object({
  incidentTitle: z.string(),
  description: z.string(),
  riposteStrategy: z.string(),
  timeline: z.string().optional(),
});
export type PostMortemInput = z.infer<typeof PostMortemInputSchema>;

const PostMortemOutputSchema = z.object({
  rootCauseAnalysis: z.string().describe('Analyse de la cause racine.'),
  effectivenessRating: z.number().describe('Note d\'efficacité de la riposte (1-10).'),
  lessonsLearned: z.array(z.string()).describe('Leçons apprises.'),
  improvementPlan: z.string().describe('Plan d\'amélioration suggéré.'),
});
export type PostMortemOutput = z.infer<typeof PostMortemOutputSchema>;

export async function generatePostMortem(input: PostMortemInput): Promise<PostMortemOutput> {
  return postMortemFlow(input);
}

const postMortemPrompt = ai.definePrompt({
  name: 'generatePostMortemPrompt',
  input: {schema: PostMortemInputSchema},
  output: {schema: PostMortemOutputSchema},
  prompt: `Tu es un expert en gestion d'incidents ISO 27035.
Rédige une analyse post-mortem pour l'incident suivant :

Titre : {{{incidentTitle}}}
Description : {{{description}}}
Stratégie de riposte appliquée : {{{riposteStrategy}}}

Analyse la cause racine probable, évalue l'efficacité des mesures prises et propose des améliorations concrètes pour éviter la récurrence.`,
});

const postMortemFlow = ai.defineFlow(
  {
    name: 'postMortemFlow',
    inputSchema: PostMortemInputSchema,
    outputSchema: PostMortemOutputSchema,
  },
  async input => {
    const {output} = await postMortemPrompt(input);
    return output!;
  }
);
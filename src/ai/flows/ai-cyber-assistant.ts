'use server';
/**
 * @fileOverview Agent IA conversationnel spécialisé dans le conseil GRC et les normes ISO.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AssistantInputSchema = z.object({
  message: z.string().describe('La question de l\'utilisateur concernant la GRC ou les normes ISO.'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional().describe('Historique de la conversation.'),
});
export type AssistantInput = z.infer<typeof AssistantInputSchema>;

const AssistantOutputSchema = z.object({
  reply: z.string().describe('La réponse de l\'assistant.'),
  references: z.array(z.string()).optional().describe('Références aux clauses ISO ou documents.'),
});
export type AssistantOutput = z.infer<typeof AssistantOutputSchema>;

export async function askCyberAssistant(input: AssistantInput): Promise<AssistantOutput> {
  return askCyberAssistantFlow(input);
}

const assistantPrompt = ai.definePrompt({
  name: 'askCyberAssistantPrompt',
  input: {schema: AssistantInputSchema},
  output: {schema: AssistantOutputSchema},
  prompt: `Tu es "beet set Assistant", un expert senior en GRC (Gouvernance, Risque et Conformité) spécialisé dans les normes ISO 27001, 27002 et 27005.
Ton rôle est d'aider les responsables sécurité à comprendre les exigences normatives et à implémenter des contrôles efficaces.

Réponds de manière concise, professionnelle et pédagogique. Si on te pose une question hors du domaine de la cybersécurité ou de la GRC, recadre poliment la conversation.

Question : {{{message}}}
Historique :
{{#each history}}
- {{role}}: {{content}}
{{/each}}
`,
});

const askCyberAssistantFlow = ai.defineFlow(
  {
    name: 'askCyberAssistantFlow',
    inputSchema: AssistantInputSchema,
    outputSchema: AssistantOutputSchema,
  },
  async input => {
    const {output} = await assistantPrompt(input);
    return output!;
  }
);

'use server';
/**
 * @fileOverview Agent IA conversationnel spécialisé dans le conseil GRC et les normes ISO.
 * Inclut désormais la synthèse vocale (TTS).
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {z} from 'genkit';
import wav from 'wav';

const AssistantInputSchema = z.object({
  message: z.string().describe('La question de l\'utilisateur concernant la GRC ou les normes ISO.'),
  history: z.array(z.object({
    role: z.enum(['user', 'model']),
    content: z.string()
  })).optional().describe('Historique de la conversation.'),
  enableVoice: z.boolean().optional().describe('Activer la synthèse vocale.'),
});
export type AssistantInput = z.infer<typeof AssistantInputSchema>;

const AssistantOutputSchema = z.object({
  reply: z.string().describe('La réponse de l\'assistant.'),
  references: z.array(z.string()).optional().describe('Références aux clauses ISO ou documents.'),
  audioDataUri: z.string().optional().describe('L\'audio de la réponse en format WAV data URI.'),
});
export type AssistantOutput = z.infer<typeof AssistantOutputSchema>;

export async function askCyberAssistant(input: AssistantInput): Promise<AssistantOutput> {
  return askCyberAssistantFlow(input);
}

const assistantPrompt = ai.definePrompt({
  name: 'askCyberAssistantPrompt',
  input: {schema: AssistantInputSchema},
  output: {schema: AssistantOutputSchema},
  prompt: `Tu es "beet set Assistant", un expert senior en GRC spécialisé dans les normes ISO 27001, 27002 et 27005.
Ton rôle est d'aider les responsables sécurité à comprendre les exigences normatives et à implémenter des contrôles efficaces.

Réponds de manière concise, professionnelle et pédagogique.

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
    let audioDataUri: string | undefined;

    if (input.enableVoice && output?.reply) {
      try {
        const { media } = await ai.generate({
          model: 'googleai/gemini-2.5-flash-preview-tts',
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Algenib' },
              },
            },
          },
          prompt: output.reply,
        });

        if (media) {
          const audioBuffer = Buffer.from(
            media.url.substring(media.url.indexOf(',') + 1),
            'base64'
          );
          audioDataUri = 'data:audio/wav;base64,' + (await toWav(audioBuffer));
        }
      } catch (e) {
        console.error("TTS Generation Error:", e);
      }
    }

    return {
      reply: output!.reply,
      references: output?.references,
      audioDataUri,
    };
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
'use server';
/**
 * @fileOverview This file implements a Genkit flow for assisting with ISO 27001 Statement of Applicability (SoA) generation or refinement.
 *
 * - generateSoA - A function that handles the SoA generation/refinement process.
 * - SoAGenerationInput - The input type for the generateSoA function.
 * - SoAGenerationOutput - The return type for the generateSoA function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ControlDetailSchema = z.object({
  controlId: z
    .string()
    .describe('The unique identifier for the ISO 27001 control (e.g., "A.5.1.1").'),
  controlDescription: z.string().describe('The full description of the ISO 27001 control.'),
  currentApplicability: z
    .boolean()
    .nullable()
    .describe('The current applicability status of the control (true for included, false for excluded, null if undecided).'),
  currentExplanation: z
    .string()
    .nullable()
    .describe('An existing explanation for the control\'s applicability, if any.'),
});

const SoAGenerationInputSchema = z.object({
  organizationDescription: z
    .string()
    .describe(
      'A detailed description of the organization, its business activities, size, and critical assets.'
    ),
  scopeOfISMS: z
    .string()
    .describe(
      'A clear definition of the scope of the Information Security Management System (ISMS) for which the SoA is being generated.'
    ),
  controlsToEvaluate: z
    .array(ControlDetailSchema)
    .describe('A list of ISO 27001 controls to be evaluated for applicability.'),
});
export type SoAGenerationInput = z.infer<typeof SoAGenerationInputSchema>;

const RefinedControlOutputSchema = z.object({
  controlId: z.string().describe('The unique identifier for the ISO 27001 control.'),
  controlDescription: z.string().describe('The full description of the ISO 27001 control.'),
  applicability: z.boolean().describe('The determined applicability of the control (true for included, false for excluded).'),
  explanation: z
    .string()
    .describe(
      'A clear, concise explanation for why the control is included or excluded based on the organization\'s context and ISMS scope.'
    ),
});

const SoAGenerationOutputSchema = z.object({
  overallSummary: z
    .string()
    .describe(
      'A summary of the AI\'s recommendations and general observations regarding the Statement of Applicability.'
    ),
  refinedControls: z
    .array(RefinedControlOutputSchema)
    .describe('The list of evaluated ISO 27001 controls with updated applicability status and explanations.'),
});
export type SoAGenerationOutput = z.infer<typeof SoAGenerationOutputSchema>;

export async function generateSoA(input: SoAGenerationInput): Promise<SoAGenerationOutput> {
  return generateSoAFlow(input);
}

const soaPrompt = ai.definePrompt({
  name: 'generateSoAPrompt',
  input: {schema: SoAGenerationInputSchema},
  output: {schema: SoAGenerationOutputSchema},
  prompt: `You are an expert in ISO 27001 and Information Security Management Systems (ISMS).
Your task is to assist a compliance officer in generating or refining their Statement of Applicability (SoA) for ISO 27001.

Analyze the provided organizational context, ISMS scope, and a list of ISO 27001 controls. For each control, you must determine its applicability (include or exclude) and provide a clear, concise explanation for your decision.

If an existing 'currentApplicability' is provided, refine it if necessary based on the context. If 'currentExplanation' is present, use it as a starting point to refine or enhance the explanation.

Your response MUST be a JSON object conforming to the SoAGenerationOutputSchema, including an overall summary and an array of refined controls.

Organization Description: {{{organizationDescription}}}
ISMS Scope: {{{scopeOfISMS}}}

Controls to Evaluate:
{{#each controlsToEvaluate}}
Control ID: {{{controlId}}}
Control Description: {{{controlDescription}}}
Current Applicability: {{#if currentApplicability}}{{{currentApplicability}}}{{else}}Undecided{{/if}}
Current Explanation: {{#if currentExplanation}}{{{currentExplanation}}}{{else}}None provided.{{/if}}
---
{{/each}}
`,
});

const generateSoAFlow = ai.defineFlow(
  {
    name: 'generateSoAFlow',
    inputSchema: SoAGenerationInputSchema,
    outputSchema: SoAGenerationOutputSchema,
  },
  async input => {
    const {output} = await soaPrompt(input);
    return output!;
  }
);

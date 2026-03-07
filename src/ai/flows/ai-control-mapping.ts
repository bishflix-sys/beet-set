'use server';
/**
 * @fileOverview An AI agent for suggesting and cross-referencing mappings between security controls from different frameworks.
 *
 * - suggestControlMappings - A function that suggests mappings between security controls.
 * - SuggestControlMappingsInput - The input type for the suggestControlMappings function.
 * - SuggestControlMappingsOutput - The return type for the suggestControlMappings function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ControlSchema = z.object({
  framework: z
    .enum(['ISO 27002', 'NIS2', 'Cyfun'])
    .describe('The framework the control belongs to.'),
  controlId: z.string().describe('The identifier of the control within its framework.'),
  description: z.string().describe('A detailed description of the control.'),
});

const SuggestControlMappingsInputSchema = z.object({
  controls: z.array(ControlSchema).describe('A list of security controls to be mapped and cross-referenced.'),
});
export type SuggestControlMappingsInput = z.infer<typeof SuggestControlMappingsInputSchema>;

const SuggestedMappingSchema = z.object({
  control1: ControlSchema.pick(['framework', 'controlId']).describe('The first control in the mapping.'),
  control2: ControlSchema.pick(['framework', 'controlId']).describe('The second control in the mapping.'),
  reasoning: z
    .string()
    .describe('An explanation of why these two controls are considered a mapping.'),
});

const SuggestControlMappingsOutputSchema = z.object({
  mappings: z.array(SuggestedMappingSchema).describe('A list of suggested mappings between security controls from different frameworks.'),
});
export type SuggestControlMappingsOutput = z.infer<typeof SuggestControlMappingsOutputSchema>;

export async function suggestControlMappings(
  input: SuggestControlMappingsInput
): Promise<SuggestControlMappingsOutput> {
  return suggestControlMappingsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestControlMappingsPrompt',
  input: {schema: SuggestControlMappingsInputSchema},
  output: {schema: SuggestControlMappingsOutputSchema},
  prompt: `You are an expert in cybersecurity compliance and GRC (Governance, Risk, and Compliance).
Your task is to analyze a list of security controls from various frameworks (ISO 27002, NIS2, Cyfun) and suggest cross-references or mappings between them.
Identify controls that address similar security objectives or requirements, even if their wording or specific implementation details differ.
For each suggested mapping, provide a clear explanation of why they are considered a match.

Input Controls:
{{#each controls}}
Framework: {{{framework}}}
Control ID: {{{controlId}}}
Description: {{{description}}}
---
{{/each}}

Based on the input controls, generate a list of suggested mappings between controls that are functionally equivalent or highly related, providing a brief reasoning for each.`,
});

const suggestControlMappingsFlow = ai.defineFlow(
  {
    name: 'suggestControlMappingsFlow',
    inputSchema: SuggestControlMappingsInputSchema,
    outputSchema: SuggestControlMappingsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

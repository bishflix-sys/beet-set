
'use server';
/**
 * @fileOverview Agent IA pour l'évaluation de la sécurité des tiers (TPRM).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VendorAssessmentInputSchema = z.object({
  vendorName: z.string(),
  serviceProvided: z.string(),
  securityDetails: z.string().describe('Détails fournis par le fournisseur (ex: certifications, accès au SI).'),
});
export type VendorAssessmentInput = z.infer<typeof VendorAssessmentInputSchema>;

const VendorAssessmentOutputSchema = z.object({
  riskScore: z.number().min(1).max(10).describe('Note de risque global.'),
  recommendedStatus: z.enum(['Approuvé', 'En évaluation', 'Risqué', 'Bloqué']),
  keyConcerns: z.array(z.string()).describe('Points de vigilance identifiés.'),
  suggestedControls: z.array(z.string()).describe('Contrôles ISO 27002 à exiger contractuellement.'),
});
export type VendorAssessmentOutput = z.infer<typeof VendorAssessmentOutputSchema>;

export async function assessVendorSecurity(input: VendorAssessmentInput): Promise<VendorAssessmentOutput> {
  return vendorAssessmentFlow(input);
}

const vendorPrompt = ai.definePrompt({
  name: 'assessVendorSecurityPrompt',
  input: {schema: VendorAssessmentInputSchema},
  output: {schema: VendorAssessmentOutputSchema},
  prompt: `Tu es un expert en TPRM (Third-Party Risk Management) et ISO 27001.
Analyse les informations suivantes concernant le fournisseur "{{vendorName}}" qui fournit le service : "{{serviceProvided}}".

Détails de sécurité : {{{securityDetails}}}

Évalue le risque que ce tiers fait peser sur l'organisation. Propose un statut et identifie les contrôles de l'annexe A de l'ISO 27001 (notamment A.15) qui doivent être mis en place.`,
});

const vendorAssessmentFlow = ai.defineFlow(
  {
    name: 'vendorAssessmentFlow',
    inputSchema: VendorAssessmentInputSchema,
    outputSchema: VendorAssessmentOutputSchema,
  },
  async input => {
    const {output} = await vendorPrompt(input);
    return output!;
  }
);

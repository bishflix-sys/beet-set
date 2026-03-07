
"use client";

import React, { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, ClipboardCheck } from 'lucide-react';
import { generateSoA, SoAGenerationOutput } from '@/ai/flows/ai-soa-generation';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

export default function CyfunPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [soaResult, setSoAResult] = useState<SoAGenerationOutput | null>(null);
  
  const [orgDesc, setOrgDesc] = useState('Entreprise fournissant des analyses financières basées sur le cloud pour les PME en Afrique de l\'Ouest.');
  const [scope, setScope] = useState('Toutes les installations de traitement de l\'information et les données stockées dans notre centre de données régional.');

  const handleGenerateSoA = async () => {
    setLoading(true);
    try {
      const input = {
        organizationDescription: orgDesc,
        scopeOfISMS: scope,
        controlsToEvaluate: [
          {
            controlId: 'A.5.1',
            controlDescription: 'Politiques de sécurité de l\'information',
            currentApplicability: true,
            currentExplanation: 'Nous avons déjà une politique de sécurité globale.'
          },
          {
            controlId: 'A.12.1.2',
            controlDescription: 'Gestion des changements',
            currentApplicability: null,
            currentExplanation: null
          }
        ]
      };
      const result = await generateSoA(input);
      setSoAResult(result);
      toast({
        title: "SoA Générée",
        description: "La déclaration d'applicabilité a été rédigée avec succès."
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Échec de la génération",
        description: "Erreur lors de la génération de la SoA avec l'IA."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('cyfun')}</h1>
          <p className="text-muted-foreground">{t('cyfunDescription')}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="size-5" />
              {t('selfAssessment')}
            </CardTitle>
            <CardDescription>{t('determineCompliance')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t('progress')}: Niveau 1 (Basique)</span>
                <span className="font-bold">65%</span>
              </div>
              <Progress value={65} className="h-2" />
            </div>
            
            <div className="space-y-4">
              {[
                "Q1 : Y a-t-il un RSSI désigné ?",
                "Q2 : Les sauvegardes des données critiques sont-elles quotidiennes ?",
                "Q3 : Le MFA est-il imposé pour les comptes administratifs ?"
              ].map((q, i) => (
                <div key={i} className="p-4 rounded-lg border border-border/50 flex items-center justify-between">
                  <span className="text-sm font-medium">{q}</span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">Non</Button>
                    <Button size="sm">Oui</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-accent/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="size-5 text-accent" />
              {t('aiSoAGenerator')}
            </CardTitle>
            <CardDescription>{t('automateSoA')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>{t('orgDescription')}</Label>
              <Textarea 
                value={orgDesc} 
                onChange={(e) => setOrgDesc(e.target.value)}
                placeholder="Décrivez vos activités métier..." 
              />
            </div>
            <div className="space-y-2">
              <Label>{t('ismsScope')}</Label>
              <Input 
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                placeholder="Définissez le périmètre de l'évaluation..." 
              />
            </div>
            <Button onClick={handleGenerateSoA} disabled={loading} className="w-full gap-2 bg-accent hover:bg-accent/90">
              <Sparkles className="size-4" />
              {loading ? t('thinking') : t('generateSoA')}
            </Button>

            {soaResult && (
              <div className="mt-6 p-4 bg-muted rounded-lg space-y-4">
                <div className="text-sm font-semibold text-primary">{t('aiRecommendationSummary')} :</div>
                <p className="text-sm text-muted-foreground">{soaResult.overallSummary}</p>
                <div className="space-y-3">
                  {soaResult.refinedControls.map((ctrl, i) => (
                    <div key={i} className="p-3 bg-card rounded border border-border/50">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-mono font-bold text-xs">{ctrl.controlId}</span>
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${ctrl.applicability ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                          {ctrl.applicability ? 'Inclus' : 'Exclu'}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{ctrl.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

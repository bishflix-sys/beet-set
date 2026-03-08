
"use client";

import React, { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, ClipboardCheck, ShieldCheck, ArrowRight, CheckCircle2, Circle, AlertCircle } from 'lucide-react';
import { generateSoA, SoAGenerationOutput } from '@/ai/flows/ai-soa-generation';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export default function CyfunPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [soaResult, setSoAResult] = useState<SoAGenerationOutput | null>(null);
  
  const [orgDesc, setOrgDesc] = useState('Fournisseur de services financiers cloud basé à Dakar.');
  const [scope, setScope] = useState('Gestion des données clients et infrastructure cloud régionale.');

  const isoClauses = [
    { id: '4', title: "Contexte de l'organisation", status: 'completed', description: "Identification des enjeux internes et externes." },
    { id: '5', title: "Leadership", status: 'completed', description: "Engagement de la direction et politique de sécurité." },
    { id: '6', title: "Planification", status: 'in-progress', description: "Analyse des risques et objectifs de sécurité." },
    { id: '7', title: "Support", status: 'pending', description: "Ressources, compétences et sensibilisation." },
    { id: '8', title: "Fonctionnement", status: 'pending', description: "Mise en œuvre des processus et contrôles." },
    { id: '9', title: "Évaluation des performances", status: 'pending', description: "Surveillance, mesure et audit interne." },
    { id: '10', title: "Amélioration", status: 'pending', description: "Non-conformités et actions correctives." },
  ];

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
            currentExplanation: 'Politique PSSI v2.1 en vigueur.'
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
        description: "La déclaration d'applicabilité ISO 27001 a été rédigée avec succès."
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Échec de la génération",
        description: "Erreur lors de la génération de la SoA par l'IA."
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
          <p className="text-muted-foreground">Pilotez votre conformité ISO 27001 et générez votre SoA intelligente.</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-8">
          <Card className="rounded-[2.5rem] shadow-xl border-border/40 overflow-hidden">
            <CardHeader className="bg-accent/5 border-b border-border/20 p-8">
              <div className="flex justify-between items-center mb-4">
                <CardTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-widest">
                  <ShieldCheck className="size-7 text-primary" />
                  Gap Analysis ISO 27001
                </CardTitle>
                <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1 text-sm font-bold">42% de conformité</Badge>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-black uppercase tracking-widest text-muted-foreground">
                  <span>Progression globale du SMSI</span>
                  <span className="text-primary">Étape 3 : Planification</span>
                </div>
                <Progress value={42} className="h-3 rounded-full bg-primary/10" />
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-4">
                {isoClauses.map((clause) => (
                  <div key={clause.id} className={cn(
                    "p-5 rounded-[1.5rem] border transition-all flex items-center justify-between group cursor-pointer",
                    clause.status === 'completed' ? "bg-emerald-50/50 border-emerald-100 hover:bg-emerald-50" :
                    clause.status === 'in-progress' ? "bg-primary/5 border-primary/10 hover:bg-primary/10" :
                    "bg-white border-border/40 hover:border-primary/20"
                  )}>
                    <div className="flex items-center gap-5">
                      <div className={cn(
                        "size-12 rounded-2xl flex items-center justify-center font-black text-lg transition-transform group-hover:scale-110",
                        clause.status === 'completed' ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" :
                        clause.status === 'in-progress' ? "bg-primary text-white shadow-lg shadow-primary/20 animate-pulse" :
                        "bg-muted text-muted-foreground"
                      )}>
                        {clause.id}
                      </div>
                      <div>
                        <h4 className="font-bold text-foreground text-base">{clause.title}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">{clause.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className={cn(
                        "text-[10px] font-black uppercase tracking-widest py-1",
                        clause.status === 'completed' ? "border-emerald-200 text-emerald-600 bg-emerald-50" :
                        clause.status === 'in-progress' ? "border-primary/20 text-primary bg-primary/5" :
                        "border-border text-muted-foreground"
                      )}>
                        {clause.status}
                      </Badge>
                      <ArrowRight className="size-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <Card className="rounded-[2.5rem] shadow-2xl border-accent/20 overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <Sparkles className="size-32 text-accent" />
            </div>
            <CardHeader className="bg-accent/5 p-8 border-b border-accent/10">
              <CardTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-widest text-accent">
                <Sparkles className="size-7" />
                Assistant SoA IA
              </CardTitle>
              <CardDescription className="text-sm font-medium mt-2">Génération automatisée de la Déclaration d'Applicabilité (ISO 27001 Annex A).</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('orgDescription')}</Label>
                <Textarea 
                  value={orgDesc} 
                  onChange={(e) => setOrgDesc(e.target.value)}
                  placeholder="Décrivez vos activités..." 
                  className="rounded-2xl border-accent/20 min-h-[100px] focus-visible:ring-accent/30 text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('ismsScope')}</Label>
                <Input 
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  placeholder="Périmètre ISO 27001..." 
                  className="rounded-2xl border-accent/20 h-12 focus-visible:ring-accent/30 text-sm"
                />
              </div>
              <Button onClick={handleGenerateSoA} disabled={loading} className="w-full h-14 rounded-2xl gap-3 bg-accent hover:bg-accent/90 shadow-xl shadow-accent/20 text-accent-foreground font-black uppercase tracking-widest text-xs">
                {loading ? <Circle className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                {loading ? t('thinking') : t('generateSoA')}
              </Button>

              {soaResult && (
                <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="p-6 bg-accent/5 border border-accent/10 rounded-2xl shadow-inner">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-accent mb-2">Résumé de l'Applicabilité</h4>
                    <p className="text-xs text-muted-foreground italic leading-relaxed">{soaResult.overallSummary}</p>
                  </div>
                  <div className="space-y-3">
                    {soaResult.refinedControls.map((ctrl, i) => (
                      <div key={i} className="p-5 bg-white rounded-2xl border border-border/40 shadow-sm hover:border-accent/30 transition-all">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-mono font-black text-xs text-primary">{ctrl.controlId}</span>
                          <Badge className={cn(
                            "text-[10px] uppercase font-black px-3 py-1 rounded-full",
                            ctrl.applicability ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
                          )}>
                            {ctrl.applicability ? 'Applicable' : 'Exclu'}
                          </Badge>
                        </div>
                        <p className="text-xs font-bold text-foreground mb-1 leading-snug">{ctrl.controlDescription}</p>
                        <p className="text-[11px] text-muted-foreground leading-relaxed italic">{ctrl.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

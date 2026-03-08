
"use client";

import React, { useState, useMemo } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, updateDoc, doc, setDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, ShieldCheck, ArrowRight, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { generateSoA, SoAGenerationOutput } from '@/ai/flows/ai-soa-generation';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const DEFAULT_CLAUSES = [
  { id: '4', title: "Contexte de l'organisation", description: "Identification des enjeux internes et externes." },
  { id: '5', title: "Leadership", description: "Engagement de la direction et politique de sécurité." },
  { id: '6', title: "Planification", description: "Analyse des risques et objectifs de sécurité." },
  { id: '7', title: "Support", description: "Ressources, compétences et sensibilisation." },
  { id: '8', title: "Fonctionnement", description: "Mise en œuvre des processus et contrôles." },
  { id: '9', title: "Évaluation des performances", description: "Surveillance, mesure et audit interne." },
  { id: '10', title: "Amélioration", description: "Non-conformités et actions correctives." },
];

export default function CyfunPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const firestore = useFirestore();
  const [loading, setLoading] = useState(false);
  const [soaResult, setSoAResult] = useState<SoAGenerationOutput | null>(null);
  
  const [orgDesc, setOrgDesc] = useState('Fournisseur de services cloud basé à Dakar.');
  const [scope, setScope] = useState('Gestion des données clients et infrastructure cloud régionale.');

  const clausesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'compliance_clauses') : null, [firestore]);
  const { data: storedClauses, loading: clausesLoading } = useCollection(clausesQuery);

  const clauses = useMemo(() => {
    return DEFAULT_CLAUSES.map(dc => {
      const stored = storedClauses?.find(sc => sc.id === dc.id);
      return { ...dc, status: (stored as any)?.status || 'pending' };
    });
  }, [storedClauses]);

  const progressValue = useMemo(() => {
    if (!clauses.length) return 0;
    const completed = clauses.filter(c => c.status === 'completed').length;
    return Math.round((completed / clauses.length) * 100);
  }, [clauses]);

  const toggleClauseStatus = async (id: string, currentStatus: string) => {
    if (!firestore) return;
    const nextStatus = currentStatus === 'completed' ? 'pending' : currentStatus === 'pending' ? 'in-progress' : 'completed';
    const clauseRef = doc(firestore, 'compliance_clauses', id);
    await setDoc(clauseRef, { id, status: nextStatus }, { merge: true });
    toast({ title: "Mise à jour", description: `La clause ${id} est maintenant : ${nextStatus}` });
  };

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
      toast({ title: "SoA Générée", description: "La déclaration d'applicabilité a été rédigée." });
    } catch (error) {
      toast({ variant: "destructive", title: "Échec", description: "Erreur lors de la génération par l'IA." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('cyfun')}</h1>
          <p className="text-muted-foreground">Pilotez votre conformité ISO 27001 and générez votre SoA intelligente.</p>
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
                <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-1 text-sm font-bold">{progressValue}% de conformité</Badge>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-black uppercase tracking-widest text-muted-foreground">
                  <span>Progression globale des exigences</span>
                  <span className="text-primary">Sur les clauses 4 à 10</span>
                </div>
                <Progress value={progressValue} className="h-3 rounded-full bg-primary/10" />
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-4">
                {clausesLoading ? (
                  <div className="flex justify-center py-10"><Loader2 className="animate-spin text-primary opacity-20" /></div>
                ) : clauses.map((clause) => (
                  <div 
                    key={clause.id} 
                    onClick={() => toggleClauseStatus(clause.id, clause.status)}
                    className={cn(
                      "p-5 rounded-[1.5rem] border transition-all flex items-center justify-between group cursor-pointer",
                      clause.status === 'completed' ? "bg-emerald-50/50 border-emerald-100 hover:bg-emerald-50" :
                      clause.status === 'in-progress' ? "bg-primary/5 border-primary/10 hover:bg-primary/10" :
                      "bg-white border-border/40 hover:border-primary/20"
                    )}
                  >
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
            <CardHeader className="bg-accent/5 p-8 border-b border-accent/10">
              <CardTitle className="flex items-center gap-3 text-2xl font-black uppercase tracking-widest text-accent">
                <Sparkles className="size-7" />
                Assistant SoA IA
              </CardTitle>
              <CardDescription className="text-sm font-medium mt-2">Génération automatisée de la Déclaration d'Applicabilité.</CardDescription>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('orgDescription')}</Label>
                <Textarea 
                  value={orgDesc} 
                  onChange={(e) => setOrgDesc(e.target.value)}
                  placeholder="Décrivez vos activités..." 
                  className="rounded-2xl border-accent/20 min-h-[100px] text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">{t('ismsScope')}</Label>
                <Input 
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  placeholder="Périmètre ISO 27001..." 
                  className="rounded-2xl border-accent/20 h-12 text-sm"
                />
              </div>
              <Button onClick={handleGenerateSoA} disabled={loading} className="w-full h-14 rounded-2xl gap-3 bg-accent hover:bg-accent/90 shadow-xl shadow-accent/20 text-accent-foreground font-black uppercase tracking-widest text-xs">
                {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                {loading ? t('thinking') : t('generateSoA')}
              </Button>

              {soaResult && (
                <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="p-6 bg-accent/5 border border-accent/10 rounded-2xl">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-accent mb-2">Résumé IA</h4>
                    <p className="text-xs text-muted-foreground italic leading-relaxed">{soaResult.overallSummary}</p>
                  </div>
                  <div className="space-y-3">
                    {soaResult.refinedControls.map((ctrl, i) => (
                      <div key={i} className="p-5 bg-white rounded-2xl border border-border/40 shadow-sm">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-mono font-black text-xs text-primary">{ctrl.controlId}</span>
                          <Badge className={cn(
                            "text-[10px] uppercase font-black px-3 py-1 rounded-full",
                            ctrl.applicability ? 'bg-emerald-500' : 'bg-red-500'
                          )}>
                            {ctrl.applicability ? 'Applicable' : 'Exclu'}
                          </Badge>
                        </div>
                        <p className="text-xs font-bold text-foreground mb-1">{ctrl.controlDescription}</p>
                        <p className="text-[11px] text-muted-foreground italic leading-snug">{ctrl.explanation}</p>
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

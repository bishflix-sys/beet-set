
"use client";

import React, { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase, useAuth } from '@/firebase';
import { collection, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Plus, AlertCircle, CheckCircle2, Clock, ShieldAlert, Loader2, Zap, ShieldCheck, ClipboardCheck, BrainCircuit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { suggestIncidentResponse, IncidentResponseOutput } from '@/ai/flows/ai-incident-response';
import { generatePostMortem, PostMortemOutput } from '@/ai/flows/ai-post-mortem';

export default function IncidentsPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  const { auth } = useAuth();
  const { toast } = useToast();

  const [riposteLoading, setRiposteLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [postMortemLoading, setPostMortemLoading] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<any>(null);
  const [riposteResult, setRiposteResult] = useState<IncidentResponseOutput | null>(null);
  const [postMortemResult, setPostMortemResult] = useState<PostMortemOutput | null>(null);
  const [isRiposteDialogOpen, setIsRiposteDialogOpen] = useState(false);
  const [isPostMortemOpen, setIsPostMortemOpen] = useState(false);

  const incidentsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'incidents') : null, [firestore]);
  const { data: incidents, loading } = useCollection(incidentsQuery);

  const logActivity = async (action: string, details: string, type: 'info' | 'warning' | 'error' = 'info') => {
    if (!firestore || !auth?.currentUser) return;
    addDoc(collection(firestore, 'activities'), {
      userId: auth.currentUser.uid,
      userEmail: auth.currentUser.email,
      action,
      details,
      timestamp: serverTimestamp(),
      type
    });
  };

  const handleAddIncident = () => {
    if (!firestore) return;
    
    const newIncident = {
      title: "Suspicion d'exfiltration de données",
      date: new Date().toISOString().split('T')[0],
      severity: "Critique",
      status: "En cours",
      reportedBy: "SOC Automatique",
      description: "Pics anormaux de trafic sortant vers une IP non répertoriée.",
      createdAt: serverTimestamp(),
    };

    addDoc(collection(firestore, 'incidents'), newIncident)
      .then(() => {
        toast({ title: t('newIncident'), description: "L'incident a été ajouté au journal." });
        logActivity('Incident Détecté', `Nouveau cas critique : ${newIncident.title}`, 'error');
      });
  };

  const handleGenerateRiposte = async (incident: any) => {
    setSelectedIncident(incident);
    setRiposteLoading(true);
    setIsRiposteDialogOpen(true);
    setRiposteResult(null);
    try {
      const result = await suggestIncidentResponse({
        title: incident.title,
        severity: incident.severity as any,
        description: incident.description || "Aucune description fournie."
      });
      setRiposteResult(result);
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur Riposte IA", description: "Impossible de générer le plan de crise." });
      setIsRiposteDialogOpen(false);
    } finally {
      setRiposteLoading(false);
    }
  };

  const handlePostMortem = async (incident: any) => {
    setSelectedIncident(incident);
    setPostMortemLoading(true);
    setIsPostMortemOpen(true);
    setPostMortemResult(null);
    try {
      const result = await generatePostMortem({
        incidentTitle: incident.title,
        description: incident.description || "N/A",
        riposteStrategy: incident.treatmentStrategy || "Actions de remédiation manuelles"
      });
      setPostMortemResult(result);
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur Post-Mortem", description: "Échec de l'analyse IA." });
    } finally {
      setPostMortemLoading(false);
    }
  };

  const executeRiposte = async () => {
    if (!firestore || !selectedIncident || !riposteResult) return;
    setExecuting(true);
    
    try {
      updateDoc(doc(firestore, 'incidents', selectedIncident.id), {
        status: 'En analyse',
        treatmentStrategy: riposteResult.strategy,
        riposteExecutedAt: serverTimestamp()
      });

      await logActivity(
        'Riposte Exécutée', 
        `Confinement de type "${riposteResult.strategy}" appliqué sur l'incident ${selectedIncident.title}`,
        'error'
      );

      toast({
        title: "Riposte Appliquée",
        description: "Les mesures de confinement ont été transmises aux équipes réseau.",
      });
      setIsRiposteDialogOpen(false);
    } catch (e) {
      toast({ variant: "destructive", title: "Échec technique", description: "Impossible d'exécuter la riposte." });
    } finally {
      setExecuting(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('incidents')}</h1>
          <p className="text-muted-foreground">{t('incidentLogDescription')}</p>
        </div>
        <Button onClick={handleAddIncident} className="gap-2 bg-destructive hover:bg-destructive/90 text-white shadow-lg shadow-destructive/20">
          <Plus className="size-4" />
          {t('newIncident')}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-destructive/5 border-destructive/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertCircle className="size-4 text-destructive" />
              {t('criticalHigh')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{incidents?.filter(i => i.severity === 'Critique' || i.severity === 'Élevé').length || 0}</div>
            <p className="text-xs text-muted-foreground">Nécessitant une notification immédiate</p>
          </CardContent>
        </Card>
        <Card className="bg-accent/5 border-accent/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="size-4 text-accent" />
              {t('avgResolutionTime')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">4.2h</div>
            <p className="text-xs text-muted-foreground">-15% depuis le mois dernier</p>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-600" />
              {t('closedThisMonth')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{incidents?.filter(i => i.status === 'Résolu').length || 0}</div>
            <p className="text-xs text-muted-foreground">Rapports post-incident complétés</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('reportedIncidents')}</CardTitle>
          <CardDescription>{t('incidentHistoryDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>{t('description')}</TableHead>
                <TableHead>Sévérité</TableHead>
                <TableHead>{t('status')}</TableHead>
                <TableHead className="text-right">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8">Chargement...</TableCell></TableRow>
              ) : incidents?.map((inc) => (
                <TableRow key={inc.id}>
                  <TableCell className="text-sm">{inc.date}</TableCell>
                  <TableCell className="font-medium">{inc.title}</TableCell>
                  <TableCell>
                    <Badge variant={inc.severity === 'Critique' ? 'destructive' : inc.severity === 'Élevé' ? 'default' : 'secondary'}>
                      {inc.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={`size-2 rounded-full ${inc.status === 'En cours' ? 'bg-red-500 animate-pulse' : inc.status === 'Résolu' ? 'bg-emerald-500' : 'bg-blue-500'}`} />
                      <span className="text-sm">{inc.status}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right space-x-2">
                    {inc.status !== 'Résolu' ? (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 gap-2"
                        onClick={() => handleGenerateRiposte(inc)}
                      >
                        <ShieldAlert className="size-3" />
                        Riposte IA
                      </Button>
                    ) : (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-primary hover:bg-primary/10 gap-2"
                        onClick={() => handlePostMortem(inc)}
                      >
                        <ClipboardCheck className="size-3" />
                        Post-Mortem IA
                      </Button>
                    )}
                    <Button variant="link" size="sm">{t('viewDetails')}</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isRiposteDialogOpen} onOpenChange={setIsRiposteDialogOpen}>
        <DialogContent className="max-w-3xl bg-slate-950 text-slate-100 border-red-900/50 shadow-2xl shadow-red-500/10">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-500">
              <Zap className="size-5 fill-red-500" />
              Plan de Riposte Sévère - {selectedIncident?.title}
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4 space-y-6">
            {riposteLoading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="size-10 animate-spin text-red-500" />
                <p className="text-sm text-red-400 font-mono animate-pulse uppercase tracking-widest">Calcul de la riposte en cours...</p>
              </div>
            ) : riposteResult ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <div className="p-4 bg-red-950/30 border border-red-900/50 rounded-xl">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-red-400 mb-1">Stratégie de Crise Recommandée</h4>
                  <p className="text-2xl font-bold tracking-tight text-white">{riposteResult.strategy}</p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Actions de Confinement Immédiat</h4>
                  <div className="grid gap-3">
                    {riposteResult.immediateActions.map((action, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 flex flex-col gap-2 hover:border-red-500/30 transition-colors">
                        <div className="flex justify-between items-start">
                          <span className="font-bold text-sm text-slate-100">{action.action}</span>
                          <Badge className="bg-red-600 text-[10px] font-bold">{action.priority}</Badge>
                        </div>
                        <p className="text-xs text-slate-400 italic">Impact opérationnel : {action.consequence}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Conformité & Obligations</h4>
                    <p className="text-[11px] leading-relaxed text-slate-300">{riposteResult.legalObligations}</p>
                  </div>
                  <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Raisonnement Expert</h4>
                    <p className="text-[11px] leading-relaxed text-slate-400 font-mono">{riposteResult.reasoning}</p>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
          
          <DialogFooter className="border-t border-slate-800 pt-6 mt-4">
            <Button variant="ghost" className="text-slate-400 hover:text-white hover:bg-slate-900" onClick={() => setIsRiposteDialogOpen(false)}>
              {t('cancel')}
            </Button>
            <Button 
              className="bg-red-600 hover:bg-red-700 font-bold px-8 shadow-lg shadow-red-900/40"
              disabled={executing || riposteLoading}
              onClick={executeRiposte}
            >
              {executing ? <Loader2 className="size-4 animate-spin mr-2" /> : <ShieldCheck className="size-4 mr-2" />}
              EXÉCUTER LE CONFINEMENT
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isPostMortemOpen} onOpenChange={setIsPostMortemOpen}>
        <DialogContent className="max-w-2xl rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BrainCircuit className="size-5 text-primary" />
              Analyse Post-Mortem IA - {selectedIncident?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="py-6">
            {postMortemLoading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <Loader2 className="size-8 animate-spin text-primary" />
                <p className="text-xs font-black uppercase tracking-widest animate-pulse">Analyse rétrospective...</p>
              </div>
            ) : postMortemResult ? (
              <div className="space-y-6">
                <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary mb-2">Cause Racine</h4>
                  <p className="text-sm leading-relaxed">{postMortemResult.rootCauseAnalysis}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-muted rounded-2xl">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Efficacité Riposte</h4>
                    <div className="text-2xl font-black">{postMortemResult.effectivenessRating}/10</div>
                  </div>
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mb-2">Leçons Apprises</h4>
                    <ul className="text-[10px] space-y-1 list-disc pl-4 font-medium">
                      {postMortemResult.lessonsLearned.map((l, i) => <li key={i}>{l}</li>)}
                    </ul>
                  </div>
                </div>

                <div className="p-5 bg-slate-900 text-slate-100 rounded-2xl">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Plan d'Amélioration ISO</h4>
                  <p className="text-xs font-mono opacity-80 leading-relaxed">{postMortemResult.improvementPlan}</p>
                </div>
              </div>
            ) : null}
          </div>
          <DialogFooter>
            <Button onClick={() => setIsPostMortemOpen(false)} className="rounded-xl px-8">Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

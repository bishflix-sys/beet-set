
"use client";

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase, useAuth } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Database, AlertTriangle, Loader2, Sparkles, BrainCircuit, Shield, Monitor, Server as ServerIcon, Cloud, HardDrive, Play } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { suggestRiskMitigation, RiskMitigationOutput } from '@/ai/flows/ai-risk-mitigation';
import { useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function RisksPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { auth } = useAuth();
  const searchParams = useSearchParams();
  
  const [isAssetDialogOpen, setIsAssetDialogOpen] = useState(false);
  const [isRiskDialogOpen, setIsRiskDialogOpen] = useState(false);
  const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<RiskMitigationOutput | null>(null);
  const [activeTab, setActiveTab] = useState('assets');
  const [creatingTask, setCreatingTask] = useState<number | null>(null);

  const assetsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'assets') : null, [firestore]);
  const risksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'risks') : null, [firestore]);

  const { data: assets, loading: assetsLoading } = useCollection(assetsQuery);
  const { data: risks, loading: risksLoading } = useCollection(risksQuery);

  useEffect(() => {
    if (searchParams.get('likelihood') || searchParams.get('impact')) {
      setActiveTab('risks');
    }
  }, [searchParams]);

  const filteredRisks = React.useMemo(() => {
    if (!risks) return [];
    const lik = searchParams.get('likelihood');
    const imp = searchParams.get('impact');
    if (!lik && !imp) return risks;
    return risks.filter((r: any) => 
      (!lik || r.likelihood === parseInt(lik)) && 
      (!imp || r.impact === parseInt(imp))
    );
  }, [risks, searchParams]);

  const logActivity = async (action: string, details: string) => {
    if (!firestore || !auth?.currentUser) return;
    addDoc(collection(firestore, 'activities'), {
      userId: auth.currentUser.uid,
      userEmail: auth.currentUser.email,
      action,
      details,
      timestamp: serverTimestamp(),
      type: 'info'
    });
  };

  const handleAiAssistance = async (risk: any) => {
    setAiLoading(true);
    setIsAiDialogOpen(true);
    try {
      const result = await suggestRiskMitigation({
        scenario: risk.scenario,
        threat: risk.threat,
        impact: risk.impact,
        likelihood: risk.likelihood
      });
      setAiResult(result);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erreur IA",
        description: "Impossible de contacter l'expert IA."
      });
      setIsAiDialogOpen(false);
    } finally {
      setAiLoading(false);
    }
  };

  const createActionFromAi = async (measure: any, index: number) => {
    if (!firestore || !auth?.currentUser) return;
    setCreatingTask(index);
    
    const taskData = {
      title: measure.measure,
      assignedTo: 'Responsable Sécurité',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priority: measure.difficulty === 'Élevée' ? 'Haute' : 'Moyenne',
      status: 'À faire',
      createdAt: serverTimestamp(),
      createdBy: auth.currentUser.email,
      source: 'IA Mitigation'
    };

    try {
      await addDoc(collection(firestore, 'tasks'), taskData);
      toast({ title: "Action planifiée", description: "La mesure a été ajoutée au plan d'action." });
      logActivity('Action Planifiée', `Tâche créée depuis l'IA : ${taskData.title}`);
    } catch (e) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de créer la tâche." });
    } finally {
      setCreatingTask(null);
    }
  };

  const handleAddAsset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firestore) return;
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const assetData = {
      name: formData.get('name') as string,
      type: formData.get('type') as string,
      criticality: formData.get('criticality') as string,
      location: formData.get('location') as string,
      owner: formData.get('owner') as string,
      confidentiality: parseInt(formData.get('confidentiality') as string || '1'),
      integrity: parseInt(formData.get('integrity') as string || '1'),
      availability: parseInt(formData.get('availability') as string || '1'),
      status: 'Active',
      createdAt: serverTimestamp(),
    };

    addDoc(collection(firestore, 'assets'), assetData)
      .then(() => {
        toast({ title: "Actif ajouté", description: `${assetData.name} est maintenant suivi.` });
        logActivity('Ajout Actif', `Nouvel actif (PC/Serveur) : ${assetData.name}`);
        setIsAssetDialogOpen(false);
      })
      .catch(async (err) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'assets',
          operation: 'create',
          requestResourceData: assetData
        }));
      })
      .finally(() => setLoading(false));
  };

  const handleAddRisk = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firestore) return;
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const likelihood = parseInt(formData.get('likelihood') as string);
    const impact = parseInt(formData.get('impact') as string);
    const assetId = formData.get('assetId') as string;
    const asset = assets?.find(a => a.id === assetId);
    
    const riskData = {
      scenario: formData.get('scenario') as string,
      threat: formData.get('threat') as string,
      likelihood,
      impact,
      score: likelihood * impact,
      treatment: formData.get('treatment') as string,
      assetId: assetId,
      assetName: asset?.name || 'N/A',
      createdAt: serverTimestamp(),
    };

    addDoc(collection(firestore, 'risks'), riskData)
      .then(() => {
        toast({ title: "Risque identifié", description: "Le registre des risques a été mis à jour." });
        logActivity('Nouveau Risque', `Scénario de risque : ${riskData.scenario}`);
        setIsRiskDialogOpen(false);
      })
      .catch(async (err) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: 'risks',
          operation: 'create',
          requestResourceData: riskData
        }));
      })
      .finally(() => setLoading(false));
  };

  const getAssetIcon = (type: string) => {
    switch (type) {
      case 'Poste de travail': return <Monitor className="size-4 text-primary" />;
      case 'Serveur': return <ServerIcon className="size-4 text-orange-500" />;
      case 'Données': return <Database className="size-4 text-blue-500" />;
      case 'Infrastructure': return <HardDrive className="size-4 text-slate-500" />;
      default: return <Database className="size-4 text-muted-foreground" />;
    }
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('risks')}</h1>
          <p className="text-muted-foreground">{t('riskInventoryDescription')}</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-card border border-border h-12 p-1 rounded-2xl shadow-sm">
          <TabsTrigger value="assets" className="gap-2 px-6 rounded-xl data-[state=active]:shadow-lg">
            <Database className="size-4" />
            {t('assetInventory')}
          </TabsTrigger>
          <TabsTrigger value="risks" className="gap-2 px-6 rounded-xl data-[state=active]:shadow-lg">
            <AlertTriangle className="size-4" />
            {t('riskAssessment')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assets" className="mt-6 space-y-6">
          <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-3xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between bg-accent/5 border-b border-border/20">
              <div>
                <CardTitle className="text-lg font-bold">{t('businessAssets')}</CardTitle>
                <CardDescription>{t('assetDescription')}</CardDescription>
              </div>
              
              <Dialog open={isAssetDialogOpen} onOpenChange={setIsAssetDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                    <Plus className="size-4" />
                    {t('addAsset')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md rounded-3xl">
                  <form onSubmit={handleAddAsset}>
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold">{t('addAsset')}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-6 py-6">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-xs font-bold uppercase tracking-widest">{t('assetName')}</Label>
                        <Input id="name" name="name" required className="rounded-xl h-11" placeholder="ex: Serveur ERP" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="type" className="text-xs font-bold uppercase tracking-widest">{t('assetType')}</Label>
                          <Select name="type" defaultValue="Serveur">
                            <SelectTrigger className="rounded-xl h-11">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl">
                              <SelectItem value="Poste de travail">{t('pc')}</SelectItem>
                              <SelectItem value="Serveur">{t('server')}</SelectItem>
                              <SelectItem value="Données">Données</SelectItem>
                              <SelectItem value="Infrastructure">Infrastructure</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="location" className="text-xs font-bold uppercase tracking-widest">{t('location')}</Label>
                          <Select name="location" defaultValue="On-Premise">
                            <SelectTrigger className="rounded-xl h-11">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl">
                              <SelectItem value="On-Premise">{t('onPremise')}</SelectItem>
                              <SelectItem value="Cloud">{t('cloud')}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10 space-y-5">
                        <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                          <Shield className="size-4" />
                          Évaluation C-I-A (ISO 27005)
                        </h4>
                        <div className="grid grid-cols-3 gap-3">
                          <div className="space-y-1.5 text-center">
                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Confid.</Label>
                            <Input name="confidentiality" type="number" min="1" max="4" defaultValue="2" className="text-center h-10 rounded-lg font-bold" />
                          </div>
                          <div className="space-y-1.5 text-center">
                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Intégrité</Label>
                            <Input name="integrity" type="number" min="1" max="4" defaultValue="2" className="text-center h-10 rounded-lg font-bold" />
                          </div>
                          <div className="space-y-1.5 text-center">
                            <Label className="text-[10px] uppercase font-bold text-muted-foreground">Dispo.</Label>
                            <Input name="availability" type="number" min="1" max="4" defaultValue="2" className="text-center h-10 rounded-lg font-bold" />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="owner" className="text-xs font-bold uppercase tracking-widest">{t('owner')}</Label>
                        <Input id="owner" name="owner" required className="rounded-xl h-11" placeholder="DSI / Admin" />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="ghost" onClick={() => setIsAssetDialogOpen(false)} className="rounded-xl">{t('cancel')}</Button>
                      <Button type="submit" disabled={loading} className="rounded-xl px-8 h-11 shadow-lg shadow-primary/20">
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {t('save')}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="px-6 h-12">{t('assetName')}</TableHead>
                    <TableHead>{t('assetType')}</TableHead>
                    <TableHead>{t('healthStatus')}</TableHead>
                    <TableHead className="text-center">C-I-A</TableHead>
                    <TableHead>{t('criticality')}</TableHead>
                    <TableHead className="px-6">{t('owner')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assetsLoading ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-20"><Loader2 className="size-8 animate-spin mx-auto text-primary/40" /></TableCell></TableRow>
                  ) : assets?.map((asset: any) => (
                    <TableRow key={asset.id} className="hover:bg-accent/5 transition-colors">
                      <TableCell className="px-6 font-bold flex items-center gap-3">
                        <div className="size-8 rounded-lg bg-accent/40 flex items-center justify-center">
                          {getAssetIcon(asset.type)}
                        </div>
                        {asset.name}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-tighter">
                          {asset.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className={cn("size-2 rounded-full", asset.status === 'Active' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-orange-500')} />
                          <span className="text-[10px] font-bold uppercase tracking-widest">{asset.status === 'Active' ? t('active') : t('warning')}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center gap-1.5">
                          <span className="text-[10px] font-black w-6 h-6 rounded bg-red-50 text-red-700 flex items-center justify-center border border-red-100">{asset.confidentiality || 1}</span>
                          <span className="text-[10px] font-black w-6 h-6 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">{asset.integrity || 1}</span>
                          <span className="text-[10px] font-black w-6 h-6 rounded bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">{asset.availability || 1}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={asset.criticality === 'Critique' ? 'destructive' : 'secondary'} className="text-[10px] font-bold">
                          {asset.criticality}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 text-xs font-medium text-muted-foreground">{asset.owner}</TableCell>
                    </TableRow>
                  ))}
                  {!assetsLoading && assets?.length === 0 && (
                    <TableRow><TableCell colSpan={6} className="text-center py-20 italic text-muted-foreground">Aucun actif enregistré dans l'inventaire PC/Serveur.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risks" className="mt-6 space-y-6">
          <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-3xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between bg-accent/5 border-b border-border/20">
              <div>
                <CardTitle className="text-lg font-bold">{t('riskRegistry')}</CardTitle>
                <CardDescription>{t('riskMethodology')}</CardDescription>
                {searchParams.get('likelihood') && (
                  <Badge variant="secondary" className="mt-2 cursor-pointer hover:bg-destructive/10 hover:text-destructive" onClick={() => window.history.replaceState({}, '', '/risks')}>
                    Filtre actif • {t('likelihood')} {searchParams.get('likelihood')} & {t('impact')} {searchParams.get('impact')}
                  </Badge>
                )}
              </div>
              
              <Dialog open={isRiskDialogOpen} onOpenChange={setIsRiskDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
                    <Plus className="size-4" />
                    {t('assessRisk')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-3xl max-w-lg">
                  <form onSubmit={handleAddRisk}>
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold">{t('assessRisk')}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-6 py-6">
                      <div className="space-y-2">
                        <Label htmlFor="assetId" className="text-xs font-bold uppercase tracking-widest">{t('businessAssets')}</Label>
                        <Select name="assetId" required>
                          <SelectTrigger className="rounded-xl h-11">
                            <SelectValue placeholder="Choisir un PC ou Serveur..." />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                            {assets?.map(asset => (
                              <SelectItem key={asset.id} value={asset.id}>
                                <div className="flex items-center gap-2">
                                  {getAssetIcon(asset.type)}
                                  <span>{asset.name}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="scenario" className="text-xs font-bold uppercase tracking-widest">{t('scenario')}</Label>
                        <Input id="scenario" name="scenario" required className="rounded-xl h-11" placeholder="ex: Cryptage par ransomware" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="threat" className="text-xs font-bold uppercase tracking-widest">{t('threat')}</Label>
                        <Input id="threat" name="threat" required className="rounded-xl h-11" placeholder="ex: Groupe cyber-criminel" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2 text-center">
                          <Label htmlFor="likelihood" className="text-xs font-bold uppercase tracking-widest">{t('likelihood')} (1-5)</Label>
                          <Input id="likelihood" name="likelihood" type="number" min="1" max="5" defaultValue="3" required className="text-center h-11 rounded-xl font-bold" />
                        </div>
                        <div className="space-y-2 text-center">
                          <Label htmlFor="impact" className="text-xs font-bold uppercase tracking-widest">{t('impact')} (1-5)</Label>
                          <Input id="impact" name="impact" type="number" min="1" max="5" defaultValue="3" required className="text-center h-11 rounded-xl font-bold" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="treatment" className="text-xs font-bold uppercase tracking-widest">{t('treatment')}</Label>
                        <Select name="treatment" defaultValue="Atténuer">
                          <SelectTrigger className="rounded-xl h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="Atténuer">Atténuer</SelectItem>
                            <SelectItem value="Accepter">Accepter</SelectItem>
                            <SelectItem value="Transférer">Transférer</SelectItem>
                            <SelectItem value="Éviter">Éviter</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="ghost" onClick={() => setIsRiskDialogOpen(false)} className="rounded-xl">{t('cancel')}</Button>
                      <Button type="submit" disabled={loading} className="rounded-xl px-8 h-11 shadow-lg shadow-primary/20">
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {t('save')}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="px-6 h-12">{t('businessAssets')}</TableHead>
                    <TableHead>{t('scenario')}</TableHead>
                    <TableHead className="text-center">V x I</TableHead>
                    <TableHead className="text-center">{t('score')}</TableHead>
                    <TableHead className="px-6 text-right">{t('actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {risksLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="size-8 animate-spin mx-auto text-primary/40" /></TableCell></TableRow>
                  ) : filteredRisks?.map((risk: any) => (
                    <TableRow key={risk.id} className="hover:bg-accent/5 transition-colors group">
                      <TableCell className="px-6 font-black text-[10px] uppercase tracking-widest text-primary/70">
                        {risk.assetName}
                      </TableCell>
                      <TableCell className="font-semibold text-sm">
                        {risk.scenario}
                        <p className="text-[10px] font-normal text-muted-foreground mt-0.5">{risk.threat}</p>
                      </TableCell>
                      <TableCell className="text-center font-mono text-xs text-muted-foreground">
                        {risk.likelihood} x {risk.impact}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className={`mx-auto size-9 rounded-xl flex items-center justify-center font-black text-white shadow-lg ${risk.score >= 15 ? 'bg-red-500 shadow-red-500/20' : risk.score >= 8 ? 'bg-orange-500 shadow-orange-500/20' : 'bg-emerald-500 shadow-emerald-500/20'}`}>
                          {risk.score}
                        </div>
                      </TableCell>
                      <TableCell className="px-6 text-right">
                        <Button variant="ghost" size="sm" className="gap-2 rounded-xl text-primary hover:bg-primary/10" onClick={() => handleAiAssistance(risk)}>
                          <Sparkles className="size-3" />
                          <span className="font-bold uppercase text-[10px]">{t('aiAnalysis')}</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!risksLoading && filteredRisks?.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center py-20 italic text-muted-foreground">Aucun risque identifié pour ces critères.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
        <DialogContent className="max-w-2xl rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3 text-2xl font-bold">
              <div className="size-10 bg-primary/10 rounded-2xl flex items-center justify-center">
                <BrainCircuit className="size-6 text-primary" />
              </div>
              {t('aiMitigationHelper')}
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-6 space-y-8">
            {aiLoading ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-6">
                <Loader2 className="size-12 animate-spin text-primary" />
                <p className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground animate-pulse">{t('thinking')}</p>
              </div>
            ) : aiResult ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary/60 mb-2">{t('strategyRecommended')}</h4>
                  <Badge className="text-xl font-black px-5 py-1.5 bg-primary text-primary-foreground shadow-xl shadow-primary/20 rounded-xl">
                    {aiResult.suggestedStrategy}
                  </Badge>
                </div>

                <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('suggestedMeasures')}</h4>
                  <div className="grid gap-4">
                    {aiResult.detailedMeasures.map((measure, idx) => (
                      <div key={idx} className="p-5 rounded-2xl border border-border/40 bg-white/50 hover:border-primary/30 transition-all flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <span className="font-black text-sm text-foreground">{measure.measure}</span>
                          <div className="flex gap-2">
                            <Badge variant="outline" className="text-[10px] font-bold border-primary/30 text-primary uppercase">{measure.type}</Badge>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="h-6 px-2 text-[8px] font-black uppercase tracking-widest gap-1 border-primary/20 text-primary hover:bg-primary hover:text-white"
                              disabled={creatingTask === idx}
                              onClick={() => createActionFromAi(measure, idx)}
                            >
                              {creatingTask === idx ? <Loader2 className="size-2 animate-spin" /> : <Play className="size-2" />}
                              {t('implementMeasure')}
                            </Button>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-muted-foreground italic uppercase tracking-wider">Difficulté : {measure.difficulty}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-5 bg-slate-900 text-slate-100 rounded-2xl">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Raisonnement (ISO 27005)</h4>
                  <p className="text-xs leading-relaxed font-mono opacity-80">{aiResult.reasoning}</p>
                </div>
              </div>
            ) : null}
          </div>
          
          <DialogFooter className="border-t border-border/20 pt-6">
            <Button onClick={() => setIsAiDialogOpen(false)} className="rounded-xl px-10 font-bold">{t('cancel')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}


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
import { Plus, Database, AlertTriangle, Loader2, Sparkles, BrainCircuit, Shield } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { suggestRiskMitigation, RiskMitigationOutput } from '@/ai/flows/ai-risk-mitigation';
import { useSearchParams } from 'next/navigation';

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

  const handleAddAsset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firestore) return;
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const assetData = {
      name: formData.get('name') as string,
      type: formData.get('type') as string,
      criticality: formData.get('criticality') as string,
      owner: formData.get('owner') as string,
      confidentiality: parseInt(formData.get('confidentiality') as string || '1'),
      integrity: parseInt(formData.get('integrity') as string || '1'),
      availability: parseInt(formData.get('availability') as string || '1'),
      createdAt: serverTimestamp(),
    };

    addDoc(collection(firestore, 'assets'), assetData)
      .then(() => {
        toast({ title: "Actif ajouté", description: `${assetData.name} est maintenant suivi.` });
        logActivity('Ajout Actif', `Nouvel actif critique (C-I-A évalué) : ${assetData.name}`);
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

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('risks')}</h1>
          <p className="text-muted-foreground">{t('riskInventoryDescription')}</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="assets" className="gap-2">
            <Database className="size-4" />
            {t('assetInventory')}
          </TabsTrigger>
          <TabsTrigger value="risks" className="gap-2">
            <AlertTriangle className="size-4" />
            {t('riskAssessment')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assets" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('businessAssets')}</CardTitle>
                <CardDescription>{t('assetDescription')}</CardDescription>
              </div>
              
              <Dialog open={isAssetDialogOpen} onOpenChange={setIsAssetDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2">
                    <Plus className="size-4" />
                    {t('addAsset')}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <form onSubmit={handleAddAsset}>
                    <DialogHeader>
                      <DialogTitle>{t('addAsset')}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">{t('assetName')}</Label>
                        <Input id="name" name="name" required />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="type">{t('assetType')}</Label>
                          <Select name="type" defaultValue="Données">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Données">Données</SelectItem>
                              <SelectItem value="Infrastructure">Infrastructure</SelectItem>
                              <SelectItem value="Logiciel">Logiciel</SelectItem>
                              <SelectItem value="Humain">Humain</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="criticality">{t('criticality')}</Label>
                          <Select name="criticality" defaultValue="Moyenne">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Critique">Critique</SelectItem>
                              <SelectItem value="Élevée">Élevée</SelectItem>
                              <SelectItem value="Moyenne">Moyenne</SelectItem>
                              <SelectItem value="Faible">Faible</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-primary/5 rounded-xl border border-primary/10 space-y-4">
                        <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                          <Shield className="size-3" />
                          Évaluation C-I-A (ISO 27005)
                        </h4>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="space-y-1">
                            <Label className="text-[10px]">Confid. (1-4)</Label>
                            <Input name="confidentiality" type="number" min="1" max="4" defaultValue="1" size={1} />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px]">Intégrité (1-4)</Label>
                            <Input name="integrity" type="number" min="1" max="4" defaultValue="1" size={1} />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-[10px]">Dispo. (1-4)</Label>
                            <Input name="availability" type="number" min="1" max="4" defaultValue="1" size={1} />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="owner">{t('owner')}</Label>
                        <Input id="owner" name="owner" required />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="ghost" onClick={() => setIsAssetDialogOpen(false)}>{t('cancel')}</Button>
                      <Button type="submit" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {t('save')}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('assetName')}</TableHead>
                    <TableHead>{t('assetType')}</TableHead>
                    <TableHead>C-I-A</TableHead>
                    <TableHead>{t('criticality')}</TableHead>
                    <TableHead>{t('owner')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {assetsLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-10"><Loader2 className="size-6 animate-spin mx-auto text-muted-foreground" /></TableCell></TableRow>
                  ) : assets?.map((asset: any) => (
                    <TableRow key={asset.id}>
                      <TableCell className="font-medium">{asset.name}</TableCell>
                      <TableCell>{asset.type}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Badge variant="outline" className="text-[9px] px-1.5 h-4 font-mono">C:{asset.confidentiality || 1}</Badge>
                          <Badge variant="outline" className="text-[9px] px-1.5 h-4 font-mono">I:{asset.integrity || 1}</Badge>
                          <Badge variant="outline" className="text-[9px] px-1.5 h-4 font-mono">A:{asset.availability || 1}</Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={asset.criticality === 'Critique' ? 'destructive' : asset.criticality === 'Élevée' ? 'default' : 'secondary'}>
                          {asset.criticality}
                        </Badge>
                      </TableCell>
                      <TableCell>{asset.owner}</TableCell>
                    </TableRow>
                  ))}
                  {!assetsLoading && assets?.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center py-10 italic text-muted-foreground">Aucun actif enregistré.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risks" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{t('riskRegistry')}</CardTitle>
                <CardDescription>{t('riskMethodology')}</CardDescription>
                {searchParams.get('likelihood') && (
                  <Badge variant="secondary" className="mt-2" onClick={() => window.history.replaceState({}, '', '/risks')}>
                    Filtre: Likelihood {searchParams.get('likelihood')} & Impact {searchParams.get('impact')} (Cliquer pour effacer)
                  </Badge>
                )}
              </div>
              
              <div className="flex gap-2">
                <Dialog open={isRiskDialogOpen} onOpenChange={setIsRiskDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="gap-2">
                      <Plus className="size-4" />
                      {t('assessRisk')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <form onSubmit={handleAddRisk}>
                      <DialogHeader>
                        <DialogTitle>{t('assessRisk')}</DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="assetId">{t('businessAssets')}</Label>
                          <Select name="assetId" required>
                            <SelectTrigger>
                              <SelectValue placeholder="Choisir un actif..." />
                            </SelectTrigger>
                            <SelectContent>
                              {assets?.map(asset => (
                                <SelectItem key={asset.id} value={asset.id}>{asset.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="scenario">{t('scenario')}</Label>
                          <Input id="scenario" name="scenario" required />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="threat">{t('threat')}</Label>
                          <Input id="threat" name="threat" required />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="likelihood">{t('likelihood')} (1-5)</Label>
                            <Input id="likelihood" name="likelihood" type="number" min="1" max="5" defaultValue="3" required />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="impact">{t('impact')} (1-5)</Label>
                            <Input id="impact" name="impact" type="number" min="1" max="5" defaultValue="3" required />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="treatment">{t('treatment')}</Label>
                          <Select name="treatment" defaultValue="Atténuer">
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Atténuer">Atténuer</SelectItem>
                              <SelectItem value="Accepter">Accepter</SelectItem>
                              <SelectItem value="Transférer">Transférer</SelectItem>
                              <SelectItem value="Éviter">Éviter</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => setIsRiskDialogOpen(false)}>{t('cancel')}</Button>
                        <Button type="submit" disabled={loading}>
                          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          {t('save')}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('businessAssets')}</TableHead>
                    <TableHead>{t('scenario')}</TableHead>
                    <TableHead>V x I</TableHead>
                    <TableHead>{t('score')}</TableHead>
                    <TableHead className="text-right">{t('actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {risksLoading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-10"><Loader2 className="size-6 animate-spin mx-auto text-muted-foreground" /></TableCell></TableRow>
                  ) : filteredRisks?.map((risk: any) => (
                    <TableRow key={risk.id}>
                      <TableCell className="font-bold text-xs">{risk.assetName}</TableCell>
                      <TableCell className="font-medium">{risk.scenario}</TableCell>
                      <TableCell className="text-sm font-mono">{risk.likelihood} x {risk.impact}</TableCell>
                      <TableCell>
                        <div className={`size-8 rounded-full flex items-center justify-center font-bold text-white ${risk.score >= 15 ? 'bg-destructive' : risk.score >= 8 ? 'bg-orange-400' : 'bg-emerald-500'}`}>
                          {risk.score}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="gap-2 text-accent hover:text-accent hover:bg-accent/10" onClick={() => handleAiAssistance(risk)}>
                          <Sparkles className="size-3" />
                          {t('aiAnalysis')}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {!risksLoading && filteredRisks?.length === 0 && (
                    <TableRow><TableCell colSpan={5} className="text-center py-10 italic text-muted-foreground">Aucun risque identifié.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BrainCircuit className="size-5 text-accent" />
              {t('aiMitigationHelper')}
            </DialogTitle>
          </DialogHeader>
          
          <div className="py-4">
            {aiLoading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <Loader2 className="size-10 animate-spin text-accent" />
                <p className="text-sm text-muted-foreground">{t('thinking')}</p>
              </div>
            ) : aiResult ? (
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-2">{t('strategyRecommended')}</h4>
                  <Badge className="text-lg px-4 py-1 bg-accent/20 text-accent border-accent/20">
                    {aiResult.suggestedStrategy}
                  </Badge>
                </div>

                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">{t('suggestedMeasures')}</h4>
                  <div className="grid gap-3">
                    {aiResult.detailedMeasures.map((measure, idx) => (
                      <div key={idx} className="p-4 rounded-xl border border-border/50 bg-accent/5 flex flex-col gap-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-sm text-foreground">{measure.measure}</span>
                          <Badge variant="outline" className="text-[10px]">{measure.type}</Badge>
                        </div>
                        <span className="text-[10px] text-muted-foreground italic">Difficulté : {measure.difficulty}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-muted rounded-xl">
                  <h4 className="text-xs font-bold uppercase text-muted-foreground mb-1">Raisonnement (ISO 27005)</h4>
                  <p className="text-xs leading-relaxed text-foreground/80">{aiResult.reasoning}</p>
                </div>
              </div>
            ) : null}
          </div>
          
          <DialogFooter>
            <Button onClick={() => setIsAiDialogOpen(false)}>{t('cancel')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

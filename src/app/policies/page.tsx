"use client";

import React, { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase, useAuth } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FileText, Download, Edit2, UploadCloud, Search, Sparkles, Loader2, Calendar, ShieldCheck, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { generatePolicyDraft, PolicyGeneratorOutput } from '@/ai/flows/ai-policy-generator';
import { format, addYears, isPast, parseISO } from 'date-fns';

export default function PoliciesPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  const { auth } = useAuth();
  const { toast } = useToast();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<PolicyGeneratorOutput | null>(null);

  const policiesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'policies') : null, [firestore]);
  const { data: policies, loading: policiesLoading } = useCollection(policiesQuery);

  const handleAddPolicy = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firestore || !auth?.currentUser) return;
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const lastReview = formData.get('lastReview') as string || format(new Date(), 'yyyy-MM-dd');
    
    const policyData = {
      title: formData.get('title') as string,
      version: formData.get('version') as string,
      status: formData.get('status') as string,
      lastReview,
      nextReview: format(addYears(parseISO(lastReview), 1), 'yyyy-MM-dd'),
      owner: auth.currentUser.email,
      createdAt: serverTimestamp(),
    };

    addDoc(collection(firestore, 'policies'), policyData)
      .then(() => {
        toast({ title: "Document ajouté", description: "La politique a été enregistrée dans le référentiel." });
        setIsDialogOpen(false);
      })
      .finally(() => setLoading(false));
  };

  const handleAiGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAiLoading(true);
    setAiResult(null);

    const formData = new FormData(e.currentTarget);
    const input = {
      title: formData.get('policyTitle') as string,
      organizationContext: formData.get('context') as string,
      targetAudience: formData.get('audience') as string,
    };

    try {
      const result = await generatePolicyDraft(input);
      setAiResult(result);
      toast({ title: "Brouillon généré", description: "L'IA a rédigé une proposition de politique." });
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur IA", description: "Échec de la génération du document." });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('policies')}</h1>
          <p className="text-muted-foreground">{t('policyRepositoryDescription')}</p>
        </div>
        
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2 border-accent/20 text-accent hover:bg-accent/5" onClick={() => setIsAiDialogOpen(true)}>
            <Sparkles className="size-4" />
            {t('generateDraftAi')}
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <UploadCloud className="size-4" />
                {t('uploadNewVersion')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleAddPolicy}>
                <DialogHeader>
                  <DialogTitle>{t('addPolicy')}</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">{t('documentTitle')}</Label>
                    <Input id="title" name="title" required placeholder="ex: Politique de Mots de Passe" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="version">{t('version')}</Label>
                      <Input id="version" name="version" placeholder="v1.0" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastReview">{t('lastReview')}</Label>
                      <Input id="lastReview" name="lastReview" type="date" defaultValue={format(new Date(), 'yyyy-MM-dd')} required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">{t('status')}</Label>
                    <Select name="status" defaultValue="Approuvé">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Approuvé">Approuvé</SelectItem>
                        <SelectItem value="En révision">En révision</SelectItem>
                        <SelectItem value="Brouillon">Brouillon</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)}>{t('cancel')}</Button>
                  <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {t('save')}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-emerald-50 border-emerald-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-emerald-700">Documents Approuvés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{policies?.filter(p => p.status === 'Approuvé').length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-orange-50 border-orange-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-orange-700">En cours de révision</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{policies?.filter(p => p.status === 'En révision' || p.status === 'Brouillon').length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-destructive/5 border-destructive/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-widest text-destructive">Revues Obsolètes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">
              {policies?.filter(p => p.nextReview && isPast(parseISO(p.nextReview))).length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder={t('searchPolicies')} className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="px-6">{t('documentTitle')}</TableHead>
                <TableHead>{t('version')}</TableHead>
                <TableHead>{t('status')}</TableHead>
                <TableHead>{t('lastReview')}</TableHead>
                <TableHead>{t('nextReview')}</TableHead>
                <TableHead className="text-right px-6">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {policiesLoading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-10 italic">Chargement...</TableCell></TableRow>
              ) : policies?.map((policy: any) => {
                const isOverdue = policy.nextReview && isPast(parseISO(policy.nextReview));
                return (
                  <TableRow key={policy.id} className="hover:bg-accent/5">
                    <TableCell className="px-6 font-medium flex items-center gap-3">
                      <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center">
                        <FileText className="size-4 text-primary" />
                      </div>
                      {policy.title}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{policy.version}</TableCell>
                    <TableCell>
                      <Badge variant={
                        policy.status === 'Approuvé' ? 'default' : 
                        policy.status === 'En révision' ? 'secondary' : 'outline'
                      } className="text-[10px] font-bold">
                        {policy.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{policy.lastReview}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {isOverdue ? <AlertCircle className="size-3 text-destructive" /> : <ShieldCheck className="size-3 text-emerald-500" />}
                        <span className={cn("text-xs font-bold", isOverdue ? "text-destructive" : "text-emerald-600")}>
                          {policy.nextReview || 'N/A'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right px-6 space-x-2">
                      <Button variant="ghost" size="icon" className="size-8">
                        <Download className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="size-8">
                        <Edit2 className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {!policiesLoading && policies?.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center py-20 italic text-muted-foreground">Aucun document dans le référentiel.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
              <Sparkles className="size-6 text-accent" />
              Générateur de Politique (IA)
            </DialogTitle>
            <DialogDescription>
              L'IA va rédiger un brouillon de politique de sécurité structuré et conforme aux normes.
            </DialogDescription>
          </DialogHeader>

          {!aiResult ? (
            <form onSubmit={handleAiGenerate} className="space-y-6 py-4">
              <div className="space-y-2">
                <Label>{t('documentTitle')}</Label>
                <Input name="policyTitle" required placeholder="ex: Politique de contrôle d'accès" />
              </div>
              <div className="space-y-2">
                <Label>{t('orgDescription')}</Label>
                <Textarea 
                  name="context" 
                  required 
                  placeholder="ex: Entreprise de fintech basée au Sénégal, 50 employés, infrastructure cloud." 
                />
              </div>
              <div className="space-y-2">
                <Label>Public cible</Label>
                <Input name="audience" required placeholder="ex: Tous les employés, Équipe IT" />
              </div>
              <Button type="submit" className="w-full h-12 gap-2 bg-accent hover:bg-accent/90" disabled={aiLoading}>
                {aiLoading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                {aiLoading ? t('thinking') : "Générer le brouillon"}
              </Button>
            </form>
          ) : (
            <div className="space-y-6 py-4">
              <div className="p-6 bg-slate-50 border rounded-2xl">
                <h4 className="text-sm font-bold text-primary mb-4 flex items-center gap-2">
                  <FileText className="size-4" />
                  Brouillon généré
                </h4>
                <div className="prose prose-sm max-w-none whitespace-pre-wrap font-serif text-slate-800">
                  {aiResult.content}
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="py-3">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest">Contrôles ISO liés</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1">
                    {aiResult.keyControls.map((c, i) => (
                      <Badge key={i} variant="outline" className="mr-2 mb-2">{c}</Badge>
                    ))}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="py-3">
                    <CardTitle className="text-xs font-bold uppercase tracking-widest">Conseils Expert</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">{aiResult.nextSteps}</p>
                  </CardContent>
                </Card>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => setAiResult(null)}>Réessayer</Button>
                <Button className="flex-1 gap-2" onClick={() => {
                  toast({ title: "Exporté", description: "Le document a été envoyé dans votre éditeur." });
                  setIsAiDialogOpen(false);
                }}>
                  <Download className="size-4" />
                  Exporter (.docx)
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}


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
import { Users, Plus, ShieldCheck, AlertCircle, Sparkles, Loader2, Mail, ExternalLink, BrainCircuit } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { assessVendorSecurity, VendorAssessmentOutput } from '@/ai/flows/ai-vendor-assessment';
import { cn } from '@/lib/utils';

export default function VendorsPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { auth } = useAuth();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<VendorAssessmentOutput | null>(null);

  const vendorsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'vendors') : null, [firestore]);
  const { data: vendors, loading: vendorsLoading } = useCollection(vendorsQuery);

  const handleAddVendor = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firestore) return;
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const vendorData = {
      name: formData.get('name') as string,
      service: formData.get('service') as string,
      status: 'En évaluation',
      contactEmail: formData.get('email') as string,
      riskLevel: 'Moyen',
      lastAudit: new Date().toISOString().split('T')[0],
      createdAt: serverTimestamp(),
    };

    addDoc(collection(firestore, 'vendors'), vendorData)
      .then(() => {
        toast({ title: "Tiers ajouté", description: "Le fournisseur a été enregistré pour évaluation." });
        setIsDialogOpen(false);
      })
      .finally(() => setLoading(false));
  };

  const handleAiAssess = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAiLoading(true);
    setAiResult(null);

    const formData = new FormData(e.currentTarget);
    const input = {
      vendorName: formData.get('aiName') as string,
      serviceProvided: formData.get('aiService') as string,
      securityDetails: formData.get('aiDetails') as string,
    };

    try {
      const result = await assessVendorSecurity(input);
      setAiResult(result);
      toast({ title: "Analyse terminée", description: "L'expert IA a rendu son verdict." });
    } catch (e) {
      toast({ variant: "destructive", title: "Erreur IA", description: "Échec de l'évaluation." });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">Gestion des Tiers (TPRM)</h1>
          <p className="text-muted-foreground">Maîtrise de la sécurité dans les relations fournisseurs (ISO 27001 A.15).</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2 border-accent/20 text-accent" onClick={() => setIsAiOpen(true)}>
            <Sparkles className="size-4" />
            Évaluer un Tiers (IA)
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 rounded-xl">
                <Plus className="size-4" />
                Nouveau Fournisseur
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-3xl">
              <form onSubmit={handleAddVendor}>
                <DialogHeader>
                  <DialogTitle>Référencer un fournisseur</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nom de l'entreprise</Label>
                    <Input id="name" name="name" required placeholder="ex: Cloud Service SN" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="service">Service fourni</Label>
                    <Input id="service" name="service" required placeholder="ex: Hébergement Web" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Contact Sécurité (Email)</Label>
                    <Input id="email" name="email" type="email" placeholder="security@vendor.com" />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
                  <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Enregistrer
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-emerald-50 border-emerald-200 rounded-[2rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-emerald-700">Tiers Approuvés</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black">{vendors?.filter(v => v.status === 'Approuvé').length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-primary/5 border-primary/20 rounded-[2rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-primary">Niveau de Risque Moyen</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black">2.4 / 10</div>
          </CardContent>
        </Card>
        <Card className="bg-destructive/5 border-destructive/20 rounded-[2rem]">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-destructive">Tiers Risqués</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black">{vendors?.filter(v => v.status === 'Risqué' || v.status === 'Bloqué').length || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[2.5rem] shadow-xl border-border/40 overflow-hidden">
        <CardHeader className="bg-accent/5 border-b border-border/20">
          <CardTitle className="text-lg font-bold">Référentiel des Fournisseurs</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="px-6">Fournisseur</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Niveau de Risque</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="px-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vendorsLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="size-8 animate-spin mx-auto opacity-20" /></TableCell></TableRow>
              ) : vendors?.map((vendor: any) => (
                <TableRow key={vendor.id} className="hover:bg-accent/5 transition-colors">
                  <TableCell className="px-6 font-bold flex items-center gap-3">
                    <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <Users className="size-4" />
                    </div>
                    {vendor.name}
                  </TableCell>
                  <TableCell className="text-sm">{vendor.service}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn(
                      "text-[10px] font-bold uppercase",
                      vendor.riskLevel === 'Critique' ? "border-destructive text-destructive" :
                      vendor.riskLevel === 'Élevé' ? "border-orange-500 text-orange-600" :
                      "border-emerald-500 text-emerald-600"
                    )}>
                      {vendor.riskLevel}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn(
                      "text-[10px] font-bold uppercase",
                      vendor.status === 'Approuvé' ? "bg-emerald-500" :
                      vendor.status === 'Risqué' ? "bg-orange-500" :
                      "bg-blue-500"
                    )}>
                      {vendor.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 text-right space-x-2">
                    <Button variant="ghost" size="icon" className="size-8 rounded-lg"><Mail className="size-4" /></Button>
                    <Button variant="ghost" size="icon" className="size-8 rounded-lg"><ExternalLink className="size-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
              {!vendorsLoading && vendors?.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center py-20 italic text-muted-foreground">Aucun tiers référencé.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isAiOpen} onOpenChange={setIsAiOpen}>
        <DialogContent className="max-w-2xl rounded-3xl overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
              <BrainCircuit className="size-6 text-accent" />
              Expert TPRM IA
            </DialogTitle>
            <DialogDescription>Évaluation automatique des risques tiers selon l'ISO 27001.</DialogDescription>
          </DialogHeader>

          {!aiResult ? (
            <form onSubmit={handleAiAssess} className="space-y-6 py-4">
              <div className="space-y-2">
                <Label>Nom du Tiers</Label>
                <Input name="aiName" required placeholder="ex: Microsoft Azure" />
              </div>
              <div className="space-y-2">
                <Label>Service Fourni</Label>
                <Input name="aiService" required placeholder="ex: Infrastructure Cloud" />
              </div>
              <div className="space-y-2">
                <Label>Détails Sécurité (SOC2, ISO, accès...)</Label>
                <Textarea name="aiDetails" required placeholder="ex: Certifié ISO 27001, possède un rapport SOC2 Type II, accès direct à notre base de données..." />
              </div>
              <Button type="submit" className="w-full h-12 gap-2 bg-accent hover:bg-accent/90" disabled={aiLoading}>
                {aiLoading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                Lancer l'Audit IA
              </Button>
            </form>
          ) : (
            <div className="space-y-6 py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between p-6 bg-accent/5 rounded-2xl border border-accent/10">
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-accent mb-1">Score de Risque</h4>
                  <div className="text-4xl font-black text-accent">{aiResult.riskScore} / 10</div>
                </div>
                <Badge className="text-lg font-black px-6 py-2 rounded-xl">{aiResult.recommendedStatus}</Badge>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <AlertCircle className="size-4 text-orange-500" />
                  Points de Vigilance
                </h4>
                <div className="grid gap-2">
                  {aiResult.keyConcerns.map((c, i) => (
                    <div key={i} className="p-3 bg-red-50 text-red-800 text-xs font-medium rounded-xl border border-red-100">{c}</div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <ShieldCheck className="size-4 text-emerald-500" />
                  Contrôles Recommandés (ISO 27002)
                </h4>
                <div className="flex flex-wrap gap-2">
                  {aiResult.suggestedControls.map((c, i) => (
                    <Badge key={i} variant="outline" className="bg-emerald-50 border-emerald-200 text-emerald-700">{c}</Badge>
                  ))}
                </div>
              </div>

              <Button className="w-full h-12" onClick={() => setIsAiOpen(false)}>Fermer l'évaluation</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

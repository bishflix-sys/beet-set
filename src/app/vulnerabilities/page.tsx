
"use client";

import React, { useState, useMemo } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase, useAuth } from '@/firebase';
import { collection, addDoc, serverTimestamp, updateDoc, doc, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ShieldAlert, Search, Sparkles, Loader2, Play, CheckCircle2, AlertTriangle, Bug, ListTodo } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { scanVulnerabilities, VulnScannerOutput } from '@/ai/flows/ai-vulnerability-scanner';
import { cn } from '@/lib/utils';

export default function VulnerabilitiesPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { auth } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanResult, setScanResult] = useState<VulnScannerOutput | null>(null);
  const [selectedAssetId, setSelectedAssetId] = useState<string>('');

  const vulnsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'vulnerabilities'), orderBy('identifiedAt', 'desc'));
  }, [firestore]);

  const assetsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'assets') : null, [firestore]);

  const { data: vulns, loading: vulnsLoading } = useCollection(vulnsQuery);
  const { data: assets } = useCollection(assetsQuery);

  const filteredVulns = useMemo(() => {
    return vulns?.filter(v => 
      v.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.assetName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.cveId?.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];
  }, [vulns, searchTerm]);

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

  const handleRunScan = async () => {
    const asset = assets?.find(a => a.id === selectedAssetId);
    if (!asset) {
      toast({ variant: "destructive", title: "Erreur", description: "Sélectionnez un actif à scanner." });
      return;
    }

    setScanLoading(true);
    setScanResult(null);
    try {
      const result = await scanVulnerabilities({
        assetName: asset.name,
        assetType: asset.type,
        criticality: asset.criticality
      });
      setScanResult(result);
      toast({ title: "Scan terminé", description: `L'IA a identifié ${result.vulnerabilities.length} failles potentielles.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Erreur Scan IA", description: "Échec du moteur d'analyse." });
    } finally {
      setScanLoading(false);
    }
  };

  const importVuln = async (vuln: any) => {
    if (!firestore || !selectedAssetId) return;
    const asset = assets?.find(a => a.id === selectedAssetId);
    
    const vulnData = {
      ...vuln,
      assetId: selectedAssetId,
      assetName: asset?.name || 'N/A',
      status: 'Ouverte',
      identifiedAt: new Date().toISOString()
    };

    try {
      const vulnRef = await addDoc(collection(firestore, 'vulnerabilities'), vulnData);
      toast({ title: "Faille enregistrée", description: "La vulnérabilité a été ajoutée au registre." });
      logActivity('Faille Détectée', `Scan IA sur ${asset?.name} : ${vuln.title}`, 'warning');

      // Create automatic task for Critical/High
      if (vuln.severity === 'Critique' || vuln.severity === 'Haute') {
        await addDoc(collection(firestore, 'tasks'), {
          title: `[URGENT] Corriger ${vuln.title} sur ${asset?.name}`,
          assignedTo: 'Admin Réseau',
          deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          priority: 'Haute',
          source: 'Vulnérabilité',
          relatedEntityId: vulnRef.id,
          status: 'À faire',
          createdAt: serverTimestamp(),
          createdBy: auth?.currentUser?.email
        });
        
        // Add notification
        await addDoc(collection(firestore, 'notifications'), {
          title: 'Vulnérabilité Critique !',
          message: `Une faille ${vuln.severity} a été détectée sur ${asset?.name}. Une tâche de remédiation a été ouverte.`,
          type: 'incident',
          read: false,
          timestamp: serverTimestamp()
        });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible d'importer la faille." });
    }
  };

  const markResolved = async (id: string) => {
    if (!firestore) return;
    updateDoc(doc(firestore, 'vulnerabilities', id), { status: 'Corrigée' });
    toast({ title: "Statut mis à jour", description: "La vulnérabilité est marquée comme corrigée." });
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('vulnerabilities')}</h1>
          <p className="text-muted-foreground">Surveillance technique des failles et CVE (ISO 27002 8.8).</p>
        </div>
        <Dialog open={isAiOpen} onOpenChange={setIsAiOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 rounded-xl h-12 px-6 bg-accent hover:bg-accent/90 shadow-lg shadow-accent/20">
              <Sparkles className="size-4" />
              {t('vulnScanner')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3 text-2xl font-bold">
                <Bug className="size-6 text-accent" />
                Expert Scan Vulnérabilités IA
              </DialogTitle>
              <DialogDescription>Simulez un audit technique de vos actifs stratégiques.</DialogDescription>
            </DialogHeader>

            <div className="py-6 space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actif à scanner</Label>
                <Select value={selectedAssetId} onValueChange={setSelectedAssetId}>
                  <SelectTrigger className="rounded-xl h-12">
                    <SelectValue placeholder="Choisir un PC ou Serveur..." />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {assets?.map(a => <SelectItem key={a.id} value={a.id}>{a.name} ({a.type})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleRunScan} disabled={scanLoading || !selectedAssetId} className="w-full h-14 rounded-2xl gap-3 text-sm font-black uppercase tracking-widest shadow-xl shadow-primary/20">
                {scanLoading ? <Loader2 className="size-5 animate-spin" /> : <Play className="size-5" />}
                {scanLoading ? t('thinking') : t('scanNow')}
              </Button>

              {scanResult && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="p-6 bg-accent/5 border border-accent/10 rounded-2xl">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-[10px] font-black uppercase text-accent tracking-widest">Rapport de Scan</h4>
                      <Badge className="bg-accent text-accent-foreground font-black px-4 py-1 rounded-full">Score Exposition: {scanResult.riskExposureScore}/10</Badge>
                    </div>
                    <p className="text-xs italic text-muted-foreground leading-relaxed">{scanResult.summary}</p>
                  </div>

                  <div className="space-y-3">
                    {scanResult.vulnerabilities.map((v, i) => (
                      <div key={i} className="p-5 bg-white border border-border/40 rounded-2xl shadow-sm group hover:border-accent/30 transition-all">
                        <div className="flex justify-between items-start mb-2">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-foreground">{v.title}</span>
                              <Badge variant={v.severity === 'Critique' ? 'destructive' : 'outline'} className="text-[8px] h-4 font-black px-2">
                                {v.severity}
                              </Badge>
                            </div>
                            <span className="text-[10px] font-mono font-bold text-muted-foreground">{v.cveId || 'CVE-PENDING'}</span>
                          </div>
                          <Button size="sm" variant="outline" className="h-8 gap-2 rounded-lg border-accent text-accent hover:bg-accent hover:text-white font-black text-[10px] uppercase opacity-0 group-hover:opacity-100 transition-all" onClick={() => importVuln(v)}>
                            Importer & Planifier
                          </Button>
                        </div>
                        <p className="text-[11px] text-muted-foreground mb-3 leading-relaxed">{v.description}</p>
                        <div className="p-4 bg-muted/30 rounded-xl border border-dashed border-border">
                          <p className="text-[10px] font-black text-primary uppercase mb-1 flex items-center gap-1">
                            <CheckCircle2 className="size-3" /> Correction conseillée
                          </p>
                          <p className="text-[10px] italic leading-relaxed text-muted-foreground">{v.remediation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="bg-red-50 border-red-200 rounded-[2rem] shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-red-700">{t('openVulns')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-red-600">{vulns?.filter(v => v.status === 'Ouverte').length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-orange-50 border-orange-200 rounded-[2rem] shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-orange-700">Failles Critiques</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-orange-600">{vulns?.filter(v => v.severity === 'Critique' && v.status !== 'Corrigée').length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-200 rounded-[2rem] shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-emerald-700">Taux Correctif</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-emerald-600">
              {vulns && vulns.length > 0 ? Math.round((vulns.filter(v => v.status === 'Corrigée').length / vulns.length) * 100) : 0}%
            </div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-800 rounded-[2rem] text-white shadow-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-400">Scan Requis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black">2 Actifs</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[2.5rem] shadow-xl border-border/40 overflow-hidden bg-white/60 backdrop-blur">
        <CardHeader className="bg-accent/5 border-b border-border/20 p-8">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder="Filtrer les failles par CVE, Actif ou Titre..." 
                className="pl-9 bg-white/50 border-none rounded-xl h-11" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="px-8 h-14">Vulnérabilité</TableHead>
                <TableHead>Actif Impacté</TableHead>
                <TableHead>CVE ID</TableHead>
                <TableHead>Sévérité</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="px-8 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vulnsLoading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-20"><Loader2 className="size-10 animate-spin mx-auto text-primary opacity-20" /></TableCell></TableRow>
              ) : filteredVulns.map((v: any) => (
                <TableRow key={v.id} className="group hover:bg-accent/5 transition-colors border-b border-border/20">
                  <TableCell className="px-8 py-5">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-bold text-foreground">{v.title}</span>
                      <span className="text-[10px] text-muted-foreground line-clamp-1 italic">{v.remediation?.substring(0, 60)}...</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-[9px] font-black uppercase tracking-tighter bg-blue-50 text-blue-700 border-blue-100">
                      {v.assetName}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs font-black text-primary">{v.cveId || 'CVE-XXXX'}</TableCell>
                  <TableCell>
                    <Badge variant={v.severity === 'Critique' || v.severity === 'Haute' ? 'destructive' : 'outline'} className="text-[9px] font-black uppercase px-2">
                      {v.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={cn(
                      "text-[9px] font-black uppercase px-3",
                      v.status === 'Corrigée' ? "bg-emerald-500" : v.status === 'Ouverte' ? "bg-red-500" : "bg-orange-500"
                    )}>
                      {v.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-8 text-right">
                    {v.status !== 'Corrigée' && (
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => markResolved(v.id)} 
                          className="rounded-xl gap-2 hover:bg-emerald-50 hover:text-emerald-600 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <CheckCircle2 className="size-3" />
                          <span className="text-[10px] font-black uppercase">{t('remediationPlan')}</span>
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {!vulnsLoading && filteredVulns.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center py-32 italic text-muted-foreground">Aucune faille identifiée dans le registre.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

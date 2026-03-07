
"use client";

import React, { useState, useMemo } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, updateDoc, doc, serverTimestamp, addDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Plus, Search, Link as LinkIcon, ExternalLink, Loader2, GitCompare } from 'lucide-react';
import { suggestControlMappings, SuggestControlMappingsOutput } from '@/ai/flows/ai-control-mapping';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/firebase';

export default function ControlsPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { auth } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [loadingWrite, setLoadingWrite] = useState(false);
  const [mappings, setMappings] = useState<SuggestControlMappingsOutput | null>(null);
  const [isMappingDialogOpen, setIsMappingDialogOpen] = useState(false);
  const [selectedControl, setSelectedControl] = useState<any>(null);
  const [isEvidenceDialogOpen, setIsEvidenceDialogOpen] = useState(false);

  const controlsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'controls') : null, [firestore]);
  const { data: controls, loading } = useCollection(controlsQuery);

  const filteredControls = useMemo(() => {
    if (!controls) return [];
    return controls.filter((c: any) => 
      c.controlId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.framework?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [controls, searchTerm]);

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

  const handleSuggestMappings = async () => {
    if (!controls || controls.length === 0) {
      toast({ variant: "destructive", title: "Données insuffisantes", description: "Veuillez d'abord initialiser les contrôles via le terminal (/seed)." });
      return;
    }
    setLoadingAi(true);
    try {
      const input = {
        controls: controls.slice(0, 10).map((c: any) => ({
          framework: c.framework as any,
          controlId: c.controlId,
          description: c.description
        }))
      };
      const result = await suggestControlMappings(input);
      setMappings(result);
      setIsMappingDialogOpen(true);
      toast({ title: "Analyse terminée", description: `${result.mappings.length} correspondances identifiées.` });
      logActivity('Analyse IA', `Analyse sémantique effectuée sur ${controls.length} contrôles.`);
    } catch (error) {
      toast({ variant: "destructive", title: "Erreur IA", description: "Échec de l'analyse sémantique." });
    } finally {
      setLoadingAi(false);
    }
  };

  const handleUpdateEvidence = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firestore || !selectedControl) return;
    setLoadingWrite(true);

    const formData = new FormData(e.currentTarget);
    const updates = {
      evidenceUrl: formData.get('url') as string,
      evidenceNote: formData.get('note') as string,
      lastUpdated: new Date().toISOString()
    };

    updateDoc(doc(firestore, 'controls', selectedControl.id), updates)
      .then(() => {
        toast({ title: "Preuve enregistrée", description: "Le dossier de conformité a été mis à jour." });
        logActivity('Preuve liée', `Preuve ajoutée au contrôle ${selectedControl.controlId}`);
        setIsEvidenceDialogOpen(false);
      })
      .finally(() => setLoadingWrite(false));
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('controls')}</h1>
          <p className="text-muted-foreground">{t('manageControls')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSuggestMappings} disabled={loadingAi} className="gap-2">
            <Sparkles className="size-4" />
            {loadingAi ? t('thinking') : t('suggestMappings')}
          </Button>
          <Button className="gap-2">
            <Plus className="size-4" />
            {t('addControl')}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder={t('filterControls')} 
                className="pl-9" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('framework')}</TableHead>
                <TableHead>ID</TableHead>
                <TableHead>{t('description')}</TableHead>
                <TableHead>{t('status')}</TableHead>
                <TableHead>{t('evidence')}</TableHead>
                <TableHead className="text-right">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-10"><Loader2 className="size-6 animate-spin mx-auto" /></TableCell></TableRow>
              ) : filteredControls?.map((control: any) => (
                <TableRow key={control.id}>
                  <TableCell><Badge variant="outline">{control.framework}</Badge></TableCell>
                  <TableCell className="font-mono text-xs font-bold">{control.controlId}</TableCell>
                  <TableCell className="max-w-[300px] truncate">{control.description}</TableCell>
                  <TableCell>
                    <Badge className={control.status === 'Conforme' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}>
                      {control.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {control.evidenceUrl ? (
                      <a href={control.evidenceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary text-xs font-bold hover:underline">
                        <ExternalLink className="size-3" /> Firndé
                      </a>
                    ) : (
                      <span className="text-[10px] italic text-muted-foreground">Aucune preuve</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="gap-2" onClick={() => { setSelectedControl(control); setIsEvidenceDialogOpen(true); }}>
                      <LinkIcon className="size-3" />
                      {t('linkEvidence')}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && filteredControls.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 italic text-muted-foreground">
                    Aucun contrôle trouvé.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isEvidenceDialogOpen} onOpenChange={setIsEvidenceDialogOpen}>
        <DialogContent>
          <form onSubmit={handleUpdateEvidence}>
            <DialogHeader>
              <DialogTitle>{t('linkEvidence')} - {selectedControl?.controlId}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="url">{t('evidenceUrl')}</Label>
                <Input id="url" name="url" placeholder="https://..." defaultValue={selectedControl?.evidenceUrl} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="note">{t('evidenceNote')}</Label>
                <Textarea id="note" name="note" placeholder="Note ou référence documentaire..." defaultValue={selectedControl?.evidenceNote} />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsEvidenceDialogOpen(false)}>{t('cancel')}</Button>
              <Button type="submit" disabled={loadingWrite}>
                {loadingWrite && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('save')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isMappingDialogOpen} onOpenChange={setIsMappingDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GitCompare className="size-5 text-primary" />
              {t('aiSuggestedMappings')}
            </DialogTitle>
            <DialogDescription>{t('crossReferencesIdentified')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 mt-4">
            {mappings?.mappings.map((mapping, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-border/50 bg-accent/5 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{mapping.control1.framework}</span>
                    <Badge className="w-fit">{mapping.control1.controlId}</Badge>
                  </div>
                  <GitCompare className="size-4 text-primary shrink-0" />
                  <div className="flex flex-col gap-1 items-end">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{mapping.control2.framework}</span>
                    <Badge variant="outline" className="w-fit">{mapping.control2.controlId}</Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground italic bg-white/50 p-2 rounded">{mapping.reasoning}</p>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button onClick={() => setIsMappingDialogOpen(false)}>{t('cancel')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

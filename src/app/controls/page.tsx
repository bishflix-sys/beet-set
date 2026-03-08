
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
import { Sparkles, Plus, Search, Link as LinkIcon, ExternalLink, Loader2, GitCompare, ListTodo, AlertTriangle } from 'lucide-react';
import { suggestControlMappings, SuggestControlMappingsOutput } from '@/ai/flows/ai-control-mapping';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/firebase';
import { cn } from '@/lib/utils';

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

  const createRemediationTask = async (control: any) => {
    if (!firestore || !auth?.currentUser) return;
    
    const taskData = {
      title: `Remédiation : ${control.controlId} - ${control.description.substring(0, 50)}...`,
      assignedTo: 'Responsable Conformité',
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priority: 'Moyenne',
      source: 'Audit',
      status: 'À faire',
      relatedEntityId: control.id,
      createdAt: serverTimestamp(),
      createdBy: auth.currentUser.email
    };

    try {
      await addDoc(collection(firestore, 'tasks'), taskData);
      toast({ title: "Tâche créée", description: `Un plan de remédiation a été ouvert pour ${control.controlId}.` });
      logActivity('Tâche Audit', `Action corrective générée pour le contrôle ${control.controlId}`);
    } catch (e) {
      toast({ variant: "destructive", title: "Erreur", description: "Échec de la création de la tâche." });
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
      status: formData.get('status') as string,
      lastUpdated: new Date().toISOString()
    };

    updateDoc(doc(firestore, 'controls', selectedControl.id), updates)
      .then(() => {
        toast({ title: "Mise à jour", description: "Le dossier de conformité a été actualisé." });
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
          <Button variant="outline" onClick={handleSuggestMappings} disabled={loadingAi} className="gap-2 rounded-xl">
            <Sparkles className="size-4" />
            {loadingAi ? t('thinking') : t('suggestMappings')}
          </Button>
          <Button className="gap-2 rounded-xl">
            <Plus className="size-4" />
            {t('addControl')}
          </Button>
        </div>
      </div>

      <Card className="rounded-[2.5rem] shadow-xl border-border/40 overflow-hidden">
        <CardHeader className="bg-accent/5 border-b border-border/20 p-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder={t('filterControls')} 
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
                <TableHead className="px-6 h-12">{t('framework')}</TableHead>
                <TableHead>ID</TableHead>
                <TableHead>{t('description')}</TableHead>
                <TableHead>{t('status')}</TableHead>
                <TableHead>{t('evidence')}</TableHead>
                <TableHead className="text-right px-6">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6} className="text-center py-20"><Loader2 className="size-8 animate-spin mx-auto text-primary opacity-20" /></TableCell></TableRow>
              ) : filteredControls?.map((control: any) => (
                <TableRow key={control.id} className="hover:bg-accent/5 transition-colors group">
                  <TableCell className="px-6"><Badge variant="outline" className="text-[10px] font-bold uppercase">{control.framework}</Badge></TableCell>
                  <TableCell className="font-mono text-xs font-black text-primary">{control.controlId}</TableCell>
                  <TableCell className="max-w-[300px] truncate text-sm font-medium">{control.description}</TableCell>
                  <TableCell>
                    <Badge className={cn(
                      "text-[9px] font-black uppercase px-2",
                      control.status === 'Conforme' ? 'bg-emerald-500' : 
                      control.status === 'Non conforme' ? 'bg-red-500' : 'bg-orange-500'
                    )}>
                      {control.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {control.evidenceUrl ? (
                      <a href={control.evidenceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary text-[10px] font-black hover:underline uppercase">
                        <ExternalLink className="size-2.5" /> Firndé
                      </a>
                    ) : (
                      <span className="text-[10px] italic text-muted-foreground">Aucune preuve</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right px-6">
                    <div className="flex justify-end gap-1">
                      {control.status === 'Non conforme' && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg"
                          onClick={() => createRemediationTask(control)}
                        >
                          <ListTodo className="size-3" />
                          {t('createTask')}
                        </Button>
                      )}
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-8 gap-2 rounded-lg" 
                        onClick={() => { setSelectedControl(control); setIsEvidenceDialogOpen(true); }}
                      >
                        <LinkIcon className="size-3" />
                        {t('linkEvidence')}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && filteredControls.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-20 italic text-muted-foreground">
                    Aucun contrôle trouvé.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isEvidenceDialogOpen} onOpenChange={setIsEvidenceDialogOpen}>
        <DialogContent className="rounded-3xl">
          <form onSubmit={handleUpdateEvidence}>
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <LinkIcon className="size-5 text-primary" />
                {t('linkEvidence')} - {selectedControl?.controlId}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-6 py-6">
              <div className="space-y-2">
                <Label htmlFor="status">{t('status')}</Label>
                <Select name="status" defaultValue={selectedControl?.status}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Conforme">Conforme</SelectItem>
                    <SelectItem value="Non conforme">Non conforme</SelectItem>
                    <SelectItem value="En cours">En cours</SelectItem>
                    <SelectItem value="N/A">N/A</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="url">{t('evidenceUrl')}</Label>
                <Input id="url" name="url" placeholder="https://..." defaultValue={selectedControl?.evidenceUrl} className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="note">{t('evidenceNote')}</Label>
                <Textarea id="note" name="note" placeholder="Note ou référence documentaire..." defaultValue={selectedControl?.evidenceNote} className="rounded-xl min-h-[100px]" />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setIsEvidenceDialogOpen(false)}>{t('cancel')}</Button>
              <Button type="submit" disabled={loadingWrite} className="rounded-xl px-8 h-11 shadow-lg shadow-primary/20">
                {loadingWrite && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('save')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isMappingDialogOpen} onOpenChange={setIsMappingDialogOpen}>
        <DialogContent className="max-w-2xl rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
              <GitCompare className="size-6 text-primary" />
              {t('aiSuggestedMappings')}
            </DialogTitle>
            <DialogDescription>{t('crossReferencesIdentified')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 mt-4">
            {mappings?.mappings.map((mapping, idx) => (
              <div key={idx} className="p-5 rounded-2xl border border-border/50 bg-accent/5 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{mapping.control1.framework}</span>
                    <Badge className="w-fit bg-primary">{mapping.control1.controlId}</Badge>
                  </div>
                  <GitCompare className="size-5 text-primary shrink-0 opacity-40" />
                  <div className="flex flex-col gap-1 items-end">
                    <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{mapping.control2.framework}</span>
                    <Badge variant="outline" className="w-fit border-primary text-primary">{mapping.control2.controlId}</Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground italic leading-relaxed bg-white/80 p-3 rounded-xl border border-primary/10">{mapping.reasoning}</p>
              </div>
            ))}
          </div>
          <DialogFooter className="mt-6">
            <Button onClick={() => setIsMappingDialogOpen(false)} className="rounded-xl w-full h-12">Fermer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

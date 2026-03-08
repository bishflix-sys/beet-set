
"use client";

import React, { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase, useAuth } from '@/firebase';
import { collection, addDoc, serverTimestamp, updateDoc, doc, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Clock, Plus, Loader2, User, Calendar, AlertCircle, Tag } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function TasksPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const firestore = useFirestore();
  const { auth } = useAuth();
  const [loadingWrite, setLoadingWrite] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'tasks'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: tasks, loading } = useCollection(tasksQuery);

  const handleAddTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firestore || !auth?.currentUser) return;
    setLoadingWrite(true);

    const formData = new FormData(e.currentTarget);
    const taskData = {
      title: formData.get('title') as string,
      assignedTo: formData.get('assignedTo') as string,
      deadline: formData.get('deadline') as string,
      priority: formData.get('priority') as string,
      source: formData.get('source') as string || 'Manuel',
      status: 'À faire',
      createdAt: serverTimestamp(),
      createdBy: auth.currentUser.email
    };

    addDoc(collection(firestore, 'tasks'), taskData)
      .then(() => {
        toast({ title: "Tâche créée", description: "L'action a été ajoutée au plan d'amélioration." });
        setIsDialogOpen(false);
      })
      .finally(() => setLoadingWrite(false));
  };

  const toggleStatus = async (task: any) => {
    if (!firestore) return;
    const newStatus = task.status === 'À faire' ? 'En cours' : task.status === 'En cours' ? 'Terminé' : 'À faire';
    updateDoc(doc(firestore, 'tasks', task.id), { status: newStatus });
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('actionPlan')}</h1>
          <p className="text-muted-foreground">Suivi des mesures d'amélioration continue (ISO 27001).</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 rounded-xl h-12 px-6">
              <Plus className="size-4" />
              {t('addTask')}
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-3xl">
            <form onSubmit={handleAddTask}>
              <DialogHeader>
                <DialogTitle>{t('addTask')}</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Titre de l'action</Label>
                  <Input id="title" name="title" required placeholder="ex: Revue des accès semestrielle" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="assignedTo">{t('assignedTo')}</Label>
                    <Input id="assignedTo" name="assignedTo" required placeholder="Email ou Nom" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deadline">{t('deadline')}</Label>
                    <Input id="deadline" name="deadline" type="date" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="priority">{t('priority')}</Label>
                    <Select name="priority" defaultValue="Moyenne">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Haute">Haute</SelectItem>
                        <SelectItem value="Moyenne">Moyenne</SelectItem>
                        <SelectItem value="Faible">Faible</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="source">{t('source')}</Label>
                    <Select name="source" defaultValue="Manuel">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Manuel">Manuel</SelectItem>
                        <SelectItem value="Audit">Audit</SelectItem>
                        <SelectItem value="Risque">Risque</SelectItem>
                        <SelectItem value="Vulnérabilité">Vulnérabilité</SelectItem>
                        <SelectItem value="IA">IA Recommendation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)}>{t('cancel')}</Button>
                <Button type="submit" disabled={loadingWrite}>
                  {loadingWrite && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {t('save')}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-white/60 backdrop-blur rounded-[2rem] border-border/40 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Taux de réalisation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black">
              {tasks && tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'Terminé').length / tasks.length) * 100) : 0}%
            </div>
            <div className="flex items-center gap-2 mt-2">
              <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-1000" 
                  style={{ width: `${tasks && tasks.length > 0 ? (tasks.filter(t => t.status === 'Terminé').length / tasks.length) * 100 : 0}%` }} 
                />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/60 backdrop-blur rounded-[2rem] border-border/40 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Actions en attente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-orange-600">{tasks?.filter(t => t.status !== 'Terminé').length || 0}</div>
            <p className="text-[10px] font-bold text-orange-600/60 mt-1 uppercase">Mesures à implémenter</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-800 rounded-[2rem] text-white shadow-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-500">Actions critiques</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-black text-red-500">{tasks?.filter(t => t.priority === 'Haute' && t.status !== 'Terminé').length || 0}</div>
            <p className="text-[10px] font-bold text-red-500/60 mt-1 uppercase">Priorité maximale</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white/60 backdrop-blur rounded-[2.5rem] overflow-hidden border-border/40 shadow-xl">
        <CardHeader className="bg-accent/5 border-b border-border/20 p-8">
          <CardTitle className="text-xl font-bold flex items-center gap-3">
            <CheckCircle2 className="size-6 text-primary" />
            Registre des Actions Correctives
          </CardTitle>
          <CardDescription>Actions issues des audits, analyses de risques et scans techniques.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="px-8 h-14">Tâche</TableHead>
                <TableHead>{t('source')}</TableHead>
                <TableHead>{t('assignedTo')}</TableHead>
                <TableHead>{t('deadline')}</TableHead>
                <TableHead>{t('priority')}</TableHead>
                <TableHead>{t('status')}</TableHead>
                <TableHead className="text-right px-8">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={7} className="text-center py-20"><Loader2 className="size-10 animate-spin mx-auto opacity-20 text-primary" /></TableCell></TableRow>
              ) : tasks?.map((task) => (
                <TableRow key={task.id} className="group hover:bg-accent/5 transition-colors border-b border-border/20">
                  <TableCell className="px-8 py-5">
                    <div className="font-bold text-sm text-foreground">{task.title}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[9px] uppercase font-black px-2 py-0.5 border-primary/20 bg-primary/5 text-primary">
                      <Tag className="size-2 mr-1" />
                      {task.source || 'Manuel'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-xs font-medium">
                      <div className="size-6 rounded-full bg-accent flex items-center justify-center text-[10px] font-bold">
                        {task.assignedTo?.substring(0, 1).toUpperCase()}
                      </div>
                      {task.assignedTo}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                      <Calendar className="size-3" />
                      {task.deadline}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={task.priority === 'Haute' ? 'destructive' : 'secondary'} className="text-[9px] font-black uppercase">
                      {task.priority}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge 
                      className={cn(
                        "text-[9px] font-black uppercase tracking-widest px-3",
                        task.status === 'Terminé' ? "bg-emerald-500 hover:bg-emerald-600" : task.status === 'En cours' ? "bg-blue-500 hover:bg-blue-600" : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                      )}
                    >
                      {task.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right px-8">
                    <Button variant="ghost" size="sm" onClick={() => toggleStatus(task)} className="gap-2 rounded-xl group-hover:bg-primary group-hover:text-white transition-all">
                      {task.status === 'Terminé' ? <Clock className="size-3" /> : <CheckCircle2 className="size-3" />}
                      <span className="text-[10px] font-black uppercase">{task.status === 'Terminé' ? 'Réouvrir' : 'Valider'}</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && tasks?.length === 0 && (
                <TableRow><TableCell colSpan={7} className="text-center py-32 italic text-muted-foreground">Aucune tâche dans le plan d'action.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}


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
import { FileText, Download, Edit2, UploadCloud, Search, Plus, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

export default function PoliciesPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  const { auth } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const policiesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'policies') : null, [firestore]);
  const { data: policies, loading: policiesLoading } = useCollection(policiesQuery);

  const handleAddPolicy = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!firestore || !auth?.currentUser) return;
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const policyData = {
      title: formData.get('title') as string,
      version: formData.get('version') as string,
      status: formData.get('status') as string,
      lastReview: new Date().toISOString().split('T')[0],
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

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('policies')}</h1>
          <p className="text-muted-foreground">{t('policyRepositoryDescription')}</p>
        </div>
        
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
                <DialogTitle>{t('addAsset')}</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">{t('documentTitle')}</Label>
                  <Input id="title" name="title" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="version">{t('version')}</Label>
                  <Input id="version" name="version" placeholder="v1.0" required />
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

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder={t('searchPolicies')} className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('documentTitle')}</TableHead>
                <TableHead>{t('version')}</TableHead>
                <TableHead>{t('status')}</TableHead>
                <TableHead>{t('lastReview')}</TableHead>
                <TableHead className="text-right">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {policiesLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-10 italic">Chargement...</TableCell></TableRow>
              ) : policies?.map((policy: any) => (
                <TableRow key={policy.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <FileText className="size-4 text-muted-foreground" />
                    {policy.title}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{policy.version}</TableCell>
                  <TableCell>
                    <Badge variant={
                      policy.status === 'Approuvé' ? 'default' : 
                      policy.status === 'En révision' ? 'secondary' : 'outline'
                    }>
                      {policy.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{policy.lastReview}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" className="size-8">
                      <Download className="size-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8">
                      <Edit2 className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!policiesLoading && policies?.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center py-10 italic text-muted-foreground">Aucun document dans le référentiel.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}


"use client";

import React, { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, ExternalLink, FileCheck, Filter, Download, ShieldCheck, Database, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

export default function EvidencePage() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');

  // We fetch controls that have evidenceUrl
  const evidenceQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'controls'), where('evidenceUrl', '!=', ''));
  }, [firestore]);

  const { data: controls, loading } = useCollection(evidenceQuery);

  const filteredEvidence = controls?.filter(c => 
    c.controlId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.evidenceNote?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('evidenceLibrary')}</h1>
          <p className="text-muted-foreground">{t('evidenceDescription')}</p>
        </div>
        <Button variant="outline" className="gap-2 rounded-xl">
          <Download className="size-4" />
          {t('downloadCSV')}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-primary">Preuves Collectées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">{controls?.length || 0}</div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase tracking-widest text-emerald-700">Fiabilité Moyenne</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black">Élevée</div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-[2.5rem] shadow-xl border-border/40 overflow-hidden">
        <CardHeader className="bg-accent/5 border-b border-border/20">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder={t('filterControls')} 
                className="pl-9 bg-white/50 border-none rounded-xl" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Button variant="ghost" size="icon" className="rounded-xl"><Filter className="size-4" /></Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="px-6">Contrôle ISO</TableHead>
                <TableHead>Preuve (Firndé)</TableHead>
                <TableHead>Note Explicative</TableHead>
                <TableHead>Dernière Maj</TableHead>
                <TableHead className="px-6 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-20"><Loader2 className="size-8 animate-spin mx-auto opacity-20" /></TableCell></TableRow>
              ) : filteredEvidence.map((control: any) => (
                <TableRow key={control.id} className="hover:bg-accent/5 transition-colors group">
                  <TableCell className="px-6">
                    <div className="flex flex-col">
                      <span className="font-mono text-[10px] font-black text-primary">{control.controlId}</span>
                      <span className="text-sm font-bold truncate max-w-[200px]">{control.description}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <a 
                      href={control.evidenceUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-primary font-bold text-xs hover:underline bg-primary/5 px-3 py-1.5 rounded-lg w-fit"
                    >
                      <ExternalLink className="size-3" />
                      Lien Firndé
                    </a>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground italic max-w-[250px]">
                    {control.evidenceNote || "Aucune note fournie."}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground">
                      <Calendar className="size-3" />
                      {control.lastUpdated ? new Date(control.lastUpdated).toLocaleDateString('fr-FR') : 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 text-right">
                    <Button variant="ghost" size="sm" className="rounded-xl opacity-0 group-hover:opacity-100">
                      Vérifier
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && filteredEvidence.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center py-32 italic text-muted-foreground">Aucune preuve n'a encore été liée aux contrôles.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

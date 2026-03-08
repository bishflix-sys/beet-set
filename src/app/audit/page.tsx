
"use client";

import React, { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, History, Clock, User, Download, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export default function AuditPage() {
  const { t, language } = useLanguage();
  const firestore = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');

  const auditQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'activities'), orderBy('timestamp', 'desc'));
  }, [firestore]);

  const { data: activities, loading } = useCollection(auditQuery);

  const filteredActivities = activities?.filter(a => 
    a.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.details?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.userEmail?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleExportAudit = () => {
    if (!filteredActivities.length) return;
    const headers = ["Timestamp", "Action", "Détails", "Utilisateur", "Type"];
    const csvContent = [
      headers.join(','),
      ...filteredActivities.map(a => [
        a.timestamp?.toDate ? a.timestamp.toDate().toISOString() : '',
        JSON.stringify(a.action || ''),
        JSON.stringify(a.details || ''),
        JSON.stringify(a.userEmail || ''),
        JSON.stringify(a.type || '')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `journal_audit_beetset_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('auditTrail')}</h1>
          <p className="text-muted-foreground">{t('activityLog')}</p>
        </div>
        <Button onClick={handleExportAudit} className="gap-2 rounded-xl shadow-lg shadow-primary/20">
          <Download className="size-4" />
          {t('downloadCSV')}
        </Button>
      </div>

      <Card className="rounded-[2.5rem] shadow-xl border-border/40 overflow-hidden">
        <CardHeader className="bg-accent/5 border-b border-border/20">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder={t('filterAudit')} 
                className="pl-9 bg-white/50 border-none rounded-xl" 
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
                <TableHead className="px-6">{t('actions')}</TableHead>
                <TableHead>{t('description')}</TableHead>
                <TableHead>{t('email')}</TableHead>
                <TableHead>{t('lastReview')}</TableHead>
                <TableHead className="px-6">{t('status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-20 italic">Chargement du journal...</TableCell></TableRow>
              ) : filteredActivities.map((activity: any) => (
                <TableRow key={activity.id} className="hover:bg-accent/5 transition-colors">
                  <TableCell className="px-6 font-black text-xs uppercase tracking-tight text-primary/80">{activity.action}</TableCell>
                  <TableCell className="text-sm font-medium">{activity.details}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-xs">
                      <User className="size-3 text-muted-foreground" />
                      {activity.userEmail}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="size-3" />
                      {activity.timestamp?.toDate ? formatDistanceToNow(activity.timestamp.toDate(), { addSuffix: true, locale: language === 'fr' ? fr : undefined }) : '...'}
                    </div>
                  </TableCell>
                  <TableCell className="px-6">
                    <Badge variant="outline" className={cn(
                      "text-[10px] uppercase font-bold",
                      activity.type === 'error' ? 'border-destructive text-destructive' :
                      activity.type === 'warning' ? 'border-orange-500 text-orange-600' :
                      'border-primary/20 text-primary'
                    )}>
                      {activity.type}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && filteredActivities.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center py-20 italic text-muted-foreground">Aucun événement ne correspond à votre recherche.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

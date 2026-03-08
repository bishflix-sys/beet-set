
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
import { Search, History, Clock, User, Download, FileSpreadsheet, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';

export default function AuditPage() {
  const { t, language } = useLanguage();
  const firestore = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string | null>(null);

  const auditQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'activities'), orderBy('timestamp', 'desc'));
  }, [firestore]);

  const { data: activities, loading } = useCollection(auditQuery);

  const filteredActivities = activities?.filter(a => {
    const matchesSearch = 
      a.action?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.details?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.userEmail?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = !filterType || a.type === filterType;
    
    return matchesSearch && matchesType;
  }) || [];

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
        <CardHeader className="bg-accent/5 border-b border-border/20 p-6">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder={t('filterAudit')} 
                className="pl-9 bg-white/50 border-none rounded-xl" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
              <Button 
                variant={filterType === null ? "default" : "ghost"} 
                size="sm" 
                onClick={() => setFilterType(null)}
                className="rounded-lg text-[10px] uppercase font-bold"
              >
                Tous
              </Button>
              {['info', 'success', 'warning', 'error'].map(type => (
                <Button 
                  key={type}
                  variant={filterType === type ? "default" : "ghost"} 
                  size="sm" 
                  onClick={() => setFilterType(type)}
                  className={cn(
                    "rounded-lg text-[10px] uppercase font-bold",
                    filterType === type ? "" : "text-muted-foreground"
                  )}
                >
                  {type}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="px-6 h-12">{t('actions')}</TableHead>
                <TableHead>{t('description')}</TableHead>
                <TableHead>{t('email')}</TableHead>
                <TableHead>{t('lastReview')}</TableHead>
                <TableHead className="px-6 text-right">{t('status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-20 italic">Chargement du journal...</TableCell></TableRow>
              ) : filteredActivities.map((activity: any) => (
                <TableRow key={activity.id} className="hover:bg-accent/5 transition-colors group">
                  <TableCell className="px-6 font-black text-[10px] uppercase tracking-tighter text-primary/80">{activity.action}</TableCell>
                  <TableCell className="text-sm font-bold text-foreground/80">{activity.details}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground">
                      <User className="size-3" />
                      {activity.userEmail}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono">
                      <Clock className="size-3" />
                      {activity.timestamp?.toDate ? formatDistanceToNow(activity.timestamp.toDate(), { addSuffix: true, locale: language === 'fr' ? fr : undefined }) : '...'}
                    </div>
                  </TableCell>
                  <TableCell className="px-6 text-right">
                    <Badge variant="outline" className={cn(
                      "text-[9px] uppercase font-black px-3 py-0.5 rounded-full",
                      activity.type === 'error' ? 'border-destructive/20 text-destructive bg-destructive/5' :
                      activity.type === 'warning' ? 'border-orange-500/20 text-orange-600 bg-orange-50' :
                      activity.type === 'success' ? 'border-emerald-500/20 text-emerald-600 bg-emerald-50' :
                      'border-primary/20 text-primary bg-primary/5'
                    )}>
                      {activity.type}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && filteredActivities.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center py-32 italic text-muted-foreground">Aucun événement ne correspond à vos critères.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

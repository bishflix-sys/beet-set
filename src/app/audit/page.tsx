
"use client";

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, History, Clock, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function AuditPage() {
  const { t, language } = useLanguage();
  const firestore = useFirestore();

  const auditQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'activities'), orderBy('timestamp', 'desc'));
  }, [firestore]);

  const { data: activities, loading } = useCollection(auditQuery);

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('auditTrail')}</h1>
          <p className="text-muted-foreground">{t('activityLog')}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder={t('filterAudit')} className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('actions')}</TableHead>
                <TableHead>{t('description')}</TableHead>
                <TableHead>{t('email')}</TableHead>
                <TableHead>{t('lastReview')}</TableHead>
                <TableHead>{t('status')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-10 italic">Chargement du journal...</TableCell></TableRow>
              ) : activities?.map((activity: any) => (
                <TableRow key={activity.id}>
                  <TableCell className="font-bold text-xs uppercase tracking-tight">{activity.action}</TableCell>
                  <TableCell className="text-sm">{activity.details}</TableCell>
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
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] uppercase font-bold">
                      {activity.type}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

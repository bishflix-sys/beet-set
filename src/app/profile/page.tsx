
"use client";

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useUser, useAuth, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { UserCircle, Mail, ShieldCheck, Activity, Calendar } from 'lucide-react';

export default function ProfilePage() {
  const { t } = useLanguage();
  const { auth } = useAuth();
  const { user } = useUser(auth);
  const firestore = useFirestore();

  const myActivityQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'activities'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
  }, [firestore, user]);

  const { data: myActivities } = useCollection(myActivityQuery);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row items-center gap-8 bg-card/40 p-8 rounded-3xl border border-border/40 backdrop-blur-xl shadow-2xl">
          <Avatar className="size-32 border-4 border-primary/20 shadow-xl">
            <AvatarFallback className="bg-primary text-primary-foreground text-4xl font-bold">
              {user?.email?.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-4 text-center md:text-left flex-1">
            <div>
              <h1 className="text-4xl font-bold tracking-tighter text-foreground">{user?.email?.split('@')[0]}</h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-2">
                <Badge className="bg-primary/10 text-primary border-primary/20">Administrateur GRC</Badge>
                <Badge variant="outline">Conformité ISO 27001</Badge>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Mail className="size-4" />
                {user?.email}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Calendar className="size-4" />
                Dernière connexion: Aujourd'hui
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="size-5 text-primary" />
                {t('profileStats')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-accent/5 rounded-xl border border-border/20">
                <span className="text-sm font-medium">Contrôles validés</span>
                <span className="text-xl font-bold">14</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-accent/5 rounded-xl border border-border/20">
                <span className="text-sm font-medium">Risques analysés</span>
                <span className="text-xl font-bold">8</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-accent/5 rounded-xl border border-border/20">
                <span className="text-sm font-medium">Incidents résolus</span>
                <span className="text-xl font-bold">5</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="size-5 text-accent" />
                {t('userActivity')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myActivities?.map((act: any) => (
                  <div key={act.id} className="flex flex-col gap-1 pb-4 border-b border-border/20 last:border-0 last:pb-0">
                    <span className="text-xs font-bold uppercase tracking-widest text-primary">{act.action}</span>
                    <p className="text-xs text-muted-foreground">{act.details}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

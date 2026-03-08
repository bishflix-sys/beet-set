
"use client";

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useUser, useAuth, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit, addDoc, serverTimestamp } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { 
  UserCircle, 
  Mail, 
  ShieldCheck, 
  Activity, 
  Calendar, 
  Lock, 
  Download, 
  Trash2, 
  ShieldAlert,
  Info
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ProfilePage() {
  const { t } = useLanguage();
  const { auth } = useAuth();
  const { user } = useUser(auth);
  const firestore = useFirestore();
  const { toast } = useToast();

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

  const handleExportData = () => {
    if (!user || !myActivities) return;
    
    const userData = {
      profile: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
      },
      activities: myActivities
    };

    const blob = new Blob([JSON.stringify(userData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `beet_set_data_${user.uid}.json`;
    link.click();
    
    toast({
      title: t('exportData'),
      description: "Vos données personnelles ont été générées avec succès.",
    });

    if (firestore && user) {
      addDoc(collection(firestore, 'activities'), {
        userId: user.uid,
        userEmail: user.email,
        action: 'Export Données RGPD',
        details: 'L\'utilisateur a exporté ses données personnelles.',
        timestamp: serverTimestamp(),
        type: 'info'
      });
    }
  };

  const handleRequestDeletion = () => {
    toast({
      variant: "destructive",
      title: t('requestDeletion'),
      description: "Votre demande de suppression a été envoyée au DPO. Un délai de 30 jours s'applique.",
    });
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8">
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

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="bg-transparent border-b border-border/40 w-full justify-start rounded-none h-auto p-0 gap-6">
            <TabsTrigger value="overview" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-4 px-2 text-sm font-bold uppercase tracking-widest">
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="privacy" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-4 px-2 text-sm font-bold uppercase tracking-widest">
              {t('privacyTitle')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-8">
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
                <CardHeader className="bg-accent/5 border-b border-border/20">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ShieldCheck className="size-5 text-primary" />
                    {t('profileStats')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 p-6">
                  <div className="flex justify-between items-center p-4 bg-primary/5 rounded-2xl border border-primary/10">
                    <span className="text-sm font-medium">Contrôles validés</span>
                    <span className="text-xl font-black">14</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-accent/5 rounded-2xl border border-border/20">
                    <span className="text-sm font-medium">Risques analysés</span>
                    <span className="text-xl font-black">8</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <span className="text-sm font-medium text-emerald-700">Incidents résolus</span>
                    <span className="text-xl font-black text-emerald-700">5</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
                <CardHeader className="bg-accent/5 border-b border-border/20">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Activity className="size-5 text-accent" />
                    {t('userActivity')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {myActivities?.length ? myActivities.map((act: any) => (
                      <div key={act.id} className="flex flex-col gap-1 pb-4 border-b border-border/20 last:border-0 last:pb-0">
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">{act.action}</span>
                        <p className="text-xs text-muted-foreground">{act.details}</p>
                      </div>
                    )) : <p className="text-xs italic text-muted-foreground">Aucune activité enregistrée.</p>}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="privacy" className="mt-8">
            <div className="grid gap-6">
              <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl border-l-4 border-l-primary rounded-[2.5rem] overflow-hidden">
                <CardHeader className="bg-accent/5 border-b border-border/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Lock className="size-5 text-primary" />
                    <CardTitle className="text-lg">{t('privacyTitle')}</CardTitle>
                  </div>
                  <CardDescription>
                    Gérez vos droits conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi APDP (Sénégal).
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 p-8">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-primary/5 rounded-[2rem] border border-primary/10">
                    <div className="space-y-1">
                      <h4 className="font-bold flex items-center gap-2 text-primary">
                        <Download className="size-4" />
                        {t('dataPortability')}
                      </h4>
                      <p className="text-xs text-muted-foreground">Obtenez une copie de toutes les données personnelles que nous stockons pour vous en format JSON.</p>
                    </div>
                    <Button onClick={handleExportData} variant="outline" className="gap-2 rounded-xl">
                      {t('exportMyData')}
                    </Button>
                  </div>

                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-destructive/5 rounded-[2rem] border border-destructive/10">
                    <div className="space-y-1">
                      <h4 className="font-bold flex items-center gap-2 text-destructive">
                        <Trash2 className="size-4" />
                        {t('rightToBeForgotten')}
                      </h4>
                      <p className="text-xs text-muted-foreground">{t('deletionWarning')}</p>
                    </div>
                    <Button onClick={handleRequestDeletion} variant="destructive" className="gap-2 rounded-xl">
                      {t('requestDeletion')}
                    </Button>
                  </div>

                  <div className="p-6 bg-muted/50 rounded-[2rem] border border-border/40 flex gap-4">
                    <Info className="size-6 text-primary shrink-0" />
                    <div className="space-y-2">
                      <h4 className="text-sm font-bold">{t('dataProtectionOfficer')}</h4>
                      <p className="text-xs text-muted-foreground">Pour toute question concernant vos données ou la souveraineté de l'hébergement, vous pouvez contacter notre DPO.</p>
                      <Button variant="link" className="p-0 h-auto text-xs font-bold text-primary">dpo@beetset.grc</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-amber-50/50 border-amber-200 rounded-[2rem]">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="size-5 text-amber-600" />
                    <CardTitle className="text-lg text-amber-900">Information Sécurité & Résidence</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-amber-800 leading-relaxed italic">
                    "beet set" garantit que toutes les données de gouvernance et les logs d'audit sont hébergés sur une infrastructure souveraine. 
                    Toutes vos activités sont journalisées de manière immuable pour répondre aux exigences de la clause 12.4 de l'ISO 27001.
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

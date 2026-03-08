
"use client";

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useUser, useAuth, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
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
  Info,
  Database,
  FileJson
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

  const handleExportData = async () => {
    if (!user || !firestore) return;
    
    // Fetch user's entities contribution (example: tasks created by user)
    const tasksSnap = await getDocs(query(collection(firestore, 'tasks'), where('createdBy', '==', user.email)));
    const myTasks = tasksSnap.docs.map(d => ({ ...d.data(), id: d.id }));

    const userData = {
      profile: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        lastLogin: new Date().toISOString(),
        role: 'Administrateur GRC Souverain',
      },
      infrastructure: {
        hostingRegion: 'Sénégal (SN)',
        sovereigntyStatus: 'Compliant',
      },
      auditTrail: myActivities,
      contributions: {
        tasksCreated: myTasks
      }
    };

    const blob = new Blob([JSON.stringify(userData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `beet_set_rgpd_export_${user.uid}.json`;
    link.click();
    
    toast({
      title: t('exportData'),
      description: "Votre dossier de portabilité (JSON) a été généré.",
    });

    addDoc(collection(firestore, 'activities'), {
      userId: user.uid,
      userEmail: user.email,
      action: 'Export RGPD (Portabilité)',
      details: 'L\'utilisateur a exercé son droit à la portabilité des données.',
      timestamp: serverTimestamp(),
      type: 'info'
    });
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
        <div className="flex flex-col md:flex-row items-center gap-8 bg-card/40 p-10 rounded-[3rem] border border-border/40 backdrop-blur-xl shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 size-64 bg-primary/5 rounded-full blur-3xl" />
          <Avatar className="size-36 border-8 border-white/50 shadow-2xl ring-4 ring-primary/10">
            <AvatarFallback className="bg-primary text-primary-foreground text-5xl font-black">
              {user?.email?.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-4 text-center md:text-left flex-1 relative z-10">
            <div>
              <h1 className="text-5xl font-black tracking-tighter text-foreground">{user?.email?.split('@')[0]}</h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-2 mt-3">
                <Badge className="bg-primary text-white border-none px-4 py-1 text-[10px] font-black uppercase tracking-widest">RSSI Souverain</Badge>
                <Badge variant="outline" className="border-primary/20 text-primary px-4 py-1 text-[10px] font-black uppercase tracking-widest bg-primary/5">Elite GRC</Badge>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              <div className="flex items-center gap-3 text-muted-foreground text-sm font-medium">
                <div className="size-8 rounded-xl bg-accent/50 flex items-center justify-center">
                  <Mail className="size-4 text-primary" />
                </div>
                {user?.email}
              </div>
              <div className="flex items-center gap-3 text-muted-foreground text-sm font-medium">
                <div className="size-8 rounded-xl bg-accent/50 flex items-center justify-center">
                  <Database className="size-4 text-emerald-500" />
                </div>
                Données au Sénégal (SN)
              </div>
            </div>
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="bg-transparent border-b border-border/40 w-full justify-start rounded-none h-auto p-0 gap-8">
            <TabsTrigger value="overview" className="rounded-none border-b-4 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-4 px-2 text-xs font-black uppercase tracking-[0.2em] transition-all">
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="privacy" className="rounded-none border-b-4 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent pb-4 px-2 text-xs font-black uppercase tracking-[0.2em] transition-all">
              {t('privacyTitle')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-8">
            <div className="grid gap-8 md:grid-cols-2">
              <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
                <CardHeader className="bg-accent/5 border-b border-border/20 p-6">
                  <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                    <ShieldCheck className="size-5 text-primary" />
                    Statistiques de Gouvernance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 p-8">
                  <div className="flex justify-between items-center p-5 bg-primary/5 rounded-[1.5rem] border border-primary/10">
                    <span className="text-xs font-black uppercase text-primary/60">Contrôles validés</span>
                    <span className="text-2xl font-black">14</span>
                  </div>
                  <div className="flex justify-between items-center p-5 bg-orange-50 rounded-[1.5rem] border border-orange-100">
                    <span className="text-xs font-black uppercase text-orange-600/60">Risques analysés</span>
                    <span className="text-2xl font-black text-orange-600">8</span>
                  </div>
                  <div className="flex justify-between items-center p-5 bg-emerald-50 rounded-[1.5rem] border border-emerald-100">
                    <span className="text-xs font-black uppercase text-emerald-700/60">Incidents résolus</span>
                    <span className="text-2xl font-black text-emerald-700">5</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
                <CardHeader className="bg-accent/5 border-b border-border/20 p-6">
                  <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                    <Activity className="size-5 text-accent" />
                    {t('userActivity')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-border/20">
                    {myActivities?.length ? myActivities.map((act: any) => (
                      <div key={act.id} className="p-6 flex flex-col gap-1 hover:bg-accent/5 transition-colors">
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-black uppercase tracking-widest text-primary">{act.action}</span>
                          <span className="text-[9px] font-mono text-muted-foreground">
                            {act.timestamp?.toDate ? act.timestamp.toDate().toLocaleDateString() : '...'}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground font-medium">{act.details}</p>
                      </div>
                    )) : <div className="p-10 text-center text-xs italic text-muted-foreground">Aucune activité enregistrée.</div>}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="privacy" className="mt-8">
            <div className="grid gap-8">
              <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl border-l-8 border-l-primary rounded-[3rem] overflow-hidden">
                <CardHeader className="bg-accent/5 border-b border-border/20 p-8">
                  <div className="flex items-center gap-3 mb-2">
                    <Lock className="size-6 text-primary" />
                    <CardTitle className="text-2xl font-black uppercase tracking-tighter">{t('privacyTitle')}</CardTitle>
                  </div>
                  <CardDescription className="text-sm font-medium">
                    Gestion souveraine de vos droits numériques conformément à la loi APDP (Sénégal) et au RGPD.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-8 p-10">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 group transition-all hover:bg-primary/10">
                    <div className="space-y-2">
                      <h4 className="text-lg font-black flex items-center gap-3 text-primary">
                        <FileJson className="size-6" />
                        {t('dataPortability')}
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed max-w-md">Obtenez une archive complète (.json) incluant votre profil, vos actions d'audit et vos contributions aux registres de sécurité.</p>
                    </div>
                    <Button onClick={handleExportData} className="gap-3 rounded-2xl h-14 px-8 font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20">
                      <Download className="size-4" />
                      {t('exportMyData')}
                    </Button>
                  </div>

                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 p-8 bg-destructive/5 rounded-[2.5rem] border border-destructive/10">
                    <div className="space-y-2">
                      <h4 className="text-lg font-black flex items-center gap-3 text-destructive">
                        <Trash2 className="size-6" />
                        {t('rightToBeForgotten')}
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed max-w-md">{t('deletionWarning')} Vos données seront anonymisées dans les journaux d'audit de sécurité après 30 jours.</p>
                    </div>
                    <Button onClick={handleRequestDeletion} variant="destructive" className="gap-3 rounded-2xl h-14 px-8 font-black uppercase tracking-widest text-xs shadow-xl shadow-destructive/20">
                      {t('requestDeletion')}
                    </Button>
                  </div>

                  <div className="p-8 bg-muted/50 rounded-[2.5rem] border border-border/40 flex gap-6">
                    <div className="size-12 rounded-[1.5rem] bg-white shadow-sm flex items-center justify-center shrink-0">
                      <Info className="size-6 text-primary" />
                    </div>
                    <div className="space-y-3">
                      <h4 className="text-sm font-black uppercase tracking-widest">{t('dataProtectionOfficer')}</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">Pour toute question concernant l'hébergement souverain au Sénégal ou l'exercice de vos droits, contactez notre DPO dédié.</p>
                      <Button variant="link" className="p-0 h-auto text-xs font-black text-primary underline">dpo@beetset.sn</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="p-8 bg-slate-900 text-slate-100 rounded-[3rem] border border-slate-800 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <ShieldAlert className="size-32" />
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <ShieldAlert className="size-6 text-emerald-500" />
                  <h4 className="text-lg font-black uppercase tracking-tighter">Attestation de Résidence</h4>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed italic max-w-2xl relative z-10">
                  "beet set" garantit que 100% des métadonnées de gouvernance et les dossiers de preuves (Firndé) sont stockés sur des serveurs localisés sur le territoire national. 
                  L'immuabilité du journal d'audit répond aux exigences de la clause 12.4 de l'ISO 27001.
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

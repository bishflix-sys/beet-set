
"use client";

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { Shield, AlertCircle, FileCheck, Target, TrendingUp, ArrowUpRight, Bell, AlertTriangle, ShieldCheck, Grid3X3 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ActivityFeed } from '@/components/ActivityFeed';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  const router = useRouter();

  const incidentsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'incidents') : null, [firestore]);
  const controlsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'controls') : null, [firestore]);
  const risksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'risks') : null, [firestore]);
  const activeIncidentsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'incidents'), where('status', '!=', 'Résolu')) : null, [firestore]);

  const { data: incidents } = useCollection(incidentsQuery);
  const { data: controls } = useCollection(controlsQuery);
  const { data: risks } = useCollection(risksQuery);
  const { data: activeIncidents } = useCollection(activeIncidentsQuery);

  const complianceRate = controls && controls.length > 0 
    ? Math.round((controls.filter((c: any) => c.status === 'Conforme').length / controls.length) * 100) 
    : 0;

  const frameworkData = [
    { name: 'ISO 27001', value: 85, color: 'hsl(var(--primary))' },
    { name: 'ISO 27002', value: complianceRate, color: 'hsl(var(--primary) / 0.6)' },
    { name: 'ISO 27005', value: risks && risks.length > 0 ? 92 : 0, color: 'hsl(var(--primary) / 0.8)' },
  ];

  // Logic for Risk Heatmap (5x5 Matrix)
  const getHeatmapColor = (likelihood: number, impact: number) => {
    const score = likelihood * impact;
    if (score >= 15) return 'bg-red-500';
    if (score >= 8) return 'bg-orange-400';
    if (score >= 4) return 'bg-amber-300';
    return 'bg-emerald-400';
  };

  const riskCounts: Record<string, number> = {};
  risks?.forEach((r: any) => {
    const key = `${r.likelihood}-${r.impact}`;
    riskCounts[key] = (riskCounts[key] || 0) + 1;
  });

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">{t('welcome')}</h1>
          <p className="text-muted-foreground text-lg">Pilotage de la conformité ISO 27001 / 27002 / 27005 en temps réel.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="px-3 py-1 bg-white shadow-sm border-border/40 font-medium text-xs">
            Audit en temps réel
          </Badge>
          <Button size="sm" className="gap-2 shadow-lg shadow-primary/20 rounded-xl" onClick={() => router.push('/analytics')}>
            <ArrowUpRight className="size-4" />
            Rapport complet
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { title: t('complianceOverview'), value: `${complianceRate}%`, sub: 'ISO 27002 Standard', icon: ShieldCheck, trend: 'up' },
          { title: t('activeIncidents'), value: activeIncidents?.length.toString() || '0', sub: 'Nécessitant attention', icon: AlertCircle, trend: (activeIncidents?.length || 0) > 0 ? 'down' : 'up', color: (activeIncidents?.length || 0) > 0 ? 'text-destructive' : 'text-emerald-500' },
          { title: t('auditReadiness'), value: complianceRate > 50 ? 'Élevée' : 'Faible', sub: 'ISO 27001 Requirements', icon: FileCheck, trend: 'neutral', color: 'text-primary' },
          { title: t('maturityLevels'), value: `Niv. ${complianceRate > 70 ? '4' : '3'}`, sub: 'Objectif Niveau 5', icon: Target, trend: 'up' },
        ].map((item, idx) => (
          <Card key={idx} className="group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 bg-white/60 backdrop-blur border-border/40 overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <item.icon className="size-20" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{item.title}</CardTitle>
              <div className={cn("p-2 bg-accent/50 rounded-xl", item.color)}>
                <item.icon className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tighter">{item.value}</div>
              <div className="flex items-center gap-1.5 mt-2">
                <TrendingUp className={cn("size-3", item.trend === 'up' ? "text-emerald-500" : "text-destructive")} />
                <p className="text-xs font-medium text-muted-foreground">{item.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <ShieldCheck className="size-5 text-primary" />
                  {t('complianceOverview')}
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={frameworkData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis unit="%" axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: 'hsl(var(--accent))' }} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={30}>
                      {frameworkData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Grid3X3 className="size-5 text-primary" />
                  {t('riskHeatmap')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-6 gap-1 mt-4">
                  <div className="col-span-1" />
                  {[1, 2, 3, 4, 5].map(imp => (
                    <div key={imp} className="text-[10px] text-center font-bold text-muted-foreground">I-{imp}</div>
                  ))}
                  {[5, 4, 3, 2, 1].map(lik => (
                    <React.Fragment key={lik}>
                      <div className="text-[10px] flex items-center justify-end font-bold text-muted-foreground pr-2">P-{lik}</div>
                      {[1, 2, 3, 4, 5].map(imp => {
                        const count = riskCounts[`${lik}-${imp}`] || 0;
                        return (
                          <div 
                            key={`${lik}-${imp}`} 
                            className={cn(
                              "aspect-square rounded flex items-center justify-center text-[10px] font-bold text-white transition-transform hover:scale-110 cursor-help",
                              getHeatmapColor(lik, imp)
                            )}
                            title={`Probabilité: ${lik}, Impact: ${imp}`}
                          >
                            {count > 0 ? count : ''}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
                <p className="text-[10px] text-center mt-2 text-muted-foreground italic">P=Probabilité, I=Impact (ISO 27005)</p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-destructive/5 border-destructive/20 shadow-xl overflow-hidden">
            <CardHeader className="flex flex-row items-center gap-2">
              <Bell className="size-5 text-destructive" />
              <div>
                <CardTitle className="text-lg font-bold">{t('complianceAlerts')}</CardTitle>
                <CardDescription className="text-xs font-medium">Points d'attention critiques détectés.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeIncidents && activeIncidents.length > 0 ? activeIncidents.slice(0, 3).map((inc: any) => (
                <div key={inc.id} className="flex items-center gap-4 p-4 bg-white/40 rounded-xl border border-destructive/10">
                  <AlertTriangle className="size-5 text-destructive animate-pulse" />
                  <div className="flex-1">
                    <p className="text-sm font-bold">{inc.title}</p>
                    <p className="text-xs text-muted-foreground">{inc.severity} - {inc.status}</p>
                  </div>
                  <Button variant="ghost" size="sm" className="text-xs" onClick={() => router.push('/incidents')}>Traiter</Button>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <Shield className="size-10 text-emerald-500/30 mb-2" />
                  <p className="text-sm text-muted-foreground italic">{t('noAlerts')}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <ActivityFeed />
        </div>
      </div>
    </AppLayout>
  );
}

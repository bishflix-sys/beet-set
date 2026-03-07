
"use client";

import React, { useState } from 'react';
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
import { Shield, AlertCircle, FileCheck, Target, TrendingUp, ArrowUpRight, Bell, AlertTriangle, ShieldCheck, Grid3X3, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ActivityFeed } from '@/components/ActivityFeed';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  const router = useRouter();
  const [selectedHeatmapCell, setSelectedHeatmapCell] = useState<string | null>(null);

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

  const getHeatmapColor = (likelihood: number, impact: number) => {
    const score = likelihood * impact;
    if (score >= 15) return 'bg-red-500 shadow-inner';
    if (score >= 8) return 'bg-orange-400 shadow-inner';
    if (score >= 4) return 'bg-amber-300 shadow-inner';
    return 'bg-emerald-400 shadow-inner';
  };

  const riskCounts: Record<string, number> = {};
  risks?.forEach((r: any) => {
    const key = `${r.likelihood}-${r.impact}`;
    riskCounts[key] = (riskCounts[key] || 0) + 1;
  });

  const handleCellClick = (key: string, count: number) => {
    if (count === 0) return;
    const [likelihood, impact] = key.split('-');
    router.push(`/risks?likelihood=${likelihood}&impact=${impact}`);
  };

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">{t('welcome')}</h1>
          <p className="text-muted-foreground text-lg">Pilotage souverain de la certification et de la résilience cyber.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="px-3 py-1 bg-emerald-50 text-emerald-700 border-emerald-200/50 font-bold text-[10px] uppercase tracking-widest">
            Temps Réel ISO 27001
          </Badge>
          <Button size="sm" className="gap-2 shadow-xl shadow-primary/20 rounded-xl px-6 h-11" onClick={() => router.push('/analytics')}>
            <ArrowUpRight className="size-4" />
            Reporting Analyste
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { title: t('complianceOverview'), value: `${complianceRate}%`, sub: 'Standard ISO 27002', icon: ShieldCheck, trend: 'up' },
          { title: t('activeIncidents'), value: activeIncidents?.length.toString() || '0', sub: 'Urgence de riposte', icon: AlertCircle, trend: (activeIncidents?.length || 0) > 0 ? 'down' : 'up', color: (activeIncidents?.length || 0) > 0 ? 'text-destructive' : 'text-emerald-500' },
          { title: t('auditReadiness'), value: complianceRate > 50 ? 'Élevée' : 'Critique', sub: 'Exigences ISO 27001', icon: FileCheck, trend: 'neutral', color: 'text-primary' },
          { title: t('maturityLevels'), value: `Niv. ${complianceRate > 70 ? '4' : '3'}`, sub: 'Objectif Performance', icon: Target, trend: 'up' },
        ].map((item, idx) => (
          <Card key={idx} className="group hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 bg-white/60 backdrop-blur border-border/40 overflow-hidden relative rounded-3xl">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
              <item.icon className="size-20" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">{item.title}</CardTitle>
              <div className={cn("p-2 bg-accent/40 rounded-xl", item.color)}>
                <item.icon className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black tracking-tighter">{item.value}</div>
              <div className="flex items-center gap-1.5 mt-2">
                <TrendingUp className={cn("size-3", item.trend === 'up' ? "text-emerald-500" : "text-destructive")} />
                <p className="text-[11px] font-bold text-muted-foreground">{item.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-3xl overflow-hidden">
              <CardHeader className="bg-accent/5 pb-4">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <ShieldCheck className="size-5 text-primary" />
                  Performance par Norme
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[250px] pt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={frameworkData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis unit="%" axisLine={false} tickLine={false} />
                    <Tooltip 
                      cursor={{ fill: 'hsl(var(--accent))' }}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                      {frameworkData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-3xl">
              <CardHeader className="bg-accent/5 pb-4">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <Grid3X3 className="size-5 text-primary" />
                  {t('riskHeatmap')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-6 gap-1.5 mt-4">
                  <div className="col-span-1" />
                  {[1, 2, 3, 4, 5].map(imp => (
                    <div key={imp} className="text-[10px] text-center font-black text-muted-foreground/60 uppercase">Imp-{imp}</div>
                  ))}
                  {[5, 4, 3, 2, 1].map(lik => (
                    <React.Fragment key={lik}>
                      <div className="text-[10px] flex items-center justify-end font-black text-muted-foreground/60 pr-2 uppercase">Prob-{lik}</div>
                      {[1, 2, 3, 4, 5].map(imp => {
                        const key = `${lik}-${imp}`;
                        const count = riskCounts[key] || 0;
                        const isSelected = selectedHeatmapCell === key;
                        return (
                          <div 
                            key={key} 
                            onClick={() => handleCellClick(key, count)}
                            className={cn(
                              "aspect-square rounded-lg flex items-center justify-center text-[11px] font-black text-white transition-all hover:scale-105 cursor-pointer ring-offset-2 ring-primary/20",
                              getHeatmapColor(lik, imp),
                              isSelected && "ring-4 scale-110 z-10",
                              count === 0 && "opacity-40 cursor-default hover:scale-100"
                            )}
                            title={`Probabilité: ${lik}, Impact: ${imp} (${count} risques)`}
                          >
                            {count > 0 ? count : ''}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-border/40">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest italic">ISO 27005 Methodology</p>
                  <Button variant="link" className="h-auto p-0 text-[10px] font-black uppercase" onClick={() => router.push('/risks')}>
                    Voir registre <ArrowRight className="size-3 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-destructive/5 border-destructive/20 shadow-xl overflow-hidden rounded-3xl">
            <CardHeader className="flex flex-row items-center gap-3 bg-destructive/10">
              <div className="size-10 bg-destructive/20 rounded-2xl flex items-center justify-center">
                <Bell className="size-5 text-destructive" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold">{t('complianceAlerts')}</CardTitle>
                <CardDescription className="text-xs font-black uppercase tracking-widest text-destructive/70">Points de vigilance immédiats.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              {activeIncidents && activeIncidents.length > 0 ? activeIncidents.slice(0, 3).map((inc: any) => (
                <div key={inc.id} className="flex items-center gap-4 p-4 bg-white shadow-sm rounded-2xl border border-border/40 hover:border-destructive/30 transition-all group">
                  <AlertTriangle className="size-5 text-destructive animate-pulse group-hover:scale-110 transition-transform" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-foreground">{inc.title}</p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-0.5">{inc.severity} • {inc.status}</p>
                  </div>
                  <Button size="sm" className="bg-destructive/10 text-destructive hover:bg-destructive hover:text-white rounded-xl text-[10px] font-bold uppercase px-4" onClick={() => router.push('/incidents')}>
                    Traiter
                  </Button>
                </div>
              )) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Shield className="size-12 text-emerald-500/20 mb-3" />
                  <p className="text-xs font-bold text-muted-foreground italic uppercase tracking-widest">{t('noAlerts')}</p>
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

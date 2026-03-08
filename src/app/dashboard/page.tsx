
"use client";

import React, { useState, useEffect, useMemo } from 'react';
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
  Cell,
} from 'recharts';
import { Shield, AlertCircle, FileCheck, Target, TrendingUp, ArrowUpRight, Bell, AlertTriangle, ShieldCheck, Grid3X3, ArrowRight, Newspaper, Loader2, Info, Flag, CheckCircle2, Circle, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ActivityFeed } from '@/components/ActivityFeed';
import { useRouter } from 'next/navigation';
import { generateThreatIntel, ThreatIntelOutput } from '@/ai/flows/ai-threat-intel';

export default function DashboardPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  const router = useRouter();
  const [threatIntel, setThreatIntel] = useState<ThreatIntelOutput | null>(null);
  const [intelLoading, setIntelLoading] = useState(false);

  const incidentsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'incidents') : null, [firestore]);
  const controlsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'controls') : null, [firestore]);
  const risksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'risks') : null, [firestore]);
  const activeIncidentsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'incidents'), where('status', '!=', 'Résolu')) : null, [firestore]);
  const tasksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'tasks') : null, [firestore]);

  const { data: incidents } = useCollection(incidentsQuery);
  const { data: controls } = useCollection(controlsQuery);
  const { data: risks } = useCollection(risksQuery);
  const { data: activeIncidents } = useCollection(activeIncidentsQuery);
  const { data: tasks } = useCollection(tasksQuery);

  useEffect(() => {
    const fetchThreatIntel = async () => {
      setIntelLoading(true);
      try {
        const result = await generateThreatIntel({ industry: 'Finance/Souverain', region: 'Sénégal/CEDEAO' });
        setThreatIntel(result);
      } catch (e) {
        console.error("Threat Intel failed", e);
      } finally {
        setIntelLoading(false);
      }
    };
    fetchThreatIntel();
  }, []);

  const complianceRate = controls && controls.length > 0 
    ? Math.round((controls.filter((c: any) => c.status === 'Conforme').length / controls.length) * 100) 
    : 0;

  const securityScore = useMemo(() => {
    let score = complianceRate;
    if (activeIncidents && activeIncidents.length > 0) score -= (activeIncidents.length * 5);
    if (risks && risks.length > 0) score -= (risks.filter((r: any) => r.score >= 15).length * 3);
    return Math.max(0, Math.min(100, score));
  }, [complianceRate, activeIncidents, risks]);

  const frameworkData = [
    { name: 'ISO 27001', value: 85, color: 'hsl(var(--primary))' },
    { name: 'ISO 27002', value: complianceRate, color: 'hsl(var(--primary) / 0.6)' },
    { name: 'ISO 27005', value: risks && risks.length > 0 ? 92 : 0, color: 'hsl(var(--primary) / 0.8)' },
  ];

  const certificationSteps = [
    { label: "Périmètre & Politique", status: "completed", date: "Jan 2024" },
    { label: "Inventaire des Actifs", status: "completed", date: "Fév 2024" },
    { label: "Analyse des Risques", status: "completed", date: "Mar 2024" },
    { label: "Génération SoA", status: "in-progress", date: "Avr 2024" },
    { label: "Implémentation Contrôles", status: "pending", date: "Mai 2024" },
    { label: "Audit Interne", status: "pending", date: "Juin 2024" },
    { label: "Audit de Certification", status: "pending", date: "Juil 2024" },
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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tighter text-foreground">{t('welcome')}</h1>
          <p className="text-muted-foreground text-lg font-medium">Pilotage souverain de la certification et de la résilience cyber.</p>
        </div>
        <div className="flex items-center gap-4">
          <Card className="flex items-center gap-4 px-6 py-3 bg-white/60 backdrop-blur rounded-2xl border-border/40 shadow-xl group hover:border-primary/30 transition-all">
            <div className="size-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Security Score</p>
              <p className="text-2xl font-black text-foreground">{securityScore}%</p>
            </div>
          </Card>
          <Button size="lg" className="gap-2 shadow-2xl shadow-primary/30 rounded-2xl px-8 h-14 font-black uppercase tracking-widest text-xs" onClick={() => router.push('/analytics')}>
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
          <Card key={idx} className="group hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 bg-white/60 backdrop-blur border-border/40 overflow-hidden relative rounded-[2.5rem]">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
              <item.icon className="size-24" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60">{item.title}</CardTitle>
              <div className={cn("p-3 bg-accent/40 rounded-2xl", item.color)}>
                <item.icon className="size-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black tracking-tighter">{item.value}</div>
              <div className="flex items-center gap-1.5 mt-2">
                <TrendingUp className={cn("size-3", item.trend === 'up' ? "text-emerald-500" : "text-destructive")} />
                <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">{item.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-2xl rounded-[2.5rem] overflow-hidden">
        <CardHeader className="p-8 border-b border-slate-800 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl font-black flex items-center gap-3 uppercase tracking-widest">
              <Flag className="size-6 text-primary" />
              Parcours de Certification ISO 27001
            </CardTitle>
            <CardDescription className="text-slate-400 mt-1">Échéancier stratégique vers la conformité totale et souveraine.</CardDescription>
          </div>
          <Badge className="bg-primary/20 text-primary border-primary/40 px-6 py-1.5 font-bold uppercase tracking-widest text-[10px]">Étape 4 sur 7</Badge>
        </CardHeader>
        <CardContent className="p-10 overflow-x-auto">
          <div className="flex items-start justify-between min-w-[900px] relative">
            <div className="absolute top-[18px] left-0 right-0 h-0.5 bg-slate-800 z-0" />
            {certificationSteps.map((step, i) => (
              <div key={i} className="flex flex-col items-center gap-4 relative z-10 flex-1">
                <div className={cn(
                  "size-10 rounded-full flex items-center justify-center border-4 border-slate-900 shadow-xl transition-all hover:scale-110",
                  step.status === 'completed' ? "bg-emerald-500 text-white" : 
                  step.status === 'in-progress' ? "bg-primary text-white animate-pulse" : 
                  "bg-slate-800 text-slate-500"
                )}>
                  {step.status === 'completed' ? <CheckCircle2 className="size-5" /> : <Circle className="size-4" />}
                </div>
                <div className="text-center">
                  <p className={cn("text-[10px] font-black uppercase tracking-widest mb-1", 
                    step.status === 'completed' ? "text-emerald-400" : 
                    step.status === 'in-progress' ? "text-primary" : "text-slate-500"
                  )}>
                    {step.label}
                  </p>
                  <p className="text-[9px] text-slate-500 font-mono italic">{step.date}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-10">
        <div className="lg:col-span-7 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
              <CardHeader className="bg-accent/5 pb-4 border-b border-border/20">
                <CardTitle className="text-lg font-black flex items-center gap-2 uppercase tracking-widest">
                  <ShieldCheck className="size-5 text-primary" />
                  Performance Normative
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[280px] pt-8">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={frameworkData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={10} fontWeight="bold" />
                    <YAxis unit="%" axisLine={false} tickLine={false} fontSize={10} />
                    <Tooltip 
                      cursor={{ fill: 'hsl(var(--accent))' }}
                      contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', fontWeight: 'bold' }}
                    />
                    <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={50}>
                      {frameworkData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
              <CardHeader className="bg-accent/5 pb-4 border-b border-border/20">
                <CardTitle className="text-lg font-black flex items-center gap-2 uppercase tracking-widest">
                  <Grid3X3 className="size-5 text-primary" />
                  {t('riskHeatmap')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                <div className="grid grid-cols-6 gap-2">
                  <div className="col-span-1" />
                  {[1, 2, 3, 4, 5].map(imp => (
                    <div key={imp} className="text-[10px] text-center font-black text-muted-foreground/60 uppercase">Imp-{imp}</div>
                  ))}
                  {[5, 4, 3, 2, 1].map(lik => (
                    <React.Fragment key={lik}>
                      <div className="text-[10px] flex items-center justify-end font-black text-muted-foreground/60 pr-3 uppercase">Prob-{lik}</div>
                      {[1, 2, 3, 4, 5].map(imp => {
                        const key = `${lik}-${imp}`;
                        const count = riskCounts[key] || 0;
                        return (
                          <div 
                            key={key} 
                            onClick={() => handleCellClick(key, count)}
                            className={cn(
                              "aspect-square rounded-xl flex items-center justify-center text-xs font-black text-white transition-all hover:scale-110 cursor-pointer ring-offset-4 ring-primary/20",
                              getHeatmapColor(lik, imp),
                              count === 0 && "opacity-30 cursor-default hover:scale-100"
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
                <div className="flex justify-between items-center mt-8 pt-4 border-t border-border/40">
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] italic">ISO 27005 Methodology</p>
                  <Button variant="link" className="h-auto p-0 text-[10px] font-black uppercase tracking-widest text-primary" onClick={() => router.push('/risks')}>
                    Voir registre <ArrowRight className="size-3 ml-1.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-xl rounded-[2.5rem] overflow-hidden">
              <CardHeader className="bg-slate-950/50 pb-4 border-b border-slate-800 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-black flex items-center gap-2 uppercase tracking-widest text-emerald-500">
                  <Newspaper className="size-4" />
                  Threat Intelligence (5.7)
                </CardTitle>
                <Badge variant="outline" className="text-[8px] border-emerald-500/30 text-emerald-400 font-bold">Live AI Feed</Badge>
              </CardHeader>
              <CardContent className="p-6">
                {intelLoading ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-3">
                    <Loader2 className="size-8 animate-spin text-emerald-500" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 animate-pulse">Scanning Global Menaces...</p>
                  </div>
                ) : threatIntel ? (
                  <div className="space-y-4">
                    {threatIntel.trendingThreats.slice(0, 2).map((threat, i) => (
                      <div key={i} className="p-4 bg-slate-950/40 border border-slate-800 rounded-2xl hover:border-emerald-500/30 transition-colors group">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-xs font-black text-slate-200">{threat.title}</span>
                          <Badge className={cn("text-[8px] h-4 font-black uppercase", threat.severity === 'Haute' ? 'bg-red-500' : 'bg-orange-500')}>{threat.severity}</Badge>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-relaxed line-clamp-2 italic">{threat.description}</p>
                      </div>
                    ))}
                    <div className="pt-2 flex items-center gap-2">
                      <Zap className="size-3 text-emerald-500" />
                      <p className="text-[9px] text-emerald-400 font-mono italic opacity-70">Conseil Expert: {threatIntel.generalAdvisory.substring(0, 80)}...</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-4 bg-slate-950/20 border border-dashed border-slate-800 rounded-2xl">
                    <Info className="size-4 text-slate-600" />
                    <p className="text-[10px] text-slate-500 font-bold italic">Flux temporairement indisponible.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-destructive/5 border-destructive/20 shadow-2xl overflow-hidden rounded-[2.5rem]">
              <CardHeader className="flex flex-row items-center gap-4 bg-destructive/10 p-6 border-b border-destructive/20">
                <div className="size-12 bg-destructive/20 rounded-2xl flex items-center justify-center">
                  <Bell className="size-6 text-destructive" />
                </div>
                <div>
                  <CardTitle className="text-lg font-black tracking-widest uppercase">{t('complianceAlerts')}</CardTitle>
                  <CardDescription className="text-[10px] font-black uppercase tracking-[0.2em] text-destructive/70">Points de vigilance immédiats.</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4 p-8">
                {activeIncidents && activeIncidents.length > 0 ? activeIncidents.slice(0, 3).map((inc: any) => (
                  <div key={inc.id} className="flex items-center gap-4 p-5 bg-white shadow-xl rounded-2xl border border-border/40 hover:border-destructive/40 transition-all group cursor-pointer" onClick={() => router.push('/incidents')}>
                    <AlertTriangle className="size-6 text-destructive animate-pulse group-hover:scale-125 transition-transform" />
                    <div className="flex-1">
                      <p className="text-sm font-black text-foreground">{inc.title}</p>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mt-1">{inc.severity} • {inc.status}</p>
                    </div>
                    <ArrowRight className="size-4 text-muted-foreground/30 group-hover:text-destructive group-hover:translate-x-1 transition-all" />
                  </div>
                )) : (
                  <div className="flex flex-col items-center justify-center py-14 text-center">
                    <Shield className="size-14 text-emerald-500/20 mb-4" />
                    <p className="text-xs font-black text-muted-foreground italic uppercase tracking-[0.3em]">{t('noAlerts')}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="lg:col-span-3">
          <ActivityFeed />
        </div>
      </div>
    </AppLayout>
  );
}

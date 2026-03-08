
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
import { Shield, AlertCircle, FileCheck, Target, TrendingUp, ArrowUpRight, ShieldCheck, Grid3X3, ArrowRight, Newspaper, Loader2, Info, Flag, CheckCircle2, Circle, Zap, ListTodo, Calendar, Database, ShieldAlert } from 'lucide-react';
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
  const vulnsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'vulnerabilities') : null, [firestore]);

  const { data: incidents } = useCollection(incidentsQuery);
  const { data: controls } = useCollection(controlsQuery);
  const { data: risks } = useCollection(risksQuery);
  const { data: activeIncidents } = useCollection(activeIncidentsQuery);
  const { data: vulns } = useCollection(vulnsQuery);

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

  const complianceRate = useMemo(() => {
    if (!controls || controls.length === 0) return 0;
    return Math.round((controls.filter((c: any) => c.status === 'Conforme').length / controls.length) * 100);
  }, [controls]);

  const evidenceCoverage = useMemo(() => {
    if (!controls || controls.length === 0) return 0;
    return Math.round((controls.filter((c: any) => c.evidenceUrl).length / controls.length) * 100);
  }, [controls]);

  const securityScore = useMemo(() => {
    let score = complianceRate;
    if (activeIncidents && activeIncidents.length > 0) score -= (activeIncidents.length * 5);
    if (risks && risks.length > 0) score -= (risks.filter((r: any) => r.score >= 15).length * 3);
    if (vulns && vulns.length > 0) score -= (vulns.filter((v: any) => v.status !== 'Corrigée').length * 2);
    return Math.max(0, Math.min(100, score));
  }, [complianceRate, activeIncidents, risks, vulns]);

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

  const heatmapMatrix = [5, 4, 3, 2, 1]; // Y-axis (Impact)
  const heatmapCols = [1, 2, 3, 4, 5]; // X-axis (Likelihood)

  const getHeatmapColor = (likelihood: number, impact: number) => {
    const score = likelihood * impact;
    if (score >= 15) return 'bg-red-500 hover:bg-red-600';
    if (score >= 8) return 'bg-orange-400 hover:bg-orange-500';
    if (score >= 4) return 'bg-amber-300 hover:bg-amber-400';
    return 'bg-emerald-400 hover:bg-emerald-500';
  };

  const riskCounts: Record<string, number> = {};
  risks?.forEach((r: any) => {
    const key = `${r.likelihood}-${r.impact}`;
    riskCounts[key] = (riskCounts[key] || 0) + 1;
  });

  const handleCellClick = (l: number, i: number) => {
    router.push(`/risks?likelihood=${l}&impact=${i}`);
  };

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tighter text-foreground">{t('welcome')}</h1>
          <p className="text-muted-foreground text-lg font-medium">Pilotage souverain de la certification et de la résilience cyber.</p>
        </div>
        <div className="flex items-center gap-4">
          <Card className="flex items-center gap-4 px-6 py-3 bg-primary/10 backdrop-blur rounded-2xl border-primary/20 shadow-xl group hover:border-primary/40 transition-all">
            <div className="size-14 rounded-xl bg-primary flex items-center justify-center text-white group-hover:scale-110 transition-transform">
              <span className="text-2xl font-black">{securityScore}%</span>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">{t('maturityLevels')}</p>
              <p className="text-xl font-black text-foreground">Score GRC Global</p>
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
          { title: t('openVulns'), value: vulns?.filter(v => v.status !== 'Corrigée').length.toString() || '0', sub: 'Failles à patcher', icon: ShieldAlert, trend: 'neutral', color: 'text-orange-500' },
          { title: t('auditReadiness'), value: evidenceCoverage > 70 ? 'Optimale' : 'Critique', sub: `Preuves: ${evidenceCoverage}%`, icon: FileCheck, trend: 'neutral', color: 'text-primary' },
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

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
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

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
              <CardHeader className="bg-accent/5 pb-4 border-b border-border/20">
                <CardTitle className="text-lg font-black flex items-center gap-2 uppercase tracking-widest">
                  <Target className="size-5 text-primary" />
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
                <CardTitle className="text-lg font-black flex items-center gap-2 uppercase tracking-widest text-primary">
                  <Grid3X3 className="size-5" />
                  {t('riskHeatmap')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-col gap-1 items-center justify-center h-[240px]">
                  <div className="grid grid-cols-5 gap-1.5 w-full max-w-[240px]">
                    {heatmapMatrix.map((impact) => 
                      heatmapCols.map((likelihood) => {
                        const count = riskCounts[`${likelihood}-${impact}`] || 0;
                        return (
                          <div 
                            key={`${likelihood}-${impact}`}
                            onClick={() => count > 0 && handleCellClick(likelihood, impact)}
                            className={cn(
                              "aspect-square rounded-md flex items-center justify-center text-[10px] font-black text-white transition-all cursor-pointer",
                              getHeatmapColor(likelihood, impact),
                              count === 0 && "opacity-20 grayscale"
                            )}
                          >
                            {count > 0 ? count : ''}
                          </div>
                        );
                      })
                    )}
                  </div>
                  <div className="flex justify-between w-full max-w-[240px] mt-2 px-1">
                    <span className="text-[8px] font-bold text-muted-foreground uppercase">Faible</span>
                    <span className="text-[8px] font-bold text-muted-foreground uppercase">Probabilité →</span>
                    <span className="text-[8px] font-bold text-muted-foreground uppercase">Haute</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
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
              ) : null}
            </CardContent>
          </Card>
          
          <ActivityFeed />
        </div>
      </div>
    </AppLayout>
  );
}

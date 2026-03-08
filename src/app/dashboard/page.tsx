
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
import { ShieldCheck, AlertCircle, FileCheck, Target, TrendingUp, ArrowUpRight, Grid3X3, Newspaper, Loader2, Zap, Flag, CheckCircle2, Circle, Calendar, ShieldAlert, Monitor, Server, Cpu, Globe, Database, Lock } from 'lucide-react';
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

  // Firestore Queries
  const incidentsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'incidents') : null, [firestore]);
  const controlsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'controls') : null, [firestore]);
  const risksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'risks') : null, [firestore]);
  const activeIncidentsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'incidents'), where('status', '!=', 'Résolu')) : null, [firestore]);
  const vulnsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'vulnerabilities') : null, [firestore]);
  const assetsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'assets') : null, [firestore]);
  const clausesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'compliance_clauses') : null, [firestore]);

  const { data: incidents } = useCollection(incidentsQuery);
  const { data: controls } = useCollection(controlsQuery);
  const { data: risks } = useCollection(risksQuery);
  const { data: activeIncidents } = useCollection(activeIncidentsQuery);
  const { data: vulns } = useCollection(vulnsQuery);
  const { data: assets } = useCollection(assetsQuery);
  const { data: clauses } = useCollection(clausesQuery);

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

  const securityScore = useMemo(() => {
    let score = complianceRate;
    if (activeIncidents && activeIncidents.length > 0) score -= (activeIncidents.length * 5);
    if (risks && risks.length > 0) score -= (risks.filter((r: any) => r.score >= 15).length * 3);
    return Math.max(0, Math.min(100, score));
  }, [complianceRate, activeIncidents, risks]);

  // Derive certification steps from clauses
  const certificationSteps = useMemo(() => {
    const getStatus = (clauseIds: string[]) => {
      const relevant = clauses?.filter((c: any) => clauseIds.includes(c.id)) || [];
      if (relevant.length === 0) return 'pending';
      if (relevant.every((c: any) => c.status === 'completed')) return 'completed';
      if (relevant.some((c: any) => c.status === 'in-progress' || c.status === 'completed')) return 'in-progress';
      return 'pending';
    };

    return [
      { label: "Contexte & Leadership", status: getStatus(['4', '5']) },
      { label: "Analyse des Risques", status: getStatus(['6']) },
      { label: "Support & Opérations", status: getStatus(['7', '8']) },
      { label: "Évaluation & Audit", status: getStatus(['9']) },
      { label: "Certification ISO", status: getStatus(['10']) },
    ];
  }, [clauses]);

  const heatmapMatrix = [5, 4, 3, 2, 1];
  const heatmapCols = [1, 2, 3, 4, 5];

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

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black tracking-tighter text-foreground">{t('welcome')}</h1>
          <p className="text-muted-foreground text-lg font-medium">Pilotage souverain de la certification et de la résilience cyber.</p>
        </div>
        <div className="flex items-center gap-4">
          <Card className="flex items-center gap-4 px-6 py-3 bg-primary/10 backdrop-blur rounded-2xl border-primary/20 shadow-xl">
            <div className="size-14 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/30">
              <span className="text-2xl font-black">{securityScore}%</span>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">{t('maturityLevels')}</p>
              <p className="text-xl font-black text-foreground">Score Global</p>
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
          { title: t('complianceOverview'), value: `${complianceRate}%`, sub: 'ISO 27002', icon: ShieldCheck, color: 'text-primary' },
          { title: t('activeIncidents'), value: activeIncidents?.length.toString() || '0', sub: 'Urgence de riposte', icon: AlertCircle, color: (activeIncidents?.length || 0) > 0 ? 'text-destructive' : 'text-emerald-500' },
          { title: t('openVulns'), value: vulns?.filter(v => v.status !== 'Corrigée').length.toString() || '0', sub: 'Failles identifiées', icon: ShieldAlert, color: 'text-orange-500' },
          { title: 'Santé Actifs', value: assets?.filter(a => a.status === 'Active').length || 0, sub: 'Surveillance Heartbeat', icon: Monitor, color: 'text-emerald-600' },
        ].map((item, idx) => (
          <Card key={idx} className="group hover:shadow-2xl transition-all bg-white/60 backdrop-blur border-border/40 rounded-[2.5rem] overflow-hidden relative">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
              <item.icon className="size-20" />
            </div>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground/60">{item.title}</CardTitle>
              <div className={cn("p-2 bg-accent/40 rounded-xl", item.color)}>
                <item.icon className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black tracking-tighter">{item.value}</div>
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mt-1">{item.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-2xl rounded-[2.5rem] overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8">
              <div className="flex flex-col items-end gap-1 opacity-20">
                <Globe className="size-12" />
                <span className="text-[8px] font-black uppercase tracking-widest">Souveraineté SN</span>
              </div>
            </div>
            <CardHeader className="p-8 border-b border-slate-800 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl font-black flex items-center gap-3 uppercase tracking-widest">
                  <Flag className="size-6 text-primary" />
                  Roadmap Certification ISO 27001
                </CardTitle>
                <CardDescription className="text-slate-500 mt-1 text-xs">Progression dynamique basée sur le Gap Analysis.</CardDescription>
              </div>
              <Badge className="bg-primary/20 text-primary border-primary/40 px-6 py-1.5 font-bold uppercase tracking-widest text-[10px]">
                Étape {certificationSteps.filter(s => s.status === 'completed').length} sur 5
              </Badge>
            </CardHeader>
            <CardContent className="p-10 overflow-x-auto">
              <div className="flex items-start justify-between min-w-[800px] relative">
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
                    <p className={cn("text-[10px] font-black uppercase tracking-widest text-center max-w-[100px]", 
                      step.status === 'completed' ? "text-emerald-400" : 
                      step.status === 'in-progress' ? "text-primary" : "text-slate-500"
                    )}>
                      {step.label}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
              <CardHeader className="bg-accent/5 pb-4 border-b border-border/20 flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-black flex items-center gap-2 uppercase tracking-widest">
                  <Calendar className="size-5 text-primary" />
                  Calendrier GRC
                </CardTitle>
                <Badge variant="outline" className="text-[8px] uppercase">{t('sovereignCloud')}</Badge>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                {[
                  { date: "15 Mai", label: "Revue des Accès", type: "Contrôle" },
                  { date: "22 Mai", label: "Audit Interne SMSI", type: "Audit" },
                  { date: "01 Juin", label: "Test Plan Continuité", type: "Test" },
                ].map((ev, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-2xl bg-accent/10 border border-transparent hover:border-primary/20 transition-all cursor-default">
                    <div className="bg-primary/10 text-primary p-2 rounded-xl text-center min-w-[50px]">
                      <div className="text-[10px] font-black uppercase">{ev.date.split(' ')[1]}</div>
                      <div className="text-sm font-black">{ev.date.split(' ')[0]}</div>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-foreground leading-none">{ev.label}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1 font-bold">{ev.type}</p>
                    </div>
                    <ArrowUpRight className="size-3 text-muted-foreground" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
              <CardHeader className="bg-accent/5 pb-4 border-b border-border/20">
                <CardTitle className="text-lg font-black flex items-center gap-2 uppercase tracking-widest text-primary">
                  <Grid3X3 className="size-5" />
                  {t('riskHeatmap')}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 flex items-center justify-center">
                <div className="grid grid-cols-5 gap-1 w-full max-w-[200px] aspect-square">
                  {heatmapMatrix.map((impact) => 
                    heatmapCols.map((likelihood) => {
                      const count = riskCounts[`${likelihood}-${impact}`] || 0;
                      return (
                        <div 
                          key={`${likelihood}-${impact}`} 
                          onClick={() => count > 0 && router.push(`/risks?likelihood=${likelihood}&impact=${impact}`)}
                          className={cn(
                            "rounded-sm flex items-center justify-center text-[10px] font-black text-white transition-transform", 
                            getHeatmapColor(likelihood, impact), 
                            count === 0 ? "opacity-20 cursor-default" : "cursor-pointer hover:scale-110"
                          )}
                        >
                          {count > 0 ? count : ''}
                        </div>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-xl rounded-[2.5rem] overflow-hidden border-l-4 border-l-emerald-500">
            <CardHeader className="bg-slate-950/50 pb-4 border-b border-slate-800 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-black flex items-center gap-2 uppercase tracking-widest text-emerald-500">
                <Newspaper className="size-4" />
                Threat Intel (Ctrl 5.7)
              </CardTitle>
              <Lock className="size-3 text-slate-600" />
            </CardHeader>
            <CardContent className="p-6">
              {intelLoading ? (
                <div className="flex flex-col items-center gap-2 py-4">
                  <Loader2 className="size-8 animate-spin text-emerald-500" />
                  <span className="text-[8px] font-black uppercase text-slate-500">Flux ANSSI-SN...</span>
                </div>
              ) : threatIntel ? (
                <div className="space-y-4">
                  {threatIntel.trendingThreats.slice(0, 2).map((threat, i) => (
                    <div key={i} className="p-4 bg-slate-950/40 border border-slate-800 rounded-2xl group hover:border-emerald-500/30 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-black text-slate-200 line-clamp-1">{threat.title}</span>
                        <Badge className={cn("text-[8px] font-black", threat.severity === 'Haute' ? 'bg-red-500' : 'bg-orange-500')}>{threat.severity}</Badge>
                      </div>
                      <p className="text-[10px] text-slate-400 line-clamp-2 italic leading-relaxed">{threat.description}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20 rounded-[2rem] overflow-hidden">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <Database className="size-6" />
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase text-primary leading-none">Données Localisées</h4>
                  <p className="text-[10px] text-muted-foreground mt-1">Hébergement Souverain (SN)</p>
                </div>
              </div>
              <ShieldCheck className="size-5 text-emerald-500" />
            </CardContent>
          </Card>

          <ActivityFeed />
        </div>
      </div>
    </AppLayout>
  );
}


"use client";

import React, { useMemo, useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Legend,
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { Download, TrendingUp, Filter, ShieldCheck, Target, BarChart3, Sparkles, Loader2, FileText, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { generateExecutiveReport, ExecutiveReportOutput } from '@/ai/flows/ai-executive-report';
import { useToast } from '@/hooks/use-toast';

export default function AnalyticsPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const firestore = useFirestore();
  const [reportLoading, setReportLoading] = useState(false);
  const [reportResult, setReportResult] = useState<ExecutiveReportOutput | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);

  const risksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'risks') : null, [firestore]);
  const incidentsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'incidents') : null, [firestore]);
  const controlsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'controls') : null, [firestore]);
  const vulnsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'vulnerabilities') : null, [firestore]);
  
  const { data: risks } = useCollection(risksQuery);
  const { data: incidents } = useCollection(incidentsQuery);
  const { data: controls } = useCollection(controlsQuery);
  const { data: vulns } = useCollection(vulnsQuery);

  const complianceRate = useMemo(() => {
    if (!controls || controls.length === 0) return 0;
    return Math.round((controls.filter((c: any) => c.status === 'Conforme').length / controls.length) * 100);
  }, [controls]);

  const securityScore = useMemo(() => {
    let score = complianceRate;
    if (incidents && incidents.filter(i => i.status !== 'Résolu').length > 0) score -= (incidents.filter(i => i.status !== 'Résolu').length * 5);
    if (risks && risks.length > 0) score -= (risks.filter((r: any) => r.score >= 15).length * 3);
    return Math.max(0, Math.min(100, score));
  }, [complianceRate, incidents, risks]);

  const handleGenerateExecutiveReport = async () => {
    setReportLoading(true);
    setIsReportOpen(true);
    try {
      const topRisks = risks?.sort((a, b) => b.score - a.score).slice(0, 3).map(r => r.scenario) || [];
      const result = await generateExecutiveReport({
        securityScore,
        complianceRate,
        activeIncidentsCount: incidents?.filter(i => i.status !== 'Résolu').length || 0,
        openVulnsCount: vulns?.filter(v => v.status !== 'Corrigée').length || 0,
        topRisks,
      });
      setReportResult(result);
      toast({ title: "Rapport CODIR généré", description: "La synthèse stratégique est prête." });
    } catch (e) {
      toast({ variant: "destructive", title: "Erreur IA", description: "Échec de la rédaction du rapport." });
      setIsReportOpen(false);
    } finally {
      setReportLoading(false);
    }
  };

  const maturityData = useMemo(() => {
    if (!controls) return [
      { subject: 'Organisationnel', A: 0, B: 100, fullMark: 100 },
      { subject: 'Humain', A: 0, B: 100, fullMark: 100 },
      { subject: 'Physique', A: 0, B: 100, fullMark: 100 },
      { subject: 'Technique', A: 0, B: 100, fullMark: 100 },
    ];

    const getScore = (prefix: string) => {
      const group = controls.filter((c: any) => c.controlId?.startsWith(prefix));
      if (group.length === 0) return 0;
      return Math.round((group.filter((c: any) => c.status === 'Conforme').length / group.length) * 100);
    };

    return [
      { subject: 'Organisationnel', A: getScore('5'), B: 100 },
      { subject: 'Humain', A: getScore('6'), B: 100 },
      { subject: 'Physique', A: getScore('7'), B: 100 },
      { subject: 'Technique', A: getScore('8'), B: 100 },
    ];
  }, [controls]);

  const complianceTrendData = [
    { month: 'Jan', iso: 65, nis2: 45 },
    { month: 'Fév', iso: 68, nis2: 48 },
    { month: 'Mar', iso: 72, nis2: 55 },
    { month: 'Avr', iso: 75, nis2: 58 },
    { month: 'Mai', iso: 78, nis2: 60 },
    { month: 'Juin', iso: 82, nis2: 65 },
  ];

  const riskPieData = risks ? [
    { name: 'Critique', value: risks.filter((r: any) => r.score >= 15).length, color: '#ef4444' },
    { name: 'Élevé', value: risks.filter((r: any) => r.score >= 10 && r.score < 15).length, color: '#f97316' },
    { name: 'Moyen', value: risks.filter((r: any) => r.score >= 5 && r.score < 10).length, color: '#eab308' },
    { name: 'Faible', value: risks.filter((r: any) => r.score < 5).length, color: '#22c55e' },
  ].filter(d => d.value > 0) : [];

  return (
    <AppLayout>
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('analytics')}</h1>
          <p className="text-muted-foreground">Analyses approfondies de maturité ISO 27001/2/5.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2 rounded-xl" onClick={handleGenerateExecutiveReport}>
            <Sparkles className="size-4 text-primary" />
            Synthèse CODIR (IA)
          </Button>
          <Button className="gap-2 rounded-xl shadow-lg shadow-primary/20">
            <Download className="size-4" />
            {t('downloadCSV')}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <Card className="lg:col-span-3 bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b bg-accent/5">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="size-5 text-primary" />
                {t('complianceEvolution')}
              </CardTitle>
              <CardDescription>Trajectoire de maturité sur le dernier semestre.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-[350px] pt-8">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={complianceTrendData}>
                <defs>
                  <linearGradient id="colorIso" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis unit="%" axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)' }} />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="iso" name="ISO 27001" stroke="hsl(var(--primary))" strokeWidth={4} fillOpacity={1} fill="url(#colorIso)" />
                <Area type="monotone" dataKey="nis2" name="NIS 2" stroke="#f97316" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
          <CardHeader className="border-b bg-accent/5">
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="size-5 text-primary" />
              {t('riskDistribution')}
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[350px] flex items-center justify-center p-6">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskPieData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={10} dataKey="value">
                  {riskPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '24px', border: 'none' }} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
          <CardHeader className="border-b bg-accent/5">
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="size-5 text-primary" />
              Radar de Maturité (ISO 27002)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[400px] pt-8">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={maturityData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fontWeight: 'bold' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} axisLine={false} tick={false} />
                <Radar name="Maturité Actuelle" dataKey="A" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.5} />
                <Radar name="Cible Certification" dataKey="B" stroke="hsl(var(--muted))" fill="transparent" strokeDasharray="5 5" />
                <Tooltip contentStyle={{ borderRadius: '24px', border: 'none' }} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
          <CardHeader className="border-b bg-accent/5">
            <CardTitle className="text-lg flex items-center gap-2 text-emerald-500">
              <ShieldCheck className="size-5" />
              Indicateurs de Pilotage (KPIs)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10">
                <span className="text-[10px] uppercase font-black text-primary tracking-[0.2em]">Taux de Conformité</span>
                <div className="text-3xl font-black mt-2">{complianceRate}%</div>
              </div>
              <div className="p-6 bg-orange-500/5 rounded-[2rem] border border-orange-500/10">
                <span className="text-[10px] uppercase font-black text-orange-600 tracking-[0.2em]">Risques Critiques</span>
                <div className="text-3xl font-black mt-2">{risks?.filter((r: any) => r.score >= 15).length || 0}</div>
              </div>
            </div>
            <div className="p-6 bg-slate-900 text-slate-100 rounded-[2rem]">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-4">Recommandation Stratégique</h4>
              <p className="text-xs italic text-slate-300">"Prioriser l'implémentation des contrôles du domaine Technique (8) pour augmenter le score de maturité global avant l'audit de surveillance."</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isReportOpen} onOpenChange={setIsReportOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
              <Briefcase className="size-6 text-primary" />
              Rapport de Synthèse CODIR (IA)
            </DialogTitle>
            <DialogDescription>Génération d'une analyse stratégique pour les décideurs.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-8">
            {reportLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="size-12 animate-spin text-primary" />
                <p className="text-xs font-black uppercase tracking-widest animate-pulse">Rédaction stratégique en cours...</p>
              </div>
            ) : reportResult ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10">
                  <h4 className="text-[10px] font-black uppercase text-primary mb-4 flex items-center gap-2">
                    <FileText className="size-4" /> Synthèse Exécutive
                  </h4>
                  <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">{reportResult.executiveSummary}</p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Recommandations</h4>
                    <div className="space-y-2">
                      {reportResult.strategicRecommendations.map((rec, i) => (
                        <div key={i} className="p-3 bg-white border border-border/40 rounded-xl text-xs font-medium">{rec}</div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Analyse de Tendance</h4>
                    <p className="text-xs italic text-muted-foreground bg-accent/5 p-4 rounded-xl">{reportResult.trendAnalysis}</p>
                  </div>
                </div>

                <div className="p-6 bg-slate-900 text-slate-100 rounded-2xl border border-slate-800">
                  <h4 className="text-[10px] font-black uppercase text-slate-500 mb-2">Besoins en Ressources</h4>
                  <p className="text-xs font-mono opacity-80 leading-relaxed">{reportResult.resourceNeeds}</p>
                </div>
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

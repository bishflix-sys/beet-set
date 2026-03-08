
"use client";

import React, { useMemo } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  LineChart, 
  Line, 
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
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { Download, Table as TableIcon, TrendingUp, Filter, ShieldCheck, Target, BarChart3, LayoutGrid } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

export default function AnalyticsPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();

  const risksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'risks') : null, [firestore]);
  const incidentsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'incidents') : null, [firestore]);
  const controlsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'controls') : null, [firestore]);
  
  const { data: risks } = useCollection(risksQuery);
  const { data: incidents } = useCollection(incidentsQuery);
  const { data: controls } = useCollection(controlsQuery);

  // Group controls by ISO 27002:2022 Domains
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
      { subject: 'Organisationnel (5)', A: getScore('5'), B: 100, fullMark: 100 },
      { subject: 'Humain (6)', A: getScore('6'), B: 100, fullMark: 100 },
      { subject: 'Physique (7)', A: getScore('7'), B: 100, fullMark: 100 },
      { subject: 'Technique (8)', A: getScore('8'), B: 100, fullMark: 100 },
    ];
  }, [controls]);

  const complianceTrendData = [
    { month: 'Jan', iso: 65, nis2: 45, cyfun: 70 },
    { month: 'Fév', iso: 68, nis2: 48, cyfun: 72 },
    { month: 'Mar', iso: 72, nis2: 55, cyfun: 75 },
    { month: 'Avr', iso: 75, nis2: 58, cyfun: 80 },
    { month: 'Mai', iso: 78, nis2: 60, cyfun: 85 },
    { month: 'Juin', iso: 82, nis2: 65, cyfun: 88 },
  ];

  const riskPieData = risks ? [
    { name: 'Critique', value: risks.filter((r: any) => r.score >= 15).length, color: '#ef4444' },
    { name: 'Élevé', value: risks.filter((r: any) => r.score >= 10 && r.score < 15).length, color: '#f97316' },
    { name: 'Moyen', value: risks.filter((r: any) => r.score >= 5 && r.score < 10).length, color: '#eab308' },
    { name: 'Faible', value: risks.filter((r: any) => r.score < 5).length, color: '#22c55e' },
  ].filter(d => d.value > 0) : [];

  const handleExportCSV = (data: any[], filename: string) => {
    if (!data || data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => JSON.stringify(row[header] || '')).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('analytics')}</h1>
          <p className="text-muted-foreground">Analyses approfondies de maturité ISO 27001/2/5.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2 rounded-xl">
            <Filter className="size-4" />
            {t('advancedFilters')}
          </Button>
          <Button 
            className="gap-2 rounded-xl shadow-lg shadow-primary/20"
            onClick={() => handleExportCSV(risks || [], 'export_beetset_risques')}
          >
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
            <div className="flex gap-2">
              <Badge variant="outline" className="text-[10px] font-bold bg-primary/5 uppercase tracking-tighter">ISO 27001</Badge>
              <Badge variant="outline" className="text-[10px] font-bold bg-orange-500/5 uppercase tracking-tighter text-orange-600 border-orange-200">NIS 2</Badge>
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
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)' }}
                />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="iso" name="ISO 27001" stroke="hsl(var(--primary))" strokeWidth={4} fillOpacity={1} fill="url(#colorIso)" />
                <Area type="monotone" dataKey="nis2" name="NIS 2" stroke="#f97316" strokeWidth={2} fillOpacity={0} />
                <Area type="monotone" dataKey="cyfun" name="Cyfun" stroke="#22c55e" strokeWidth={2} fillOpacity={0} />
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
            <CardDescription>Profil de risque résiduel.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px] flex items-center justify-center p-6">
            {riskPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={10}
                    dataKey="value"
                  >
                    {riskPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center opacity-40">
                <ShieldCheck className="size-12 mx-auto mb-2" />
                <p className="text-xs font-black uppercase tracking-widest italic">Aucun risque à afficher</p>
              </div>
            )}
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
            <CardDescription>Couverture réelle vs Cible par domaine technique.</CardDescription>
          </CardHeader>
          <CardContent className="h-[400px] pt-8">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={maturityData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fontWeight: 'bold', fill: 'hsl(var(--muted-foreground))' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} axisLine={false} tick={false} />
                <Radar
                  name="Maturité Actuelle"
                  dataKey="A"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.5}
                />
                <Radar
                  name="Cible Certification"
                  dataKey="B"
                  stroke="hsl(var(--muted))"
                  fill="transparent"
                  strokeDasharray="5 5"
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)' }}
                />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl rounded-[2.5rem] overflow-hidden">
          <CardHeader className="border-b bg-accent/5">
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldCheck className="size-5 text-emerald-500" />
              Indicateurs de Pilotage (KPIs)
            </CardTitle>
            <CardDescription>Métriques consolidées pour le comité de pilotage.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10 shadow-inner">
                <span className="text-[10px] uppercase font-black text-primary tracking-[0.2em]">Taux de Remédiation</span>
                <div className="text-3xl font-black mt-2">74.5%</div>
                <div className="w-full bg-primary/20 h-2 rounded-full mt-4">
                  <div className="bg-primary h-full rounded-full" style={{ width: '74.5%' }} />
                </div>
              </div>
              <div className="p-6 bg-orange-500/5 rounded-[2rem] border border-orange-500/10 shadow-inner">
                <span className="text-[10px] uppercase font-black text-orange-600 tracking-[0.2em]">Risques Inacceptables</span>
                <div className="text-3xl font-black mt-2">{risks?.filter((r: any) => r.score >= 15).length || 0}</div>
                <p className="text-[10px] font-bold text-muted-foreground mt-2 uppercase">Actions urgentes requises</p>
              </div>
              <div className="p-6 bg-emerald-500/5 rounded-[2rem] border border-emerald-500/10 shadow-inner">
                <span className="text-[10px] uppercase font-black text-emerald-600 tracking-[0.2em]">Fiabilité Preuves</span>
                <div className="text-3xl font-black mt-2">
                  {controls ? Math.round((controls.filter((c: any) => c.evidenceUrl).length / controls.length) * 100) : 0}%
                </div>
                <p className="text-[10px] font-bold text-muted-foreground mt-2 uppercase">Dossiers documentés</p>
              </div>
              <div className="p-6 bg-destructive/5 rounded-[2rem] border border-destructive/10 shadow-inner">
                <span className="text-[10px] uppercase font-black text-destructive tracking-[0.2em]">Force de Riposte</span>
                <div className="text-3xl font-black mt-2">Niv. 4</div>
                <p className="text-[10px] font-bold text-muted-foreground mt-2 uppercase">Capacité CSIRT activée</p>
              </div>
            </div>
            
            <div className="p-6 bg-slate-900 text-slate-100 rounded-[2rem] shadow-2xl">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-4">Recommandation Stratégique</h4>
              <p className="text-xs italic leading-relaxed text-slate-300">
                "La maturité du domaine 8 (Technologique) est inférieure à la cible de certification. Prioriser l'implémentation du contrôle 8.10 (Suppression des informations) pour réduire l'impact des fuites de données."
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="raw" className="w-full">
        <TabsList className="bg-white/60 backdrop-blur border border-border/40 p-1 h-14 rounded-2xl shadow-sm mb-6">
          <TabsTrigger value="raw" className="gap-2 rounded-xl px-8 h-12 data-[state=active]:shadow-lg">
            <TableIcon className="size-4" />
            {t('rawDataTable')}
          </TabsTrigger>
          <TabsTrigger value="export" className="gap-2 rounded-xl px-8 h-12 data-[state=active]:shadow-lg">
            <LayoutGrid className="size-4" />
            Vue Audit Trail
          </TabsTrigger>
        </TabsList>
        <TabsContent value="raw">
          <Card className="bg-white/60 backdrop-blur border-border/40 shadow-2xl rounded-[2.5rem] overflow-hidden">
            <CardHeader className="border-b bg-accent/5 p-8">
              <CardTitle>Registre des Risques Consolidé</CardTitle>
              <CardDescription>Vue d'audit pour la certification ISO 27001.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[500px] overflow-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-muted/50 sticky top-0 backdrop-blur z-10">
                    <tr className="border-b">
                      <th className="p-6 text-left font-black uppercase text-[10px] tracking-widest text-muted-foreground">Scénario de Risque</th>
                      <th className="p-6 text-left font-black uppercase text-[10px] tracking-widest text-muted-foreground">Menace</th>
                      <th className="p-6 text-center font-black uppercase text-[10px] tracking-widest text-muted-foreground">Score V x I</th>
                      <th className="p-6 text-left font-black uppercase text-[10px] tracking-widest text-muted-foreground">Stratégie</th>
                      <th className="p-6 text-left font-black uppercase text-[10px] tracking-widest text-muted-foreground">Actif Impacté</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {risks?.map((risk: any) => (
                      <tr key={risk.id} className="hover:bg-primary/5 transition-colors group">
                        <td className="p-6">
                          <p className="font-bold text-foreground group-hover:text-primary transition-colors">{risk.scenario}</p>
                        </td>
                        <td className="p-6 text-muted-foreground font-medium">{risk.threat}</td>
                        <td className="p-6 text-center">
                          <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black text-white shadow-lg ${risk.score >= 15 ? 'bg-red-500 shadow-red-500/20' : 'bg-blue-500 shadow-blue-500/20'}`}>
                            {risk.score}
                          </span>
                        </td>
                        <td className="p-6">
                          <Badge variant="outline" className="text-[10px] uppercase font-black border-primary/20 text-primary py-1 px-3">
                            {risk.treatment}
                          </Badge>
                        </td>
                        <td className="p-6 text-xs font-mono font-bold text-muted-foreground/60">{risk.assetName}</td>
                      </tr>
                    ))}
                    {(!risks || risks.length === 0) && (
                      <tr>
                        <td colSpan={5} className="p-32 text-center">
                          <div className="opacity-20 space-y-4">
                            <BarChart3 className="size-16 mx-auto" />
                            <p className="text-sm font-black uppercase tracking-[0.3em] italic">Aucune donnée disponible pour l'audit.</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}

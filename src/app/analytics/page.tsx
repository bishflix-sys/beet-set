
"use client";

import React from 'react';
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
  Bar
} from 'recharts';
import { Download, Table as TableIcon, TrendingUp, Filter, ShieldCheck, Target, BarChart3 } from 'lucide-react';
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

  // Data for Domain Maturity (ISO 27002 Domains)
  const domainData = [
    { name: 'Organisationnel', value: 85 },
    { name: 'Humain', value: 62 },
    { name: 'Physique', value: 91 },
    { name: 'Technologique', value: 54 },
  ];

  const complianceTrendData = [
    { month: 'Jan', iso: 65, nis2: 45, cyfun: 70 },
    { month: 'Feb', iso: 68, nis2: 48, cyfun: 72 },
    { month: 'Mar', iso: 72, nis2: 55, cyfun: 75 },
    { month: 'Apr', iso: 75, nis2: 58, cyfun: 80 },
    { month: 'May', iso: 78, nis2: 60, cyfun: 85 },
    { month: 'Jun', iso: 82, nis2: 65, cyfun: 88 },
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
          <p className="text-muted-foreground">Analyses approfondies pour Data Analysts et Responsables GRC.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2 rounded-xl">
            <Filter className="size-4" />
            Filtres avancés
          </Button>
          <Button 
            className="gap-2 rounded-xl"
            onClick={() => handleExportCSV(risks || [], 'export_risques')}
          >
            <Download className="size-4" />
            {t('downloadCSV')}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <Card className="lg:col-span-3 bg-white/60 backdrop-blur border-border/40 shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUp className="size-5 text-primary" />
                {t('complianceEvolution')}
              </CardTitle>
              <CardDescription>Suivi semestriel de la maturité globale.</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="text-[10px] bg-primary/5">ISO 27001</Badge>
              <Badge variant="outline" className="text-[10px] bg-orange-500/5">NIS 2</Badge>
            </div>
          </CardHeader>
          <CardContent className="h-[350px] pt-4">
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
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="iso" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorIso)" />
                <Area type="monotone" dataKey="nis2" stroke="#f97316" strokeWidth={2} fillOpacity={0} />
                <Area type="monotone" dataKey="cyfun" stroke="#22c55e" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="size-5 text-primary" />
              {t('riskDistribution')}
            </CardTitle>
            <CardDescription>Répartition par criticité.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px] flex items-center justify-center">
            {riskPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {riskPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted-foreground italic">Pas de données.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="size-5 text-primary" />
              Maturité par Domaine ISO 27002
            </CardTitle>
            <CardDescription>Couverture des contrôles par catégorie.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={domainData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                <XAxis type="number" unit="%" axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--accent))' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldCheck className="size-5 text-emerald-500" />
              Reporting Exécutif (KPIs)
            </CardTitle>
            <CardDescription>Indicateurs clés pour la direction.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                <span className="text-[10px] uppercase font-bold text-primary tracking-widest">Taux de Remédiation</span>
                <div className="text-2xl font-bold mt-1">74.5%</div>
                <div className="w-full bg-primary/20 h-1.5 rounded-full mt-2">
                  <div className="bg-primary h-full rounded-full" style={{ width: '74.5%' }} />
                </div>
              </div>
              <div className="p-4 bg-orange-500/5 rounded-2xl border border-orange-500/10">
                <span className="text-[10px] uppercase font-bold text-orange-600 tracking-widest">Risques à Traiter</span>
                <div className="text-2xl font-bold mt-1">{risks?.filter((r: any) => r.treatment === 'Atténuer').length || 0}</div>
                <p className="text-[10px] text-muted-foreground mt-2">Actions de réduction d'impact en attente.</p>
              </div>
              <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
                <span className="text-[10px] uppercase font-bold text-emerald-600 tracking-widest">Couverture Preuves</span>
                <div className="text-2xl font-bold mt-1">
                  {controls ? Math.round((controls.filter((c: any) => c.evidenceUrl).length / controls.length) * 100) : 0}%
                </div>
                <p className="text-[10px] text-muted-foreground mt-2">Dossiers de conformité documentés.</p>
              </div>
              <div className="p-4 bg-destructive/5 rounded-2xl border border-destructive/10">
                <span className="text-[10px] uppercase font-bold text-destructive tracking-widest">Incidents Critique</span>
                <div className="text-2xl font-bold mt-1">
                  {incidents?.filter((i: any) => i.severity === 'Critique').length || 0}
                </div>
                <p className="text-[10px] text-muted-foreground mt-2">Événements exigeant une réponse immédiate.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="raw" className="w-full">
        <TabsList className="bg-white/60 backdrop-blur border border-border/40 p-1 h-12 rounded-2xl shadow-sm">
          <TabsTrigger value="raw" className="gap-2 rounded-xl px-6">
            <TableIcon className="size-4" />
            {t('rawDataTable')}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="raw" className="mt-4">
          <Card className="bg-white/60 backdrop-blur border-border/40 shadow-xl overflow-hidden">
            <CardHeader className="border-b bg-accent/5">
              <CardTitle>Données de Risques Consolider</CardTitle>
              <CardDescription>Vue brute pour analyse approfondie et audit de certification.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="max-h-[400px] overflow-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-muted/50 sticky top-0 backdrop-blur">
                    <tr className="border-b">
                      <th className="p-4 text-left font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Scénario</th>
                      <th className="p-4 text-left font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Menace</th>
                      <th className="p-4 text-center font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Score</th>
                      <th className="p-4 text-left font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Traitement</th>
                      <th className="p-4 text-left font-bold uppercase text-[10px] tracking-widest text-muted-foreground">Actif lié</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {risks?.map((risk: any) => (
                      <tr key={risk.id} className="hover:bg-accent/10 transition-colors">
                        <td className="p-4 font-semibold text-foreground">{risk.scenario}</td>
                        <td className="p-4 text-muted-foreground">{risk.threat}</td>
                        <td className="p-4 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-black text-white ${risk.score >= 15 ? 'bg-red-500 shadow-lg shadow-red-500/20' : 'bg-blue-500 shadow-lg shadow-blue-500/20'}`}>
                            {risk.score}
                          </span>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className="text-[10px] uppercase font-bold border-primary/20 text-primary">
                            {risk.treatment}
                          </Badge>
                        </td>
                        <td className="p-4 text-xs font-mono text-muted-foreground">{risk.assetName}</td>
                      </tr>
                    ))}
                    {(!risks || risks.length === 0) && (
                      <tr>
                        <td colSpan={5} className="p-20 text-center italic text-muted-foreground">Aucune donnée disponible.</td>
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

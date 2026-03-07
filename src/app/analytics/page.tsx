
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
  Area
} from 'recharts';
import { Download, Table as TableIcon, TrendingUp, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AnalyticsPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();

  const risksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'risks') : null, [firestore]);
  const incidentsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'incidents') : null, [firestore]);
  const { data: risks } = useCollection(risksQuery);
  const { data: incidents } = useCollection(incidentsQuery);

  // Data for Charts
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
          <p className="text-muted-foreground">Analyses approfondies et exports de données GRC.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Filter className="size-4" />
            Filtres avancés
          </Button>
          <Button 
            className="gap-2"
            onClick={() => handleExportCSV(risks || [], 'export_risques')}
          >
            <Download className="size-4" />
            {t('downloadCSV')}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="size-5 text-primary" />
              {t('complianceEvolution')}
            </CardTitle>
            <CardDescription>Suivi semestriel de la maturité par référentiel.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] pt-4">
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
                <Legend />
                <Area type="monotone" dataKey="iso" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorIso)" />
                <Area type="monotone" dataKey="nis2" stroke="#f97316" fillOpacity={0} />
                <Area type="monotone" dataKey="cyfun" stroke="#22c55e" fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('riskDistribution')}</CardTitle>
            <CardDescription>Répartition par niveau de criticité.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            {riskPieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {riskPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted-foreground italic">Pas de données de risque.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="raw" className="w-full">
        <TabsList>
          <TabsTrigger value="raw" className="gap-2">
            <TableIcon className="size-4" />
            {t('rawDataTable')}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="raw">
          <Card>
            <CardHeader>
              <CardTitle>Données de Risques Consolider</CardTitle>
              <CardDescription>Vue brute pour analyse approfondie.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="max-h-[400px] overflow-auto border rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-muted sticky top-0">
                    <tr>
                      <th className="p-3 text-left">Scénario</th>
                      <th className="p-3 text-left">Menace</th>
                      <th className="p-3 text-center">Score</th>
                      <th className="p-3 text-left">Traitement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {risks?.map((risk: any) => (
                      <tr key={risk.id} className="hover:bg-accent/5">
                        <td className="p-3 font-medium">{risk.scenario}</td>
                        <td className="p-3">{risk.threat}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold text-white ${risk.score >= 15 ? 'bg-red-500' : 'bg-blue-500'}`}>
                            {risk.score}
                          </span>
                        </td>
                        <td className="p-3">{risk.treatment}</td>
                      </tr>
                    ))}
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

"use client";

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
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
  PieChart,
  Pie
} from 'recharts';
import { Shield, AlertCircle, FileCheck, Target, TrendingUp, ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const { t } = useLanguage();
  const firestore = useFirestore();

  // Requêtes mémoïsées pour la performance
  const incidentsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'incidents') : null, [firestore]);
  const controlsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'controls') : null, [firestore]);
  const risksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'risks') : null, [firestore]);

  const { data: incidents } = useCollection(incidentsQuery);
  const { data: controls } = useCollection(controlsQuery);
  const { data: risks } = useCollection(risksQuery);

  const activeIncidentsCount = incidents?.filter(i => i.status !== 'Résolu').length || 0;
  const complianceRate = controls ? Math.round((controls.filter(c => c.status === 'Conforme').length / controls.length) * 100) || 0 : 75;

  const frameworkData = [
    { name: 'ISO 27002', value: complianceRate, color: 'hsl(var(--primary))' },
    { name: 'NIS2', value: 62, color: 'hsl(var(--primary) / 0.6)' },
    { name: 'Cyfun', value: 88, color: 'hsl(var(--primary) / 0.8)' },
  ];

  const maturityData = [
    { name: 'Niveau 1', value: 10 },
    { name: 'Niveau 2', value: 25 },
    { name: 'Niveau 3', value: 45 },
    { name: 'Niveau 4', value: 15 },
    { name: 'Niveau 5', value: 5 },
  ];

  const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];

  return (
    <AppLayout>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">{t('welcome')}</h1>
          <p className="text-muted-foreground text-lg">Voici l'état actuel de votre conformité et de votre sécurité.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="px-3 py-1 bg-white shadow-sm border-border/40 font-medium text-xs">
            Audit en temps réel
          </Badge>
          <Button size="sm" className="gap-2 shadow-lg shadow-primary/20 rounded-xl">
            <ArrowUpRight className="size-4" />
            Rapport complet
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { title: t('complianceOverview'), value: `${complianceRate}%`, sub: '+2% vs mois dernier', icon: Shield, trend: 'up' },
          { title: t('activeIncidents'), value: activeIncidentsCount.toString(), sub: 'Nécessitant attention', icon: AlertCircle, trend: activeIncidentsCount > 0 ? 'down' : 'up', color: activeIncidentsCount > 0 ? 'text-destructive' : 'text-emerald-500' },
          { title: t('auditReadiness'), value: 'Élevée', sub: `${controls?.length || 0} contrôles suivis`, icon: FileCheck, trend: 'neutral', color: 'text-primary' },
          { title: t('maturityLevels'), value: 'Niv. 3', sub: 'Objectif Niveau 4 (T4)', icon: Target, trend: 'up' },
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

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 bg-white/60 backdrop-blur border-border/40 shadow-xl overflow-hidden">
          <CardHeader className="border-b border-border/40 bg-accent/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-bold">{t('complianceOverview')}</CardTitle>
                <CardDescription className="text-xs font-medium">{t('complianceDescription')}</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-xs font-bold h-8">Détails</Button>
            </div>
          </CardHeader>
          <CardContent className="pt-8 h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={frameworkData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fontWeight: 500, fill: 'hsl(var(--muted-foreground))' }} 
                />
                <YAxis 
                  unit="%" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} 
                />
                <Tooltip 
                  cursor={{ fill: 'hsl(var(--accent))' }}
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', 
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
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
        
        <Card className="col-span-3 bg-white/60 backdrop-blur border-border/40 shadow-xl overflow-hidden relative">
          <CardHeader className="border-b border-border/40 bg-accent/10">
            <CardTitle className="text-lg font-bold">{t('maturityLevels')}</CardTitle>
            <CardDescription className="text-xs font-medium">{t('maturityDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px] flex items-center justify-center pt-8">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={maturityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {maturityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center flex flex-col pointer-events-none">
              <span className="text-3xl font-bold tracking-tighter">72%</span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Global</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
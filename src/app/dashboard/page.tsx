
"use client";

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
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
import { Shield, AlertCircle, FileCheck, Target } from 'lucide-react';

export default function DashboardPage() {
  const { t } = useLanguage();

  const frameworkData = [
    { name: 'ISO 27002', value: 75, color: 'hsl(var(--chart-1))' },
    { name: 'NIS2', value: 62, color: 'hsl(var(--chart-2))' },
    { name: 'Cyfun', value: 88, color: 'hsl(var(--chart-3))' },
  ];

  const maturityData = [
    { name: 'Level 1', value: 10 },
    { name: 'Level 2', value: 25 },
    { name: 'Level 3', value: 45 },
    { name: 'Level 4', value: 15 },
    { name: 'Level 5', value: 5 },
  ];

  const COLORS = ['#36367D', '#4799EB', '#7C3AED', '#EC4899', '#10B981'];

  return (
    <AppLayout>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('complianceOverview')}</CardTitle>
            <Shield className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">78%</div>
            <p className="text-xs text-muted-foreground">+2% from last month</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('activeIncidents')}</CardTitle>
            <AlertCircle className="size-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4</div>
            <p className="text-xs text-muted-foreground">2 urgent, 2 pending</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('auditReadiness')}</CardTitle>
            <FileCheck className="size-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">High</div>
            <p className="text-xs text-muted-foreground">85% documentation ready</p>
          </CardContent>
        </Card>
        <Card className="hover:shadow-md transition-shadow bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t('maturityLevels')}</CardTitle>
            <Target className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Level 3</div>
            <p className="text-xs text-muted-foreground">Aiming for Level 4 by Q4</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 bg-card/50">
          <CardHeader>
            <CardTitle>{t('complianceOverview')}</CardTitle>
            <CardDescription>Current status across main security frameworks</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={frameworkData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis unit="%" />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {frameworkData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <Card className="col-span-3 bg-card/50">
          <CardHeader>
            <CardTitle>{t('maturityLevels')}</CardTitle>
            <CardDescription>Distribution of security maturity across departments</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={maturityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {maturityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}

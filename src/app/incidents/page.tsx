
"use client";

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Zap, Plus, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

const MOCK_INCIDENTS = [
  { id: 'INC-2024-001', date: '2024-03-12', title: 'DDoS Attack on Web Portal', severity: 'Critical', status: 'Ongoing', reportedBy: 'Ops Center' },
  { id: 'INC-2024-002', date: '2024-03-10', title: 'Lost encrypted laptop', severity: 'Medium', status: 'Resolved', reportedBy: 'Sales Rep' },
  { id: 'INC-2024-003', date: '2024-03-08', title: 'Suspicious login from Russia', severity: 'High', status: 'In Analysis', reportedBy: 'Automated Alert' },
];

export default function IncidentsPage() {
  const { t } = useLanguage();

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('incidents')}</h1>
          <p className="text-muted-foreground">Log, track, and manage security incidents for regulatory reporting.</p>
        </div>
        <Button className="gap-2 bg-destructive hover:bg-destructive/90 text-white">
          <Plus className="size-4" />
          {t('newIncident')}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-destructive/5 border-destructive/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertCircle className="size-4 text-destructive" />
              Critical / High
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">2</div>
            <p className="text-xs text-muted-foreground">Requiring immediate NIS2 notification</p>
          </CardContent>
        </Card>
        <Card className="bg-accent/5 border-accent/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="size-4 text-accent" />
              Average Resolution Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">4.2h</div>
            <p className="text-xs text-muted-foreground">-15% from last month</p>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-600" />
              Closed this Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">Post-incident reports completed</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('reportedIncidents')}</CardTitle>
          <CardDescription>History of security events and resolution status.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Incident ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_INCIDENTS.map((inc) => (
                <TableRow key={inc.id}>
                  <TableCell className="font-mono text-xs font-bold">{inc.id}</TableCell>
                  <TableCell className="text-sm">{inc.date}</TableCell>
                  <TableCell className="font-medium">{inc.title}</TableCell>
                  <TableCell>
                    <Badge variant={inc.severity === 'Critical' ? 'destructive' : inc.severity === 'High' ? 'default' : 'secondary'}>
                      {inc.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className={`size-2 rounded-full ${inc.status === 'Ongoing' ? 'bg-red-500 animate-pulse' : inc.status === 'Resolved' ? 'bg-emerald-500' : 'bg-blue-500'}`} />
                      <span className="text-sm">{inc.status}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="link" size="sm">View Details</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppLayout>
  );
}

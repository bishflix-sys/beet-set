
"use client";

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Database, Server, UserCheck, AlertTriangle } from 'lucide-react';

const MOCK_ASSETS = [
  { id: '1', name: 'ERP Database', type: 'Data', criticality: 'High', owner: 'IT Dept' },
  { id: '2', name: 'Cloud Server (Azure)', type: 'Infrastructure', criticality: 'Critical', owner: 'Infrastructure' },
  { id: '3', name: 'Customer PII', type: 'Data', criticality: 'High', owner: 'Legal' },
  { id: '4', name: 'External Suppliers Portal', type: 'System', criticality: 'Medium', owner: 'Procurement' },
];

const MOCK_RISKS = [
  { id: '1', scenario: 'Data breach of Customer PII', threat: 'Cyber Attack', likelihood: 2, impact: 4, score: 8, treatment: 'Mitigate' },
  { id: '2', scenario: 'Loss of ERP connectivity', threat: 'Hardware Failure', likelihood: 1, impact: 5, score: 5, treatment: 'Accept' },
  { id: '3', scenario: 'Social engineering on staff', threat: 'Insider/External', likelihood: 3, impact: 3, score: 9, treatment: 'Transfer' },
];

export default function RisksPage() {
  const { t } = useLanguage();

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('risks')}</h1>
          <p className="text-muted-foreground">Inventory assets and conduct structured risk assessments.</p>
        </div>
      </div>

      <Tabs defaultValue="assets" className="w-full">
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="assets" className="gap-2">
            <Database className="size-4" />
            {t('assetInventory')}
          </TabsTrigger>
          <TabsTrigger value="risks" className="gap-2">
            <AlertTriangle className="size-4" />
            {t('riskAssessment')}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="assets" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Business Assets</CardTitle>
                <CardDescription>List of critical data, systems, and hardware.</CardDescription>
              </div>
              <Button size="sm" className="gap-2">
                <Plus className="size-4" />
                Add Asset
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Criticality</TableHead>
                    <TableHead>Owner</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_ASSETS.map((asset) => (
                    <TableRow key={asset.id}>
                      <TableCell className="font-medium">{asset.name}</TableCell>
                      <TableCell>{asset.type}</TableCell>
                      <TableCell>
                        <Badge variant={asset.criticality === 'Critical' ? 'destructive' : 'secondary'}>
                          {asset.criticality}
                        </Badge>
                      </TableCell>
                      <TableCell>{asset.owner}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="risks" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Risk Registry</CardTitle>
                <CardDescription>Evaluated risks based on ISO 27005 methodology.</CardDescription>
              </div>
              <Button size="sm" className="gap-2">
                <Plus className="size-4" />
                Assess Risk
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Scenario</TableHead>
                    <TableHead>Threat</TableHead>
                    <TableHead>L x I</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Treatment</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_RISKS.map((risk) => (
                    <TableRow key={risk.id}>
                      <TableCell className="font-medium">{risk.scenario}</TableCell>
                      <TableCell>{risk.threat}</TableCell>
                      <TableCell className="text-sm font-mono">{risk.likelihood} x {risk.impact}</TableCell>
                      <TableCell>
                        <div className={`size-8 rounded-full flex items-center justify-center font-bold text-white ${risk.score > 7 ? 'bg-destructive' : 'bg-orange-400'}`}>
                          {risk.score}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{risk.treatment}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}

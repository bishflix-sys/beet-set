
"use client";

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Database, AlertTriangle } from 'lucide-react';

const MOCK_ASSETS = [
  { id: '1', name: 'Base de données ERP', type: 'Données', criticality: 'Élevée', owner: 'DSI' },
  { id: '2', name: 'Serveur Cloud (Azure)', type: 'Infrastructure', criticality: 'Critique', owner: 'Infrastructure' },
  { id: '3', name: 'Données Clients PII', type: 'Données', criticality: 'Élevée', owner: 'Juridique' },
  { id: '4', name: 'Portail Fournisseurs', type: 'Système', criticality: 'Moyenne', owner: 'Achats' },
];

const MOCK_RISKS = [
  { id: '1', scenario: 'Violation des données clients PII', threat: 'Cyberattaque', likelihood: 2, impact: 4, score: 8, treatment: 'Atténuer' },
  { id: '2', scenario: 'Perte de connectivité ERP', threat: 'Panne matérielle', likelihood: 1, impact: 5, score: 5, treatment: 'Accepter' },
  { id: '3', scenario: 'Ingénierie sociale sur le personnel', threat: 'Interne/Externe', likelihood: 3, impact: 3, score: 9, treatment: 'Transférer' },
];

export default function RisksPage() {
  const { t } = useLanguage();

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('risks')}</h1>
          <p className="text-muted-foreground">{t('riskInventoryDescription')}</p>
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
                <CardTitle>{t('businessAssets')}</CardTitle>
                <CardDescription>{t('assetDescription')}</CardDescription>
              </div>
              <Button size="sm" className="gap-2">
                <Plus className="size-4" />
                {t('addAsset')}
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nom</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Criticité</TableHead>
                    <TableHead>Propriétaire</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MOCK_ASSETS.map((asset) => (
                    <TableRow key={asset.id}>
                      <TableCell className="font-medium">{asset.name}</TableCell>
                      <TableCell>{asset.type}</TableCell>
                      <TableCell>
                        <Badge variant={asset.criticality === 'Critique' ? 'destructive' : 'secondary'}>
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
                <CardTitle>{t('riskRegistry')}</CardTitle>
                <CardDescription>{t('riskMethodology')}</CardDescription>
              </div>
              <Button size="sm" className="gap-2">
                <Plus className="size-4" />
                {t('assessRisk')}
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('scenario')}</TableHead>
                    <TableHead>{t('threat')}</TableHead>
                    <TableHead>V x I</TableHead>
                    <TableHead>{t('score')}</TableHead>
                    <TableHead>{t('treatment')}</TableHead>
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

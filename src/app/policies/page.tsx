
"use client";

import React from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { FileText, Download, Edit2, UploadCloud, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

const MOCK_POLICIES = [
  { id: '1', title: 'Politique de Sécurité du SI (PSSI)', version: 'v2.1', status: 'Approuvé', lastReview: '2024-01-15' },
  { id: '2', title: 'Procédure de Contrôle d\'Accès', version: 'v1.4', status: 'En révision', lastReview: '2024-02-10' },
  { id: '3', title: 'Plan de Gestion des Incidents', version: 'v3.0', status: 'Approuvé', lastReview: '2023-11-20' },
  { id: '4', title: 'Plan de Continuité d\'Activité (PCA)', version: 'v1.0', status: 'Brouillon', lastReview: 'N/A' },
  { id: '5', title: 'Annexe Sécurité Fournisseurs', version: 'v2.0', status: 'Approuvé', lastReview: '2024-03-01' },
];

export default function PoliciesPage() {
  const { t } = useLanguage();

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('policies')}</h1>
          <p className="text-muted-foreground">{t('policyRepositoryDescription')}</p>
        </div>
        <Button className="gap-2">
          <UploadCloud className="size-4" />
          {t('uploadNewVersion')}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder={t('searchPolicies')} className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('documentTitle')}</TableHead>
                <TableHead>{t('version')}</TableHead>
                <TableHead>{t('status')}</TableHead>
                <TableHead>{t('lastReview')}</TableHead>
                <TableHead className="text-right">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_POLICIES.map((policy) => (
                <TableRow key={policy.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <FileText className="size-4 text-muted-foreground" />
                    {policy.title}
                  </TableCell>
                  <TableCell className="font-mono text-sm">{policy.version}</TableCell>
                  <TableCell>
                    <Badge variant={
                      policy.status === 'Approuvé' ? 'default' : 
                      policy.status === 'En révision' ? 'secondary' : 'outline'
                    }>
                      {policy.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{policy.lastReview}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" className="size-8">
                      <Download className="size-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="size-8">
                      <Edit2 className="size-4" />
                    </Button>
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

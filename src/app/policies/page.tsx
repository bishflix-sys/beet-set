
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
  { id: '1', title: 'Information Security Policy (PSSI)', version: 'v2.1', status: 'Approved', lastReview: '2024-01-15' },
  { id: '2', title: 'Access Control Procedure', version: 'v1.4', status: 'In Review', lastReview: '2024-02-10' },
  { id: '3', title: 'Incident Management Plan', version: 'v3.0', status: 'Approved', lastReview: '2023-11-20' },
  { id: '4', title: 'Business Continuity Plan (BCP)', version: 'v1.0', status: 'Draft', lastReview: 'N/A' },
  { id: '5', title: 'Supplier Security Annex', version: 'v2.0', status: 'Approved', lastReview: '2024-03-01' },
];

export default function PoliciesPage() {
  const { t } = useLanguage();

  return (
    <AppLayout>
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('policies')}</h1>
          <p className="text-muted-foreground">Centralized repository for governance documents and evidence.</p>
        </div>
        <Button className="gap-2">
          <UploadCloud className="size-4" />
          Upload New Version
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder="Search policies or evidence files..." className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document Title</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Review</TableHead>
                <TableHead className="text-right">Actions</TableHead>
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
                      policy.status === 'Approved' ? 'default' : 
                      policy.status === 'In Review' ? 'secondary' : 'outline'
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

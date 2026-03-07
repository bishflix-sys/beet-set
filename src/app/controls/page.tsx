
"use client";

import React, { useState } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { useLanguage } from '@/components/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Plus, Search } from 'lucide-react';
import { suggestControlMappings, SuggestControlMappingsOutput } from '@/ai/flows/ai-control-mapping';
import { useToast } from '@/hooks/use-toast';

const MOCK_CONTROLS = [
  { id: '1', framework: 'ISO 27002', controlId: '5.1', description: 'Policies for information security' },
  { id: '2', framework: 'NIS2', controlId: 'Art. 21 (2a)', description: 'Risk analysis and information system security policies' },
  { id: '3', framework: 'Cyfun', controlId: 'C.1.1', description: 'Définition d\'une politique de sécurité' },
  { id: '4', framework: 'ISO 27002', controlId: '5.15', description: 'Access control' },
  { id: '5', framework: 'NIS2', controlId: 'Art. 21 (2b)', description: 'Incident handling' },
];

export default function ControlsPage() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [mappings, setMappings] = useState<SuggestControlMappingsOutput | null>(null);

  const handleSuggestMappings = async () => {
    setLoading(true);
    try {
      const input = {
        controls: MOCK_CONTROLS.map(c => ({
          framework: c.framework as any,
          controlId: c.controlId,
          description: c.description
        }))
      };
      const result = await suggestControlMappings(input);
      setMappings(result);
      toast({
        title: "Mappings Suggested",
        description: `Successfully identified ${result.mappings.length} cross-references.`
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "AI Analysis Failed",
        description: "There was an error connecting to the AI service."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-headline font-bold text-primary">{t('controls')}</h1>
          <p className="text-muted-foreground">Manage and cross-reference your framework controls.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSuggestMappings} disabled={loading} className="gap-2">
            <Sparkles className="size-4" />
            {loading ? 'Analyzing...' : t('suggestMappings')}
          </Button>
          <Button className="gap-2">
            <Plus className="size-4" />
            Add Control
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder="Filter controls..." className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('framework')}</TableHead>
                <TableHead>ID</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_CONTROLS.map((control) => (
                <TableRow key={control.id}>
                  <TableCell>
                    <Badge variant="outline">{control.framework}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm font-semibold">{control.controlId}</TableCell>
                  <TableCell>{control.description}</TableCell>
                  <TableCell>
                    <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Compliant</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {mappings && (
        <Card className="border-accent/20 bg-accent/5">
          <CardHeader>
            <CardTitle className="text-accent flex items-center gap-2">
              <Sparkles className="size-5" />
              AI-Suggested Mappings
            </CardTitle>
            <CardDescription>
              Cross-references identified based on functional equivalence.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {mappings.mappings.map((mapping, idx) => (
              <div key={idx} className="p-4 bg-card rounded-lg border border-border/50 shadow-sm flex flex-col gap-2">
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">{mapping.control1.framework} {mapping.control1.controlId}</Badge>
                  <span className="text-muted-foreground">↔</span>
                  <Badge variant="secondary">{mapping.control2.framework} {mapping.control2.controlId}</Badge>
                </div>
                <p className="text-sm italic text-muted-foreground">{mapping.reasoning}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </AppLayout>
  );
}

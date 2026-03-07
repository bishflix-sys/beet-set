'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, X, ChevronRight, Minimize2, Maximize2, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '@/components/LanguageContext';
import { useFirestore, useAuth } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';

interface TerminalLine {
  type: 'input' | 'output' | 'error' | 'alert';
  text: string;
}

const DEMO_CONTROLS = [
  { framework: 'ISO 27002', controlId: '5.1', description: 'Politiques de sécurité de l\'information', status: 'Conforme' },
  { framework: 'ISO 27002', controlId: '5.7', description: 'Renseignements sur les menaces', status: 'En cours' },
  { framework: 'ISO 27002', controlId: '5.15', description: 'Contrôle d\'accès', status: 'Non conforme' },
  { framework: 'ISO 27002', controlId: '8.10', description: 'Suppression des informations', status: 'Conforme' },
  { framework: 'ISO 27002', controlId: '8.24', description: 'Utilisation de services de cryptographie', status: 'N/A' },
];

export function GrcTerminal() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  const { auth } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<TerminalLine[]>([
    { type: 'output', text: 'beet set GRC OS v1.2.0 (Cyber-Defense Edition)' },
    { type: 'output', text: 'Connecté au terminal sécurisé. Tapez /help pour les commandes de riposte.' }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const logActivity = async (action: string, details: string, type: 'info' | 'warning' | 'error' = 'info') => {
    if (!firestore || !auth?.currentUser) return;
    addDoc(collection(firestore, 'activities'), {
      userId: auth.currentUser.uid,
      userEmail: auth.currentUser.email,
      action,
      details,
      timestamp: serverTimestamp(),
      type
    });
  };

  const handleCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const cmd = input.trim();
    const newLines: TerminalLine[] = [...history, { type: 'input', text: cmd }];
    
    if (cmd.startsWith('/help')) {
      newLines.push({ type: 'output', text: 'Commandes : /help, /status, /clear, /incident [titre], /riposte, /seed' });
    } else if (cmd.startsWith('/status')) {
      newLines.push({ type: 'output', text: 'Système opérationnel. Surveillance active.' });
    } else if (cmd.startsWith('/riposte')) {
      newLines.push({ type: 'alert', text: 'ALERTE : Protocole de riposte sévère engagé.' });
      newLines.push({ type: 'output', text: 'Isolant les segments réseaux critiques...' });
      newLines.push({ type: 'output', text: 'Réinitialisation des clés de session...' });
      newLines.push({ type: 'output', text: 'TERMINÉ : Menace contenue à 95%. Rapport IA en attente dans le menu Incidents.' });
      logActivity('Riposte Critique', 'Protocole de confinement exécuté via terminal.', 'error');
    } else if (cmd.startsWith('/clear')) {
      setHistory([]);
      setInput('');
      return;
    } else if (cmd.startsWith('/seed')) {
      if (firestore) {
        newLines.push({ type: 'output', text: 'Importation des contrôles ISO 27002...' });
        for (const ctrl of DEMO_CONTROLS) {
          addDoc(collection(firestore, 'controls'), {
            ...ctrl,
            lastUpdated: new Date().toISOString()
          });
        }
        newLines.push({ type: 'output', text: 'Success: Catalogue ISO injecté.' });
        logActivity('Seeding Base', 'Importation initiale du catalogue.');
      }
    } else if (cmd.startsWith('/incident')) {
      const title = cmd.replace('/incident', '').trim() || 'Incident via Terminal';
      if (firestore) {
        addDoc(collection(firestore, 'incidents'), {
          title,
          date: new Date().toISOString().split('T')[0],
          severity: 'Critique',
          status: 'En cours',
          reportedBy: auth?.currentUser?.email || 'Terminal',
          description: 'Déclaré via ligne de commande.',
          createdAt: serverTimestamp()
        });
        newLines.push({ type: 'output', text: `Incident critique déclaré : ${title}` });
        logActivity('Création Incident', `Incident créé via terminal: ${title}`, 'warning');
      }
    } else {
      newLines.push({ type: 'error', text: 'Commande non reconnue.' });
    }

    setHistory(newLines);
    setInput('');
  };

  if (!isOpen) {
    return (
      <Button 
        onClick={() => setIsOpen(true)} 
        className="fixed bottom-6 right-6 size-14 rounded-full shadow-2xl bg-slate-900 hover:bg-slate-800 text-white z-50 p-0 overflow-hidden"
      >
        <Zap className="size-6 text-red-500 fill-red-500 animate-pulse" />
      </Button>
    );
  }

  return (
    <Card className={cn(
      "fixed bottom-6 right-6 w-[450px] shadow-2xl border-slate-700 bg-slate-950 text-slate-300 z-50 transition-all duration-300 overflow-hidden",
      isMinimized ? "h-12" : "h-[400px]"
    )}>
      <CardHeader className="p-3 bg-slate-900 border-b border-slate-700 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-xs font-mono font-bold flex items-center gap-2">
          <TerminalIcon className="size-3" />
          Command & Control (Riposte)
        </CardTitle>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="size-6 hover:bg-slate-800" onClick={() => setIsMinimized(!isMinimized)}>
            {isMinimized ? <Maximize2 className="size-3" /> : <Minimize2 className="size-3" />}
          </Button>
          <Button variant="ghost" size="icon" className="size-6 hover:bg-red-900/50" onClick={() => setIsOpen(false)}>
            <X className="size-3" />
          </Button>
        </div>
      </CardHeader>
      {!isMinimized && (
        <CardContent className="p-0 flex flex-col h-[calc(400px-48px)]">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 font-mono text-[10px] space-y-1 bg-black/40">
            {history.map((line, idx) => (
              <div key={idx} className={cn(
                "flex gap-2", 
                line.type === 'input' ? "text-emerald-400" : 
                line.type === 'error' ? "text-red-400" : 
                line.type === 'alert' ? "text-red-500 font-bold bg-red-950/20 px-1" :
                "text-slate-300"
              )}>
                <span className="opacity-50">{line.type === 'input' ? '>' : '#'}</span>
                <span>{line.text}</span>
              </div>
            ))}
          </div>
          <form onSubmit={handleCommand} className="p-2 bg-slate-900 border-t border-slate-700 flex items-center gap-2">
            <ChevronRight className="size-4 text-emerald-500" />
            <input autoFocus className="bg-transparent border-none outline-none flex-1 font-mono text-xs text-emerald-400" placeholder="Entrez une commande de défense..." value={input} onChange={(e) => setInput(e.target.value)} />
          </form>
        </CardContent>
      )}
    </Card>
  );
}

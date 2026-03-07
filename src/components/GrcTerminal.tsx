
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
];

const DEMO_ASSETS = [
  { name: 'Base de données clients', type: 'Données', criticality: 'Critique', owner: 'DSI', confidentiality: 4, integrity: 4, availability: 3 },
  { name: 'Serveur de messagerie', type: 'Infrastructure', criticality: 'Élevée', owner: 'Admin Réseau', confidentiality: 3, integrity: 3, availability: 4 },
];

const DEMO_RISKS = [
  { scenario: 'Fuite de données via injection SQL', threat: 'Cyber-attaque externe', likelihood: 3, impact: 5, score: 15, treatment: 'Atténuer', assetName: 'Base de données clients' },
  { scenario: 'Panne prolongée du service email', threat: 'Défaillance matérielle', likelihood: 2, impact: 4, score: 8, treatment: 'Transférer', assetName: 'Serveur de messagerie' },
];

const DEMO_INCIDENTS = [
  { title: "Tentative d'intrusion Brute Force", date: '2024-03-15', severity: 'Élevé', status: 'Résolu', reportedBy: 'SOC', description: 'Attaque sur le portail VPN.' },
  { title: "Détection de Ransomware (Test)", date: '2024-03-20', severity: 'Critique', status: 'En cours', reportedBy: 'Endpoint Security', description: 'Simulation de cryptage sur un poste de travail isolé.' },
];

const DEMO_POLICIES = [
  { title: 'Politique de Sécurité du Système d\'Information (PSSI)', version: 'v2.1', status: 'Approuvé', lastReview: '2024-01-10' },
  { title: 'Charte Informatique Utilisateurs', version: 'v1.0', status: 'En révision', lastReview: '2024-02-15' },
];

const DEMO_NOTIFICATIONS = [
  { title: 'Revue ISO 27001 due', message: 'La revue annuelle du SMSI doit être complétée.', read: false, type: 'compliance' },
  { title: 'Alerte Incident Critique', message: 'Suspicion d\'exfiltration de données détectée.', read: false, type: 'incident' },
];

export function GrcTerminal() {
  const { t } = useLanguage();
  const firestore = useFirestore();
  const { auth } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<TerminalLine[]>([
    { type: 'output', text: 'beet set GRC OS v1.3.0 (Asset-Focus Edition)' },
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
        newLines.push({ type: 'output', text: 'Initialisation de l\'environnement ISO 27001/27002/27005...' });
        
        // Seed Controls
        DEMO_CONTROLS.forEach(c => addDoc(collection(firestore, 'controls'), { ...c, lastUpdated: new Date().toISOString() }));
        // Seed Assets
        DEMO_ASSETS.forEach(a => addDoc(collection(firestore, 'assets'), { ...a, createdAt: serverTimestamp() }));
        // Seed Risks
        DEMO_RISKS.forEach(r => addDoc(collection(firestore, 'risks'), { ...r, createdAt: serverTimestamp() }));
        // Seed Incidents
        DEMO_INCIDENTS.forEach(i => addDoc(collection(firestore, 'incidents'), { ...i, createdAt: serverTimestamp() }));
        // Seed Policies
        DEMO_POLICIES.forEach(p => addDoc(collection(firestore, 'policies'), { ...p, createdAt: serverTimestamp() }));
        // Seed Notifications
        DEMO_NOTIFICATIONS.forEach(n => addDoc(collection(firestore, 'notifications'), { ...n, timestamp: serverTimestamp() }));

        newLines.push({ type: 'output', text: 'Success: Environnement de démo complet injecté avec évaluations C-I-A.' });
        logActivity('Seeding Base', 'Importation initiale de l\'écosystème GRC.');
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

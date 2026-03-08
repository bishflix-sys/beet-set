'use client';

import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Loader2, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { askCyberAssistant, AssistantOutput } from '@/ai/flows/ai-cyber-assistant';
import { cn } from '@/lib/utils';
import { useLanguage } from './LanguageContext';

interface Message {
  role: 'user' | 'model';
  content: string;
  audioUrl?: string;
}

export function GrcAssistant() {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) scrollContainer.scrollTop = scrollContainer.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const result = await askCyberAssistant({
        message: userMessage,
        history: messages.slice(-4).map(m => ({ role: m.role, content: m.content })),
        enableVoice: voiceEnabled
      });
      
      setMessages(prev => [...prev, { 
        role: 'model', 
        content: result.reply, 
        audioUrl: result.audioDataUri 
      }]);

      if (voiceEnabled && result.audioDataUri) {
        if (audioRef.current) {
          audioRef.current.src = result.audioDataUri;
          audioRef.current.play();
        }
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', content: "Désolé, je rencontre une difficulté technique. Veuillez réessayer." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-24 z-50">
      <audio ref={audioRef} className="hidden" />
      {isOpen ? (
        <Card className="w-80 md:w-96 h-[500px] shadow-2xl border-primary/20 flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
          <CardHeader className="p-4 bg-primary text-primary-foreground flex flex-row items-center justify-between space-y-0">
            <div className="flex items-center gap-2">
              <Bot className="size-4" />
              <CardTitle className="text-sm font-bold">Assistant Cyber GRC</CardTitle>
            </div>
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon" 
                className="size-6 text-primary-foreground hover:bg-white/20" 
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                title={voiceEnabled ? "Désactiver la voix" : "Activer la voix"}
              >
                {voiceEnabled ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
              </Button>
              <Button variant="ghost" size="icon" className="size-6 text-primary-foreground hover:bg-white/20" onClick={() => setIsOpen(false)}>
                <X className="size-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-hidden bg-accent/5">
            <ScrollArea ref={scrollRef} className="h-full p-4">
              <div className="space-y-4">
                {messages.length === 0 && (
                  <div className="text-center py-10 space-y-2">
                    <Sparkles className="size-8 text-primary/30 mx-auto" />
                    <p className="text-xs text-muted-foreground italic">Posez-moi vos questions sur les normes ISO 27001/2/5.</p>
                  </div>
                )}
                {messages.map((m, i) => (
                  <div key={i} className={cn("flex gap-3", m.role === 'user' ? "flex-row-reverse" : "flex-row")}>
                    <div className={cn("size-8 rounded-xl flex items-center justify-center shrink-0", m.role === 'user' ? "bg-primary text-primary-foreground" : "bg-white border shadow-sm")}>
                      {m.role === 'user' ? <User className="size-4" /> : <Bot className="size-4 text-primary" />}
                    </div>
                    <div className={cn("p-3 rounded-2xl text-xs max-w-[80%] leading-relaxed", m.role === 'user' ? "bg-primary text-primary-foreground" : "bg-white border shadow-sm")}>
                      {m.content}
                      {m.audioUrl && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="size-5 ml-2 mt-1" 
                          onClick={() => {
                            if (audioRef.current) {
                              audioRef.current.src = m.audioUrl!;
                              audioRef.current.play();
                            }
                          }}
                        >
                          <Volume2 className="size-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-3">
                    <div className="size-8 rounded-xl bg-white border shadow-sm flex items-center justify-center">
                      <Loader2 className="size-4 text-primary animate-spin" />
                    </div>
                    <div className="p-3 rounded-2xl bg-white border shadow-sm text-xs italic text-muted-foreground animate-pulse">
                      Réflexion en cours...
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>
          <CardFooter className="p-3 border-t bg-white">
            <form onSubmit={handleSend} className="flex w-full gap-2">
              <Input 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                placeholder="Votre question..." 
                className="text-xs h-9 rounded-xl border-accent/40"
              />
              <Button type="submit" size="icon" className="size-9 rounded-xl shrink-0" disabled={loading || !input.trim()}>
                <Send className="size-4" />
              </Button>
            </form>
          </CardFooter>
        </Card>
      ) : (
        <Button onClick={() => setIsOpen(true)} className="size-14 rounded-full shadow-2xl bg-primary hover:bg-primary/90 text-primary-foreground animate-in fade-in zoom-in duration-500">
          <MessageSquare className="size-6" />
        </Button>
      )}
    </div>
  );
}
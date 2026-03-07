
"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useAuth, useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useLanguage } from '@/components/LanguageContext';
import { useToast } from '@/hooks/use-toast';
import { Shield } from 'lucide-react';

const SenegalFlag = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 3 2" className={className} width="24" height="16">
    <rect width="1" height="2" fill="#00853f"/>
    <rect x="1" width="1" height="2" fill="#fdef42"/>
    <rect x="2" width="1" height="2" fill="#e31b23"/>
    <path d="M1.5 0.7l0.08 0.25h0.26l-0.21 0.15 0.08 0.25-0.21-0.15-0.21 0.15 0.08-0.25-0.21-0.15h0.26z" fill="#00853f"/>
  </svg>
);

export default function LoginPage() {
  const { t } = useLanguage();
  const { auth } = useAuth();
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && !userLoading) {
      router.push('/dashboard');
    }
  }, [user, userLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: t('loginSuccess'),
        description: "Bienvenue sur beet set.",
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: t('authError'),
        description: error.message || "Vérifiez vos identifiants.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-accent/5 p-4">
      <Card className="w-full max-w-md shadow-2xl border-border/40 relative overflow-hidden">
        <div className="absolute top-4 right-4">
          <SenegalFlag />
        </div>
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <div className="size-12 bg-primary shadow-lg shadow-primary/30 rounded-2xl flex items-center justify-center text-primary-foreground font-bold text-2xl">
              B
            </div>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-2xl font-bold tracking-tight">{t('login')}</CardTitle>
            <CardDescription>Accédez à votre espace de gestion GRC</CardDescription>
          </div>
        </CardHeader>
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('email')}</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="nom@entreprise.com" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('password')}</Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button type="submit" className="w-full h-11 text-base font-semibold" disabled={loading}>
              {loading ? t('thinking') : t('signIn')}
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Plateforme GRC sécurisée conforme ISO 27001
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

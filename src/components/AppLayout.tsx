
"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  Zap, 
  ClipboardList, 
  Settings,
  Globe,
  Menu,
  ChevronRight
} from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';
import { Button } from '@/components/ui/button';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton, 
  SidebarProvider,
  SidebarInset,
  SidebarTrigger
} from '@/components/ui/sidebar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { t, language, setLanguage } = useLanguage();
  const pathname = usePathname();

  const navItems = [
    { name: t('dashboard'), href: '/dashboard', icon: LayoutDashboard },
    { name: t('controls'), href: '/controls', icon: ShieldCheck },
    { name: t('risks'), href: '/risks', icon: AlertTriangle },
    { name: t('policies'), href: '/policies', icon: FileText },
    { name: t('incidents'), href: '/incidents', icon: Zap },
    { name: t('cyfun'), href: '/cyfun', icon: ClipboardList },
  ];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar className="border-r border-border/50 bg-card">
          <SidebarHeader className="p-4 border-b border-border/50">
            <div className="flex items-center gap-2 px-2">
              <div className="size-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
                B
              </div>
              <span className="text-xl font-headline font-bold text-primary tracking-tight">beet set</span>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-2">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.name}
                    className="hover:bg-primary/5 data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
                  >
                    <Link href={item.href} className="flex items-center gap-3 py-6">
                      <item.icon className="size-5" />
                      <span className="font-medium">{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-4 border-t border-border/50">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start gap-3 px-2">
                  <Globe className="size-5 text-muted-foreground" />
                  <span className="flex-1 text-left">{t('language')}</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => setLanguage('fr')} className={language === 'fr' ? 'bg-muted' : ''}>
                  {t('french')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('wo')} className={language === 'wo' ? 'bg-muted' : ''}>
                  {t('wolof')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex flex-col flex-1">
          <header className="h-16 border-b border-border/50 bg-card/50 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-40">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div className="h-6 w-px bg-border/50 mx-2" />
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
                {navItems.find(i => i.href === pathname)?.name || t('welcome')}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="size-8 bg-muted rounded-full flex items-center justify-center text-xs font-bold">
                JD
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-6 lg:p-10">
            <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

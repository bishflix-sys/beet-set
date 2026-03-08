
"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { 
  LayoutDashboard, 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  Zap, 
  ClipboardList, 
  Globe,
  ChevronRight,
  Search,
  Bell,
  Settings,
  LogOut,
  UserCircle,
  BarChart3,
  History,
  AlertCircle,
  Check,
  ListTodo,
  Library,
  Users,
  ShieldAlert
} from 'lucide-react';
import { useLanguage } from '@/components/LanguageContext';
import { useAuth, useUser, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, limit, doc, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent
} from '@/components/ui/sidebar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { GrcTerminal } from './GrcTerminal';
import { ScrollArea } from './ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

const SenegalFlag = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 3 2" className={cn("rounded-sm shadow-sm", className)} width="18" height="12">
    <rect width="1" height="2" fill="#00853f"/>
    <rect x="1" width="1" height="2" fill="#fdef42"/>
    <rect x="2" width="1" height="2" fill="#e31b23"/>
    <path d="M1.5 0.7l0.08 0.25h0.26l-0.21 0.15 0.08 0.25-0.21-0.15-0.21 0.15 0.08-0.25-0.21-0.15h0.26z" fill="#00853f"/>
  </svg>
);

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { t, language, setLanguage } = useLanguage();
  const { auth } = useAuth();
  const { user, loading } = useUser(auth);
  const pathname = usePathname();
  const router = useRouter();
  const firestore = useFirestore();
  const [searchQuery, setSearchQuery] = useState('');

  const notificationsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'notifications'), 
      where('read', '==', false),
      orderBy('timestamp', 'desc'),
      limit(10)
    );
  }, [firestore]);

  const { data: notifications } = useCollection(notificationsQuery);

  useEffect(() => {
    if (!loading && !user && pathname !== '/login') {
      router.push('/login');
    }
  }, [user, loading, pathname, router]);

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
      router.push('/login');
    }
  };

  const markNotificationRead = (id: string) => {
    if (!firestore) return;
    updateDoc(doc(firestore, 'notifications', id), { read: true });
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    // Logic simple : rediriger vers la page appropriée selon le mot clé
    const q = searchQuery.toLowerCase();
    if (q.includes('risk') || q.includes('risque')) router.push('/risks');
    else if (q.includes('asset') || q.includes('actif')) router.push('/risks');
    else if (q.includes('control') || q.includes('contrôle')) router.push('/controls');
    else if (q.includes('policy') || q.includes('politique')) router.push('/policies');
    else if (q.includes('vuln')) router.push('/vulnerabilities');
    else if (q.includes('incident')) router.push('/incidents');
    
    setSearchQuery('');
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center">
      <div className="animate-pulse size-12 bg-primary/20 rounded-2xl" />
    </div>
  );

  if (!user && pathname !== '/login') return null;

  const menuGroups = [
    {
      label: t('navGeneral'),
      items: [
        { name: t('dashboard'), href: '/dashboard', icon: LayoutDashboard },
      ]
    },
    {
      label: t('navCompliance'),
      items: [
        { name: t('controls'), href: '/controls', icon: ShieldCheck },
        { name: t('evidenceLibrary'), href: '/evidence', icon: Library },
        { name: t('policies'), href: '/policies', icon: FileText },
        { name: t('cyfun'), href: '/cyfun', icon: ClipboardList },
      ]
    },
    {
      label: t('navOperations'),
      items: [
        { name: t('risks'), href: '/risks', icon: AlertTriangle },
        { name: t('vulnerabilities'), href: '/vulnerabilities', icon: ShieldAlert },
        { name: t('vendors'), href: '/vendors', icon: Users },
        { name: t('incidents'), href: '/incidents', icon: Zap },
        { name: t('actionPlan'), href: '/tasks', icon: ListTodo },
      ]
    },
    {
      label: t('navReporting'),
      items: [
        { name: t('analytics'), href: '/analytics', icon: BarChart3 },
        { name: t('auditTrail'), href: '/audit', icon: History },
      ]
    }
  ];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background overflow-hidden">
        <Sidebar className="border-r border-border/40 bg-card/80 backdrop-blur-lg">
          <SidebarHeader className="p-6 border-b border-border/40">
            <div className="flex items-center gap-3">
              <div className="size-9 bg-primary shadow-lg shadow-primary/30 rounded-xl flex items-center justify-center text-primary-foreground font-bold text-lg">
                B
              </div>
              <div className="flex flex-col flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-headline font-bold text-foreground leading-none">beet set</span>
                  <SenegalFlag />
                </div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold mt-1">GRC Platform</span>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-3">
            {menuGroups.map((group, groupIdx) => (
              <SidebarGroup key={groupIdx} className="mb-4">
                <SidebarGroupLabel className="px-4 text-xs font-bold text-muted-foreground/60 uppercase tracking-widest mb-2">
                  {group.label}
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="gap-1">
                    {group.items.map((item) => (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton 
                          asChild 
                          isActive={pathname === item.href}
                          tooltip={item.name}
                          className={cn(
                            "transition-all duration-200 h-11 px-4 rounded-xl",
                            pathname === item.href 
                              ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/90" 
                              : "hover:bg-accent/50 text-muted-foreground hover:text-foreground"
                          )}
                        >
                          <Link href={item.href} className="flex items-center gap-3">
                            <item.icon className={cn("size-5", pathname === item.href ? "text-primary-foreground" : "text-primary")} />
                            <span className="font-semibold">{item.name}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </SidebarContent>
          <SidebarFooter className="p-4 border-t border-border/40 space-y-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="w-full justify-start gap-3 px-3 h-12 rounded-xl hover:bg-accent/50">
                  <Globe className="size-5 text-primary" />
                  <span className="flex-1 text-left font-medium">{t('language')}</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl border-border/40">
                <DropdownMenuItem onClick={() => setLanguage('fr')} className={cn("rounded-lg", language === 'fr' && 'bg-primary/10 text-primary')}>
                  {t('french')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLanguage('wo')} className={cn("rounded-lg", language === 'wo' && 'bg-primary/10 text-primary')}>
                  {t('wolof')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="ghost" className="w-full justify-start gap-3 px-3 h-12 rounded-xl hover:bg-accent/50 text-muted-foreground hover:text-foreground" onClick={() => router.push('/profile')}>
              <Settings className="size-5 text-primary" />
              <span className="font-medium">{t('settings')}</span>
            </Button>
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="flex flex-col flex-1 bg-background/50 relative">
          <header className="h-20 border-b border-border/40 bg-white/40 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-40">
            <div className="flex items-center gap-6 flex-1">
              <SidebarTrigger className="hover:bg-accent/50 rounded-lg p-2" />
              <form onSubmit={handleGlobalSearch} className="hidden md:flex items-center relative w-96 max-w-full">
                <Search className="absolute left-3 size-4 text-muted-foreground" />
                <Input 
                  placeholder="Rechercher partout..." 
                  className="pl-10 bg-accent/30 border-none focus-visible:ring-primary/30 rounded-xl h-10 w-full" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </form>
            </div>
            <div className="flex items-center gap-3">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative rounded-xl hover:bg-accent/50 h-10 w-10">
                    <Bell className="size-5 text-muted-foreground" />
                    {(notifications?.length || 0) > 0 && (
                      <span className="absolute top-2 right-2 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive border-2 border-white"></span>
                      </span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0 rounded-2xl shadow-2xl border-border/40" align="end">
                  <div className="p-4 border-b border-border/20 flex items-center justify-between bg-accent/5">
                    <span className="text-xs font-bold uppercase tracking-widest">{t('notifications')}</span>
                    <Button variant="link" className="text-[10px] h-auto p-0">{t('markAllRead')}</Button>
                  </div>
                  <ScrollArea className="h-64">
                    <div className="p-2 space-y-1">
                      {notifications && notifications.length > 0 ? notifications.map((notif: any) => (
                        <div 
                          key={notif.id} 
                          className="flex items-start gap-3 p-3 rounded-xl hover:bg-accent/40 cursor-pointer transition-colors border border-transparent hover:border-border/20 group"
                        >
                          <div className={cn("size-8 rounded-lg flex items-center justify-center shrink-0", 
                            notif.type === 'incident' ? 'bg-destructive/10' : 
                            notif.type === 'compliance' ? 'bg-emerald-100' : 'bg-primary/10'
                          )}>
                            {notif.type === 'incident' ? <AlertCircle className="size-4 text-destructive" /> : <ShieldCheck className="size-4 text-emerald-600" />}
                          </div>
                          <div className="flex-1 flex flex-col gap-0.5">
                            <span className="text-xs font-bold leading-tight">{notif.title}</span>
                            <span className="text-[10px] text-muted-foreground line-clamp-1">{notif.message}</span>
                            <span className="text-[9px] text-muted-foreground/60 mt-1">
                              {notif.timestamp?.toDate ? formatDistanceToNow(notif.timestamp.toDate(), { addSuffix: true, locale: language === 'fr' ? fr : undefined }) : '...'}
                            </span>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="size-6 opacity-0 group-hover:opacity-100" 
                            onClick={(e) => { e.stopPropagation(); markNotificationRead(notif.id); }}
                          >
                            <Check className="size-3" />
                          </Button>
                        </div>
                      )) : (
                        <div className="py-10 text-center text-xs text-muted-foreground italic">
                          {t('noNotifications')}
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </PopoverContent>
              </Popover>
              <div className="h-6 w-px bg-border/40 mx-2" />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="gap-3 pl-1 pr-3 rounded-xl hover:bg-accent/50 h-10">
                    <div className="size-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary text-xs font-bold border border-primary/20">
                      {user?.email?.substring(0, 2).toUpperCase() || 'JD'}
                    </div>
                    <div className="hidden sm:flex flex-col items-start leading-tight">
                      <span className="text-sm font-semibold text-foreground truncate max-w-[120px]">{user?.email || 'John Doe'}</span>
                      <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">Administrateur</span>
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl border-border/40">
                  <DropdownMenuLabel>{t('profile')}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer" onClick={() => router.push('/profile')}>
                    <UserCircle className="size-4" />
                    {t('profile')}
                  </DropdownMenuItem>
                  <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer" onClick={() => router.push('/profile')}>
                    <Settings className="size-4" />
                    {t('settings')}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="rounded-lg gap-2 cursor-pointer text-destructive focus:text-destructive">
                    <LogOut className="size-4" />
                    {t('logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-[1400px] mx-auto p-8 lg:p-12 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
              {children}
            </div>
          </main>
          <GrcTerminal />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

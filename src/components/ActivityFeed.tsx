
'use client';

import React from 'react';
import { useLanguage } from '@/components/LanguageContext';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Activity, Clock, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

export function ActivityFeed() {
  const { t, language } = useLanguage();
  const firestore = useFirestore();

  const activityQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'activities'),
      orderBy('timestamp', 'desc'),
      limit(10)
    );
  }, [firestore]);

  const { data: activities, loading } = useCollection(activityQuery);

  return (
    <Card className="h-full border-border/40 bg-white/60 backdrop-blur shadow-xl">
      <CardHeader className="pb-3 border-b border-border/20 bg-accent/5">
        <CardTitle className="text-sm font-bold flex items-center gap-2">
          <Activity className="size-4 text-primary" />
          {t('userActivity')}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[400px]">
          <div className="p-4 space-y-4">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-muted animate-pulse rounded-lg" />)}
              </div>
            ) : activities && activities.length > 0 ? (
              activities.map((activity: any) => (
                <div key={activity.id} className="relative pl-6 pb-4 border-l border-border/40 last:pb-0">
                  <div className="absolute left-[-5px] top-1 size-2 rounded-full bg-primary" />
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-foreground">{activity.action}</span>
                      <Badge variant="outline" className="text-[10px] h-4 px-1 bg-white">
                        {activity.type}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-1">{activity.details}</p>
                    <div className="flex items-center gap-3 mt-1 opacity-60">
                      <div className="flex items-center gap-1 text-[10px]">
                        <User className="size-2.5" />
                        {activity.userEmail?.split('@')[0]}
                      </div>
                      <div className="flex items-center gap-1 text-[10px]">
                        <Clock className="size-2.5" />
                        {activity.timestamp?.toDate ? formatDistanceToNow(activity.timestamp.toDate(), { addSuffix: true, locale: language === 'fr' ? fr : undefined }) : '...'}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-10 text-center text-xs text-muted-foreground italic">
                {t('noActivity')}
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

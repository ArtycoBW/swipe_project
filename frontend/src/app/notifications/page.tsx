'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { notificationsApi, Notification } from '@/lib/api';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import {
  Loader2,
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Heart,
  Users,
  MessageCircle,
  Star,
  ClipboardList,
  Sparkles,
} from 'lucide-react';

const notificationIcons: Record<Notification['type'], React.ElementType> = {
  MATCH: Heart,
  SWIPE: Sparkles,
  TEAM_INVITE: Users,
  TEAM_RESPONSE: Users,
  NEW_MESSAGE: MessageCircle,
  RATING_RECEIVED: Star,
  TASK_ASSIGNED: ClipboardList,
};

const notificationColors: Record<Notification['type'], string> = {
  MATCH: 'from-pink-500/20 to-rose-500/20',
  SWIPE: 'from-cyan-500/20 to-blue-500/20',
  TEAM_INVITE: 'from-blue-500/20 to-cyan-500/20',
  TEAM_RESPONSE: 'from-green-500/20 to-emerald-500/20',
  NEW_MESSAGE: 'from-violet-500/20 to-purple-500/20',
  RATING_RECEIVED: 'from-yellow-500/20 to-orange-500/20',
  TASK_ASSIGNED: 'from-indigo-500/20 to-blue-500/20',
};

export default function NotificationsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, token } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationsApi.getAll(token!),
    enabled: !!token,
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.markAsRead(token!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: () => notificationsApi.markAllAsRead(token!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
      toast({ title: 'Все уведомления отмечены как прочитанные' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => notificationsApi.delete(token!, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
      toast({ title: 'Уведомление удалено' });
    },
  });

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }

    switch (notification.type) {
      case 'MATCH':
        if (notification.data?.projectId) {
          router.push(`/projects/${notification.data.projectId}`);
        } else {
          router.push('/swipe');
        }
        break;
      case 'SWIPE':
        if (notification.data?.projectId) {
          router.push(`/projects/${notification.data.projectId}?tab=team`);
        }
        break;
      case 'TEAM_INVITE':
        router.push('/dashboard');
        break;
      case 'TEAM_RESPONSE':
        if (notification.data?.teamId) {
          router.push(`/projects`);
        }
        break;
      case 'NEW_MESSAGE':
        router.push('/chat');
        break;
      case 'RATING_RECEIVED':
        router.push('/profile');
        break;
      case 'TASK_ASSIGNED':
        if (notification.data?.teamId) {
          router.push(`/projects`);
        }
        break;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Только что';
    if (diffMins < 60) return `${diffMins} мин. назад`;
    if (diffHours < 24) return `${diffHours} ч. назад`;
    if (diffDays < 7) return `${diffDays} дн. назад`;
    return date.toLocaleDateString('ru-RU');
  };

  if (authLoading || !isAuthenticated) return null;

  const notifications = notificationsData?.data || [];
  const unreadCount = notifications.filter((n: Notification) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background">
      <Navbar showBackButton backHref="/dashboard" backLabel="Назад" />

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                <Bell className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Уведомления</h1>
                {unreadCount > 0 && (
                  <p className="text-muted-foreground">
                    {unreadCount} непрочитанных
                  </p>
                )}
              </div>
            </div>
            {notifications.length > 0 && unreadCount > 0 && (
              <Button
                variant="outline"
                className="rounded-xl gap-2"
                onClick={() => markAllAsReadMutation.mutate()}
                disabled={markAllAsReadMutation.isPending}
              >
                <CheckCheck className="w-4 h-4" />
                Прочитать все
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : notifications.length === 0 ? (
            <Card className="glass-card border-0 text-center p-8">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-primary/50" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Нет уведомлений</h3>
              <p className="text-muted-foreground mb-6">
                У вас пока нет уведомлений. Они появятся, когда что-то произойдёт!
              </p>
              <Link href="/swipe">
                <Button className="rounded-xl bg-gradient-to-r from-primary to-accent">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Найти проект
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {notifications.map((notification, index) => {
                  const Icon = notificationIcons[notification.type] || Bell;
                  const colorClass = notificationColors[notification.type] || 'from-gray-500/20 to-gray-500/20';

                  return (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ delay: index * 0.03 }}
                    >
                      <Card
                        className={`glass-card border-0 overflow-hidden cursor-pointer hover:shadow-lg transition-all ${
                          !notification.isRead ? 'ring-2 ring-primary/20' : ''
                        }`}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div
                              className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center shrink-0`}
                            >
                              <Icon className="w-6 h-6 text-foreground" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold">
                                  {notification.title}
                                </h3>
                                {!notification.isRead && (
                                  <Badge
                                    variant="default"
                                    className="h-5 text-xs"
                                  >
                                    Новое
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {notification.message}
                              </p>
                              <p className="text-xs text-muted-foreground/70 mt-2">
                                {formatDate(notification.createdAt)}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              {!notification.isRead && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="rounded-xl h-8 w-8"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAsReadMutation.mutate(notification.id);
                                  }}
                                >
                                  <Check className="w-4 h-4" />
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="icon"
                                className="rounded-xl h-8 w-8 text-destructive hover:bg-destructive/10"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteMutation.mutate(notification.id);
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}

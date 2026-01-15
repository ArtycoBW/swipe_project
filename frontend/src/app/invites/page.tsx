'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { teamsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/ui/logo';
import { toast } from '@/hooks/use-toast';
import {
  ArrowLeft,
  Loader2,
  CheckCircle,
  XCircle,
  Mail,
  Users,
  Calendar,
  Sparkles,
} from 'lucide-react';

export default function InvitesPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, token } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  const { data: invites, isLoading } = useQuery({
    queryKey: ['invites'],
    queryFn: () => teamsApi.getInvites(token!),
    enabled: !!token,
  });

  const respondMutation = useMutation({
    mutationFn: ({ inviteId, accept }: { inviteId: string; accept: boolean }) =>
      teamsApi.respondToInvite(token!, inviteId, accept),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['invites'] });
      queryClient.invalidateQueries({ queryKey: ['my-teams'] });
      queryClient.invalidateQueries({ queryKey: ['my-projects'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast({
        title: variables.accept ? 'Приглашение принято' : 'Приглашение отклонено',
        description: variables.accept
          ? 'Вы присоединились к команде'
          : 'Приглашение было отклонено',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  if (authLoading || !isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50 glass border-b border-white/20"
      >
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Назад</span>
          </Link>
          <Logo size="sm" />
          <div className="w-20" />
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Приглашения</h1>
            <p className="text-muted-foreground">
              Приглашения в команды проектов
            </p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : !invites?.length ? (
            <Card className="glass-card border-0 text-center p-8">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-primary/50" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Нет приглашений</h3>
              <p className="text-muted-foreground mb-6">
                У вас пока нет активных приглашений. Ищите проекты через свайп!
              </p>
              <Link href="/swipe">
                <Button className="rounded-xl bg-gradient-to-r from-primary to-accent">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Найти проект
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {invites.map((invite: any, index: number) => (
                  <motion.div
                    key={invite.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="glass-card border-0 overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="h-2 peach-gradient" />
                      <CardContent className="p-6">
                        <div className="flex flex-col sm:flex-row gap-4">
                          <div className="flex-1">
                            <div className="flex items-start gap-3">
                              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center shrink-0">
                                <Users className="w-6 h-6 text-primary" />
                              </div>
                              <div>
                                <h3 className="font-semibold text-lg mb-1">
                                  {invite.team?.project?.title || 'Проект'}
                                </h3>
                                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <Avatar className="w-5 h-5">
                                      <AvatarImage src={invite.team?.project?.owner?.avatar} />
                                      <AvatarFallback className="text-xs bg-primary/10">
                                        {getInitials(
                                          invite.team?.project?.owner?.name ||
                                            invite.team?.project?.owner?.email ||
                                            'U'
                                        )}
                                      </AvatarFallback>
                                    </Avatar>
                                    {invite.team?.project?.owner?.name || invite.team?.project?.owner?.email}
                                  </span>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    <Calendar className="w-4 h-4" />
                                    {new Date(invite.joinedAt).toLocaleDateString('ru-RU')}
                                  </span>
                                </div>
                                {invite.role && (
                                  <Badge variant="secondary" className="mt-2">
                                    Роль: {invite.role}
                                  </Badge>
                                )}
                              </div>
                            </div>

                            {invite.team?.project?.description && (
                              <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                                {invite.team?.project.description}
                              </p>
                            )}
                          </div>

                          <div className="flex sm:flex-col gap-2 shrink-0">
                            <Button
                              onClick={() =>
                                respondMutation.mutate({ inviteId: invite.id, accept: true })
                              }
                              disabled={respondMutation.isPending}
                              className="flex-1 sm:flex-none rounded-xl gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90"
                            >
                              {respondMutation.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <>
                                  <CheckCircle className="w-4 h-4" />
                                  Принять
                                </>
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() =>
                                respondMutation.mutate({ inviteId: invite.id, accept: false })
                              }
                              disabled={respondMutation.isPending}
                              className="flex-1 sm:flex-none rounded-xl gap-2 border-destructive/30 text-destructive hover:bg-destructive/10"
                            >
                              <XCircle className="w-4 h-4" />
                              Отклонить
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}

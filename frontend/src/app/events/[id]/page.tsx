'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { eventsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/ui/logo';
import { toast } from '@/hooks/use-toast';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Trophy,
  Clock,
  Loader2,
  ExternalLink,
  Share2,
  CalendarDays,
  Target,
  Zap,
  Award,
  CheckCircle,
  XCircle,
  UserPlus,
  UserMinus,
} from 'lucide-react';

const eventTypeConfig: Record<string, { label: string; color: string; icon: any }> = {
  HACKATHON: { label: 'Хакатон', color: 'bg-purple-100 text-purple-700', icon: Trophy },
  MEETUP: { label: 'Митап', color: 'bg-blue-100 text-blue-700', icon: Users },
  WORKSHOP: { label: 'Воркшоп', color: 'bg-green-100 text-green-700', icon: Target },
  CONFERENCE: { label: 'Конференция', color: 'bg-orange-100 text-orange-700', icon: Award },
  COMPETITION: { label: 'Конкурс', color: 'bg-red-100 text-red-700', icon: Zap },
};

export default function EventDetailPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  const { isAuthenticated, isLoading: authLoading, token, user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  const { data: event, isLoading } = useQuery({
    queryKey: ['event', eventId],
    queryFn: () => eventsApi.getById(token!, eventId),
    enabled: !!token && !!eventId,
  });

  const joinMutation = useMutation({
    mutationFn: () => eventsApi.join(token!, eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event', eventId] });
      toast({ title: 'Вы присоединились к мероприятию' });
    },
    onError: (error: any) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const leaveMutation = useMutation({
    mutationFn: () => eventsApi.leave(token!, eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event', eventId] });
      toast({ title: 'Вы покинули мероприятие' });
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

  const isParticipant = event?.participants?.some(
    (p: any) => p.userId === user?.id
  );

  const typeConfig = eventTypeConfig[event?.type] || eventTypeConfig.HACKATHON;
  const TypeIcon = typeConfig.icon;

  const startDate = event ? new Date(event.startDate) : new Date();
  const endDate = event ? new Date(event.endDate) : new Date();
  const now = new Date();
  const isUpcoming = startDate > now;
  const isOngoing = startDate <= now && endDate >= now;
  const isPast = endDate < now;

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
            href="/events"
            className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">К мероприятиям</span>
          </Link>
          <Logo size="sm" />
          <div className="w-28" />
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : !event ? (
          <Card className="glass-card border-0 text-center p-8">
            <XCircle className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">Мероприятие не найдено</h2>
            <p className="text-muted-foreground mb-6">
              Возможно, оно было удалено или у вас нет доступа
            </p>
            <Link href="/events">
              <Button className="rounded-xl">Вернуться к мероприятиям</Button>
            </Link>
          </Card>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="glass-card border-0 mb-6 overflow-hidden">
              <div className="h-40 peach-gradient relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className={typeConfig.color}>
                      <TypeIcon className="w-3 h-3 mr-1" />
                      {typeConfig.label}
                    </Badge>
                    {isOngoing && (
                      <Badge className="bg-green-500 text-white animate-pulse">
                        Идёт сейчас
                      </Badge>
                    )}
                    {isUpcoming && (
                      <Badge variant="secondary" className="bg-white/90">
                        Скоро
                      </Badge>
                    )}
                    {isPast && (
                      <Badge variant="secondary" className="bg-gray-200">
                        Завершено
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold mb-3">{event.title}</h1>
                    <p className="text-muted-foreground">{event.description}</p>
                  </div>
                  {event.prize && (
                    <div className="shrink-0 p-4 rounded-2xl bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200">
                      <div className="flex items-center gap-2 text-yellow-700">
                        <Trophy className="w-5 h-5" />
                        <span className="font-semibold">Призовой фонд</span>
                      </div>
                      <p className="text-2xl font-bold text-yellow-800 mt-1">
                        {event.prize}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-6">
                <Card className="glass-card border-0">
                  <CardHeader>
                    <CardTitle>Детали</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <CalendarDays className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Дата</p>
                        <p className="font-medium">
                          {startDate.toLocaleDateString('ru-RU', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                          {event.endDate !== event.startDate && (
                            <>
                              {' - '}
                              {endDate.toLocaleDateString('ru-RU', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })}
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    {event.location && (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                          <MapPin className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Место</p>
                          <p className="font-medium">{event.location}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Участники</p>
                        <p className="font-medium">
                          {event.participants?.length || 0}
                          {event.maxParticipants && ` / ${event.maxParticipants}`}
                        </p>
                      </div>
                    </div>

                    {event.externalUrl && (
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                          <ExternalLink className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Ссылка</p>
                          <a
                            href={event.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-primary hover:underline"
                          >
                            Перейти на сайт
                          </a>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="glass-card border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-primary" />
                      Участники
                    </CardTitle>
                    <CardDescription>
                      {event.participants?.length || 0} участников
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {!event.participants?.length ? (
                      <div className="text-center py-6">
                        <Users className="w-10 h-10 mx-auto text-muted-foreground/30 mb-2" />
                        <p className="text-muted-foreground">
                          Пока нет участников
                        </p>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-3">
                        {event.participants.map((participant: any) => (
                          <motion.div
                            key={participant.id}
                            whileHover={{ y: -2 }}
                            className="flex items-center gap-3 p-3 rounded-xl bg-white/50 border border-white/20"
                          >
                            <Avatar>
                              <AvatarImage src={participant.user?.avatar} />
                              <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                                {getInitials(
                                  participant.user?.name || participant.user?.email || 'U'
                                )}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <span className="font-medium truncate block">
                                {participant.user?.name || participant.user?.email}
                              </span>
                              {participant.user?.role && (
                                <span className="text-xs text-muted-foreground">
                                  {participant.user.role}
                                </span>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <Card className="glass-card border-0">
                  <CardContent className="pt-6">
                    {isPast ? (
                      <div className="text-center py-4">
                        <Clock className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
                        <p className="text-muted-foreground">
                          Мероприятие завершено
                        </p>
                      </div>
                    ) : isParticipant ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-green-600 justify-center">
                          <CheckCircle className="w-5 h-5" />
                          <span className="font-medium">Вы участвуете</span>
                        </div>
                        <Button
                          variant="outline"
                          className="w-full rounded-xl gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
                          onClick={() => leaveMutation.mutate()}
                          disabled={leaveMutation.isPending}
                        >
                          {leaveMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <UserMinus className="w-4 h-4" />
                              Покинуть
                            </>
                          )}
                        </Button>
                      </div>
                    ) : (
                      <Button
                        className="w-full rounded-xl gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90"
                        onClick={() => joinMutation.mutate()}
                        disabled={joinMutation.isPending}
                      >
                        {joinMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <UserPlus className="w-4 h-4" />
                            Участвовать
                          </>
                        )}
                      </Button>
                    )}

                    <Separator className="my-4" />

                    <Button
                      variant="outline"
                      className="w-full rounded-xl gap-2"
                      onClick={() => {
                        navigator.clipboard.writeText(window.location.href);
                        toast({ title: 'Ссылка скопирована' });
                      }}
                    >
                      <Share2 className="w-4 h-4" />
                      Поделиться
                    </Button>
                  </CardContent>
                </Card>

                {event.tags?.length > 0 && (
                  <Card className="glass-card border-0">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Теги</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {event.tags.map((tag: string, i: number) => (
                          <Badge key={i} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {event.organizer && (
                  <Card className="glass-card border-0">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Организатор</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={event.organizer.avatar} />
                          <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                            {getInitials(
                              event.organizer.name || event.organizer.email || 'O'
                            )}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">
                            {event.organizer.name || event.organizer.email}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

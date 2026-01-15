'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { eventsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Navbar } from '@/components/layout/Navbar';
import {
  Calendar,
  MapPin,
  Users,
  Trophy,
  Clock,
  Loader2,
  Search,
  Filter,
  Sparkles,
  Target,
  Zap,
  Award,
  ExternalLink,
  CalendarDays,
} from 'lucide-react';

const eventTypeConfig: Record<string, { label: string; color: string; icon: any }> = {
  HACKATHON: { label: 'Хакатон', color: 'bg-purple-100 text-purple-700', icon: Trophy },
  MEETUP: { label: 'Митап', color: 'bg-blue-100 text-blue-700', icon: Users },
  WORKSHOP: { label: 'Воркшоп', color: 'bg-green-100 text-green-700', icon: Target },
  CONFERENCE: { label: 'Конференция', color: 'bg-orange-100 text-orange-700', icon: Award },
  COMPETITION: { label: 'Конкурс', color: 'bg-red-100 text-red-700', icon: Zap },
};

const EventCard = ({ event, index }: { event: any; index: number }) => {
  const typeConfig = eventTypeConfig[event.type] || eventTypeConfig.HACKATHON;
  const TypeIcon = typeConfig.icon;
  const startDate = new Date(event.startDate);
  const endDate = new Date(event.endDate);
  const isUpcoming = startDate > new Date();
  const isOngoing = startDate <= new Date() && endDate >= new Date();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4 }}
      className="h-full"
    >
      <Card className="glass-card border-0 overflow-hidden h-full flex flex-col hover:shadow-xl transition-all duration-300">
        <div className="h-2 peach-gradient" />

        <CardHeader className="pb-3 flex-shrink-0">
          <div className="flex items-start justify-between gap-2 mb-3 min-h-[32px]">
            <div className="flex items-center gap-2 flex-wrap flex-1">
              <Badge className={typeConfig.color}>
                <TypeIcon className="w-3 h-3 mr-1" />
                {typeConfig.label}
              </Badge>
              {isOngoing && (
                <Badge className="bg-green-500 text-white animate-pulse">
                  Live
                </Badge>
              )}
              {isUpcoming && (
                <Badge variant="outline" className="bg-primary/5 border-primary/20">
                  Скоро
                </Badge>
              )}
            </div>
            {event.prize && (
              <div className="flex items-center gap-1 text-xs sm:text-sm text-primary font-semibold whitespace-nowrap">
                <Trophy className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{event.prize}</span>
              </div>
            )}
          </div>

          <CardTitle className="text-lg sm:text-xl line-clamp-2 min-h-[3.5rem]">
            {event.title}
          </CardTitle>

          <CardDescription className="line-clamp-2 min-h-[2.75rem] text-sm">
            {event.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex-1 flex flex-col justify-between pt-0">
          <div>
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="w-4 h-4 text-primary shrink-0" />
                <span className="truncate">
                  {startDate.toLocaleDateString('ru-RU', {
                    day: 'numeric',
                    month: 'short',
                  })}
                  {event.endDate !== event.startDate && (
                    <>
                      {' - '}
                      {endDate.toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </>
                  )}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground min-h-[20px]">
                <MapPin className="w-4 h-4 text-primary shrink-0" />
                <span className="truncate">{event.location || 'Не указано'}</span>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="w-4 h-4 text-primary shrink-0" />
                <span>
                  {event.participants?.length || 0}
                  {event.maxParticipants && ` / ${event.maxParticipants}`} участников
                </span>
              </div>
            </div>

            <div className="min-h-[28px] mb-4">
              {event.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {event.tags.slice(0, 3).map((tag: string, i: number) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {event.tags.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{event.tags.length - 3}
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2 mt-auto">
            <Link href={`/events/${event.id}`} className="flex-1">
              <Button className="w-full h-10 rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity">
                Подробнее
              </Button>
            </Link>
            {event.externalUrl && (
              <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl shrink-0" asChild>
                <a href={event.externalUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default function EventsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, token } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  const { data: events, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => eventsApi.getAll(token!),
    enabled: !!token,
  });

  const now = new Date();

  const filteredEvents = events?.filter((event: any) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || event.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const upcomingEvents = filteredEvents?.filter(
    (e: any) => new Date(e.startDate) > now
  );
  const ongoingEvents = filteredEvents?.filter(
    (e: any) => new Date(e.startDate) <= now && new Date(e.endDate) >= now
  );
  const pastEvents = filteredEvents?.filter(
    (e: any) => new Date(e.endDate) < now
  );

  if (authLoading || !isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background">
      <Navbar showBackButton backHref="/dashboard" backLabel="Назад" />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Мероприятия</h1>
            <p className="text-muted-foreground">
              Хакатоны, митапы, воркшопы и конференции
            </p>
          </div>

          <Card className="glass-card border-0 mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Поиск мероприятий..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-11 rounded-xl bg-white/50 border-white/20"
                  />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-full sm:w-48 h-11 rounded-xl bg-white/50 border-white/20">
                    <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                    <SelectValue placeholder="Тип" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="all">Все типы</SelectItem>
                    {Object.entries(eventTypeConfig).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 h-12 rounded-xl bg-white/50">
              <TabsTrigger value="upcoming" className="rounded-lg data-[state=active]:bg-white gap-2">
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">Предстоящие</span>
                <span className="sm:hidden">Скоро</span>
                {(upcomingEvents?.length ?? 0) > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {upcomingEvents?.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="ongoing" className="rounded-lg data-[state=active]:bg-white gap-2">
                <Zap className="w-4 h-4" />
                <span className="hidden sm:inline">Сейчас</span>
                <span className="sm:hidden">Live</span>
                {(ongoingEvents?.length ?? 0) > 0 && (
                  <Badge className="ml-1 bg-green-500 text-white">
                    {ongoingEvents?.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="past" className="rounded-lg data-[state=active]:bg-white gap-2">
                <Clock className="w-4 h-4" />
                <span className="hidden sm:inline">Прошедшие</span>
                <span className="sm:hidden">Архив</span>
              </TabsTrigger>
            </TabsList>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                <TabsContent value="upcoming">
                  {!upcomingEvents?.length ? (
                    <Card className="glass-card border-0 text-center p-8">
                      <Calendar className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                      <h3 className="text-lg font-semibold mb-2">Нет предстоящих мероприятий</h3>
                      <p className="text-muted-foreground">
                        Следите за обновлениями!
                      </p>
                    </Card>
                  ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {upcomingEvents.map((event: any, index: number) => (
                        <EventCard key={event.id} event={event} index={index} />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="ongoing">
                  {!ongoingEvents?.length ? (
                    <Card className="glass-card border-0 text-center p-8">
                      <Zap className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                      <h3 className="text-lg font-semibold mb-2">Нет активных мероприятий</h3>
                      <p className="text-muted-foreground">
                        Сейчас не проходит ни одно мероприятие
                      </p>
                    </Card>
                  ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {ongoingEvents.map((event: any, index: number) => (
                        <EventCard key={event.id} event={event} index={index} />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="past">
                  {!pastEvents?.length ? (
                    <Card className="glass-card border-0 text-center p-8">
                      <Clock className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                      <h3 className="text-lg font-semibold mb-2">Нет прошедших мероприятий</h3>
                      <p className="text-muted-foreground">
                        История мероприятий пуста
                      </p>
                    </Card>
                  ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {pastEvents.map((event: any, index: number) => (
                        <EventCard key={event.id} event={event} index={index} />
                      ))}
                    </div>
                  )}
                </TabsContent>
              </>
            )}
          </Tabs>
        </motion.div>
      </main>
    </div>
  );
}

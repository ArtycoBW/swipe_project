'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { usersApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/ui/logo';
import { PortfolioShowcase } from '@/components/portfolio-showcase';
import { UserRatingCard, UserRatingBadge } from '@/components/member-rating';
import {
  ArrowLeft,
  Loader2,
  User,
  Mail,
  MapPin,
  Calendar,
  Clock,
  Link as LinkIcon,
  Github,
  Linkedin,
  Globe,
  MessageCircle,
  Star,
  FolderOpen,
  Award,
  Target,
  Sparkles,
  XCircle,
} from 'lucide-react';

const roleLabels: Record<string, string> = {
  DEVELOPER: 'Разработчик',
  DESIGNER: 'Дизайнер',
  MANAGER: 'Менеджер',
  MARKETER: 'Маркетолог',
  ANALYST: 'Аналитик',
  OTHER: 'Другое',
};

const timeCommitmentLabels: Record<string, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  WEEKENDS: 'Выходные',
  FLEXIBLE: 'Гибкий график',
};

export default function UserProfilePage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;
  const { isAuthenticated, isLoading: authLoading, token, user } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => usersApi.getUser(userId),
    enabled: !!userId,
  });

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const isOwnProfile = user?.id === userId;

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

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : !profile ? (
          <Card className="glass-card border-0 text-center p-8">
            <XCircle className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">Пользователь не найден</h2>
            <p className="text-muted-foreground mb-6">
              Возможно, профиль был удалён или у вас нет доступа
            </p>
            <Link href="/dashboard">
              <Button className="rounded-xl">На главную</Button>
            </Link>
          </Card>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="glass-card border-0 mb-6 overflow-hidden">
              <div className="h-32 peach-gradient relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              </div>
              <CardContent className="relative -mt-16 pb-6">
                <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                  <Avatar className="w-24 h-24 border-4 border-white shadow-lg">
                    <AvatarImage src={profile.avatar} />
                    <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-accent text-white">
                      {getInitials(profile.name || profile.email)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h1 className="text-2xl font-bold">
                        {profile.name || 'Без имени'}
                      </h1>
                      <UserRatingBadge userId={userId} />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      {profile.role && (
                        <Badge variant="secondary">
                          {roleLabels[profile.role] || profile.role}
                        </Badge>
                      )}
                      {profile.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {profile.location}
                        </span>
                      )}
                      {profile.timeCommitment && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {timeCommitmentLabels[profile.timeCommitment]}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {isOwnProfile && (
                      <Link href="/profile">
                        <Button variant="outline" className="rounded-xl gap-2">
                          Редактировать
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="about" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3 h-12 rounded-xl bg-white/50">
                <TabsTrigger value="about" className="rounded-lg data-[state=active]:bg-white">
                  <User className="w-4 h-4 mr-2" />
                  О себе
                </TabsTrigger>
                <TabsTrigger value="portfolio" className="rounded-lg data-[state=active]:bg-white">
                  <FolderOpen className="w-4 h-4 mr-2" />
                  Портфолио
                </TabsTrigger>
                <TabsTrigger value="rating" className="rounded-lg data-[state=active]:bg-white">
                  <Star className="w-4 h-4 mr-2" />
                  Рейтинг
                </TabsTrigger>
              </TabsList>

              <TabsContent value="about">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-6">

                    <Card className="glass-card border-0">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-primary" />
                          О себе
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {profile.bio ? (
                          <p className="text-muted-foreground whitespace-pre-wrap">
                            {profile.bio}
                          </p>
                        ) : (
                          <p className="text-muted-foreground italic">
                            Пользователь пока не добавил описание
                          </p>
                        )}
                      </CardContent>
                    </Card>

                    <Card className="glass-card border-0">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Target className="w-5 h-5 text-primary" />
                          Навыки
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {profile.skills?.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {profile.skills.map((userSkill: any) => (
                              <Badge
                                key={userSkill.id}
                                variant="secondary"
                                className="px-3 py-1.5"
                              >
                                {userSkill.skill.name}
                                {userSkill.level > 1 && (
                                  <span className="ml-1 text-primary">
                                    Lv.{userSkill.level}
                                  </span>
                                )}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <p className="text-muted-foreground italic">
                            Навыки не указаны
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </div>

                  <div className="space-y-4">
                    <Card className="glass-card border-0">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Контакты</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-3 text-sm">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          <span className="truncate">{profile.email}</span>
                        </div>
                        {profile.createdAt && (
                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4" />
                            <span>
                              На платформе с{' '}
                              {new Date(profile.createdAt).toLocaleDateString('ru-RU', {
                                month: 'long',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        )}
                      </CardContent>
                    </Card>


                    {(profile.github || profile.linkedin || profile.website) && (
                      <Card className="glass-card border-0">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm">Ссылки</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {profile.github && (
                            <a
                              href={
                                profile.github.startsWith('http')
                                  ? profile.github
                                  : `https://github.com/${profile.github}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-3 text-sm hover:text-primary transition-colors"
                            >
                              <Github className="w-4 h-4" />
                              <span className="truncate">GitHub</span>
                            </a>
                          )}
                          {profile.linkedin && (
                            <a
                              href={
                                profile.linkedin.startsWith('http')
                                  ? profile.linkedin
                                  : `https://linkedin.com/in/${profile.linkedin}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-3 text-sm hover:text-primary transition-colors"
                            >
                              <Linkedin className="w-4 h-4" />
                              <span className="truncate">LinkedIn</span>
                            </a>
                          )}
                          {profile.website && (
                            <a
                              href={
                                profile.website.startsWith('http')
                                  ? profile.website
                                  : `https://${profile.website}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-3 text-sm hover:text-primary transition-colors"
                            >
                              <Globe className="w-4 h-4" />
                              <span className="truncate">Сайт</span>
                            </a>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    <Card className="glass-card border-0">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Статистика</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="text-center p-3 rounded-xl bg-primary/5">
                            <p className="text-2xl font-bold text-primary">
                              {profile._count?.teams || 0}
                            </p>
                            <p className="text-xs text-muted-foreground">Команд</p>
                          </div>
                          <div className="text-center p-3 rounded-xl bg-primary/5">
                            <p className="text-2xl font-bold text-primary">
                              {profile._count?.projects || 0}
                            </p>
                            <p className="text-xs text-muted-foreground">Проектов</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="portfolio">
                <PortfolioShowcase userId={userId} isOwner={isOwnProfile} />
              </TabsContent>

              <TabsContent value="rating">
                <UserRatingCard userId={userId} />
              </TabsContent>
            </Tabs>
          </motion.div>
        )}
      </main>
    </div>
  );
}

'use client';

import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { VisuallyHidden } from '@/components/ui/visually-hidden';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { UserRatingBadge } from '@/components/member-rating';
import { PortfolioShowcase } from '@/components/portfolio-showcase';
import {
  Loader2,
  User,
  Mail,
  MapPin,
  Calendar,
  Clock,
  Github,
  Linkedin,
  Globe,
  MessageCircle,
  Target,
  Sparkles,
  ExternalLink,
  FolderOpen,
  Star,
} from 'lucide-react';
import Link from 'next/link';

interface UserProfileModalProps {
  userId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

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

export function UserProfileModal({ userId, open, onOpenChange }: UserProfileModalProps) {
  const { data: profile, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => usersApi.getUser(userId!),
    enabled: !!userId && open,
  });

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        {isLoading ? (
          <>
            <VisuallyHidden>
              <DialogTitle>Загрузка профиля</DialogTitle>
            </VisuallyHidden>
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          </>
        ) : !profile ? (
          <>
            <VisuallyHidden>
              <DialogTitle>Профиль не найден</DialogTitle>
            </VisuallyHidden>
            <div className="text-center py-8">
              <p className="text-muted-foreground">Пользователь не найден</p>
            </div>
          </>
        ) : (
          <>
            <DialogHeader className="pb-4">
              <div className="flex items-start gap-4">
                <Avatar className="w-20 h-20 border-2 border-white shadow-md">
                  <AvatarImage src={profile.avatar} />
                  <AvatarFallback className="text-xl bg-gradient-to-br from-primary to-accent text-white">
                    {getInitials(profile.name || profile.email)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <DialogTitle className="text-2xl">
                      {profile.name || 'Без имени'}
                    </DialogTitle>
                    <UserRatingBadge userId={userId!} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-2">
                    {profile.role && (
                      <Badge variant="secondary">
                        {roleLabels[profile.role] || profile.role}
                      </Badge>
                    )}
                    {profile.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {profile.location}
                      </span>
                    )}
                    {profile.timeCommitment && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {timeCommitmentLabels[profile.timeCommitment]}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/users/${userId}`} onClick={() => onOpenChange(false)}>
                      <Button size="sm" variant="outline" className="rounded-lg gap-1">
                        <ExternalLink className="w-3 h-3" />
                        Открыть
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </DialogHeader>

            <Separator className="my-4" />

            <Tabs defaultValue="about" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="about">
                  <User className="w-4 h-4 mr-1" />
                  О себе
                </TabsTrigger>
                <TabsTrigger value="portfolio">
                  <FolderOpen className="w-4 h-4 mr-1" />
                  Портфолио
                </TabsTrigger>
                <TabsTrigger value="contacts">
                  <Mail className="w-4 h-4 mr-1" />
                  Контакты
                </TabsTrigger>
              </TabsList>

              <TabsContent value="about" className="space-y-4 mt-4">
                {profile.bio && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-primary" />
                        О себе
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                        {profile.bio}
                      </p>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Target className="w-4 h-4 text-primary" />
                      Навыки
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {profile.skills?.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {profile.skills.map((userSkill: any) => (
                          <Badge key={userSkill.id} variant="secondary" className="text-xs">
                            {userSkill.skill.name}
                            {userSkill.level > 1 && (
                              <span className="ml-1 text-primary">Lv.{userSkill.level}</span>
                            )}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">Навыки не указаны</p>
                    )}
                  </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-3">
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <p className="text-2xl font-bold text-primary">
                        {profile._count?.teams || 0}
                      </p>
                      <p className="text-xs text-muted-foreground">Команд</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6 text-center">
                      <p className="text-2xl font-bold text-primary">
                        {profile._count?.projects || 0}
                      </p>
                      <p className="text-xs text-muted-foreground">Проектов</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="portfolio" className="mt-4">
                <PortfolioShowcase userId={userId!} isOwner={false} />
              </TabsContent>

              <TabsContent value="contacts" className="space-y-4 mt-4">
                <Card>
                  <CardContent className="pt-6 space-y-3">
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
                  <Card>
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
                          <ExternalLink className="w-3 h-3 ml-auto" />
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
                          <ExternalLink className="w-3 h-3 ml-auto" />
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
                          <ExternalLink className="w-3 h-3 ml-auto" />
                        </a>
                      )}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

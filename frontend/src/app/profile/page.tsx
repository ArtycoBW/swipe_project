'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { usersApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Logo } from '@/components/ui/logo';
import { toast } from '@/hooks/use-toast';
import {
  ArrowLeft,
  User,
  Briefcase,
  Github,
  Linkedin,
  Globe,
  Save,
  Loader2,
  X,
  Sparkles,
  Code,
  Clock,
  MessageCircle,
} from 'lucide-react';

const roles = [
  { value: 'DEVELOPER', label: 'Разработчик' },
  { value: 'DESIGNER', label: 'Дизайнер' },
  { value: 'PM', label: 'Менеджер проекта' },
  { value: 'ANALYST', label: 'Аналитик' },
  { value: 'QA', label: 'Тестировщик' },
  { value: 'DEVOPS', label: 'DevOps' },
  { value: 'OTHER', label: 'Другое' },
];

export default function ProfilePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, token, user } = useAuth();
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [role, setRole] = useState('DEVELOPER');
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [telegram, setTelegram] = useState('');
  const [portfolio, setPortfolio] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<{ skillId: string; level: number }[]>([]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => usersApi.getMe(token!),
    enabled: !!token,
  });

  const { data: skills } = useQuery({
    queryKey: ['skills'],
    queryFn: () => usersApi.getSkills(),
  });

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setBio(profile.bio || '');
      setRole(profile.role || 'DEVELOPER');
      setHoursPerWeek(profile.hoursPerWeek || 10);
      setGithub(profile.github || '');
      setLinkedin(profile.linkedin || '');
      setTelegram(profile.telegram || '');
      setPortfolio(profile.portfolio || '');
      setSelectedSkills(
        profile.skills?.map((s: any) => ({ skillId: s.skill.id, level: s.level || 3 })) || []
      );
    }
  }, [profile]);

  const updateProfileMutation = useMutation({
    mutationFn: (data: any) => usersApi.updateMe(token!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateSkillsMutation = useMutation({
    mutationFn: (skills: { skillId: string; level: number }[]) =>
      usersApi.updateSkills(token!, skills),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await updateProfileMutation.mutateAsync({
        name: name || undefined,
        bio: bio || undefined,
        role,
        hoursPerWeek,
        github: github || undefined,
        linkedin: linkedin || undefined,
        telegram: telegram || undefined,
        portfolio: portfolio || undefined,
      });

      await updateSkillsMutation.mutateAsync(selectedSkills);

      toast({
        title: 'Профиль обновлён',
        description: 'Изменения успешно сохранены',
      });
    } catch (error) {
    }
  };

  const toggleSkill = (skillId: string) => {
    setSelectedSkills((prev) => {
      const exists = prev.find((s) => s.skillId === skillId);
      if (exists) {
        return prev.filter((s) => s.skillId !== skillId);
      }
      return [...prev, { skillId, level: 3 }];
    });
  };

  const updateSkillLevel = (skillId: string, level: number) => {
    setSelectedSkills((prev) =>
      prev.map((s) => (s.skillId === skillId ? { ...s, level } : s))
    );
  };

  const isSkillSelected = (skillId: string) =>
    selectedSkills.some((s) => s.skillId === skillId);

  const getSkillLevel = (skillId: string) =>
    selectedSkills.find((s) => s.skillId === skillId)?.level || 3;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const isLoading = updateProfileMutation.isPending || updateSkillsMutation.isPending;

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
        {profileLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="glass-card border-0 mb-6 overflow-hidden">
              <div className="h-24 peach-gradient" />
              <CardContent className="relative pt-0 pb-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 -mt-12">
                  <Avatar className="w-24 h-24 border-4 border-white shadow-lg">
                    <AvatarImage src={profile?.avatar} />
                    <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-accent text-white">
                      {getInitials(name || user?.email || 'U')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-center sm:text-left flex-1">
                    <h1 className="text-2xl font-bold">{name || 'Без имени'}</h1>
                    <p className="text-muted-foreground">{user?.email}</p>
                    <div className="flex flex-wrap gap-2 mt-2 justify-center sm:justify-start">
                      <Badge variant="secondary" className="gap-1">
                        <Briefcase className="w-3 h-3" />
                        {roles.find((r) => r.value === role)?.label}
                      </Badge>
                      <Badge variant="outline" className="gap-1">
                        <Clock className="w-3 h-3" />
                        {hoursPerWeek} ч/нед
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <form onSubmit={handleSubmit}>
              <Tabs defaultValue="basic" className="space-y-6">
                <TabsList className="grid w-full grid-cols-3 h-12 rounded-xl bg-white/50">
                  <TabsTrigger value="basic" className="rounded-lg data-[state=active]:bg-white">
                    Основное
                  </TabsTrigger>
                  <TabsTrigger value="skills" className="rounded-lg data-[state=active]:bg-white">
                    Навыки
                  </TabsTrigger>
                  <TabsTrigger value="links" className="rounded-lg data-[state=active]:bg-white">
                    Ссылки
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="basic">
                  <Card className="glass-card border-0">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <User className="w-5 h-5 text-primary" />
                        Основная информация
                      </CardTitle>
                      <CardDescription>
                        Расскажите о себе, чтобы другие участники могли вас найти
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Имя</Label>
                          <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ваше имя"
                            className="h-11 rounded-xl"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="role">Роль</Label>
                          <Select value={role} onValueChange={setRole}>
                            <SelectTrigger className="h-11 rounded-xl">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl">
                              {roles.map((r) => (
                                <SelectItem key={r.value} value={r.value}>
                                  {r.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="hours">Доступность (часов в неделю): {hoursPerWeek}</Label>
                        <input
                          type="range"
                          id="hours"
                          min="1"
                          max="80"
                          value={hoursPerWeek}
                          onChange={(e) => setHoursPerWeek(parseInt(e.target.value))}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>1 час</span>
                          <span>40 часов</span>
                          <span>80 часов</span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="bio">О себе</Label>
                        <Textarea
                          id="bio"
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                          placeholder="Расскажите о своём опыте и интересах..."
                          className="min-h-[120px] rounded-xl resize-none"
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="skills">
                  <Card className="glass-card border-0">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Code className="w-5 h-5 text-primary" />
                        Навыки
                      </CardTitle>
                      <CardDescription>
                        Выберите навыки и укажите уровень владения (1-5)
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {selectedSkills.length > 0 && (
                        <div className="mb-4">
                          <Label className="text-sm text-muted-foreground mb-2 block">
                            Выбранные навыки ({selectedSkills.length})
                          </Label>
                          <div className="space-y-2">
                            {selectedSkills.map(({ skillId }) => {
                              const skill = skills?.find((s: any) => s.id === skillId);
                              return skill ? (
                                <div
                                  key={skillId}
                                  className="flex items-center justify-between p-3 rounded-xl bg-primary/5"
                                >
                                  <div className="flex items-center gap-2">
                                    <Badge className="bg-primary text-white">
                                      {skill.name}
                                    </Badge>
                                    <span className="text-sm text-muted-foreground">
                                      {skill.category}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <div className="flex gap-1">
                                      {[1, 2, 3, 4, 5].map((level) => (
                                        <button
                                          key={level}
                                          type="button"
                                          onClick={() => updateSkillLevel(skillId, level)}
                                          className={`w-6 h-6 rounded-full text-xs font-medium transition-colors ${
                                            getSkillLevel(skillId) >= level
                                              ? 'bg-primary text-white'
                                              : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                                          }`}
                                        >
                                          {level}
                                        </button>
                                      ))}
                                    </div>
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8"
                                      onClick={() => toggleSkill(skillId)}
                                    >
                                      <X className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>
                              ) : null;
                            })}
                          </div>
                        </div>
                      )}

                      <Separator className="my-4" />

                      <div className="space-y-4">
                        {['Языки программирования', 'Фреймворки', 'Базы данных', 'Инструменты', 'Soft Skills'].map(
                          (category) => {
                            const categorySkills = skills?.filter(
                              (s: any) => s.category === category
                            );
                            if (!categorySkills?.length) return null;
                            return (
                              <div key={category}>
                                <Label className="text-sm text-muted-foreground mb-2 block">
                                  {category}
                                </Label>
                                <div className="flex flex-wrap gap-2">
                                  {categorySkills.map((skill: any) => (
                                    <Badge
                                      key={skill.id}
                                      variant={
                                        isSkillSelected(skill.id)
                                          ? 'default'
                                          : 'outline'
                                      }
                                      className={`cursor-pointer transition-all ${
                                        isSkillSelected(skill.id)
                                          ? 'bg-primary hover:bg-primary/90'
                                          : 'hover:bg-primary/10'
                                      }`}
                                      onClick={() => toggleSkill(skill.id)}
                                    >
                                      {isSkillSelected(skill.id) && (
                                        <Sparkles className="w-3 h-3 mr-1" />
                                      )}
                                      {skill.name}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            );
                          }
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="links">
                  <Card className="glass-card border-0">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Globe className="w-5 h-5 text-primary" />
                        Ссылки
                      </CardTitle>
                      <CardDescription>
                        Добавьте ссылки на свои профили
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="github" className="flex items-center gap-2">
                          <Github className="w-4 h-4" />
                          GitHub
                        </Label>
                        <Input
                          id="github"
                          value={github}
                          onChange={(e) => setGithub(e.target.value)}
                          placeholder="https://github.com/username"
                          className="h-11 rounded-xl"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="linkedin" className="flex items-center gap-2">
                          <Linkedin className="w-4 h-4" />
                          LinkedIn
                        </Label>
                        <Input
                          id="linkedin"
                          value={linkedin}
                          onChange={(e) => setLinkedin(e.target.value)}
                          placeholder="https://linkedin.com/in/username"
                          className="h-11 rounded-xl"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="telegram" className="flex items-center gap-2">
                          <MessageCircle className="w-4 h-4" />
                          Telegram
                        </Label>
                        <Input
                          id="telegram"
                          value={telegram}
                          onChange={(e) => setTelegram(e.target.value)}
                          placeholder="@username"
                          className="h-11 rounded-xl"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="portfolio" className="flex items-center gap-2">
                          <Globe className="w-4 h-4" />
                          Портфолио
                        </Label>
                        <Input
                          id="portfolio"
                          value={portfolio}
                          onChange={(e) => setPortfolio(e.target.value)}
                          placeholder="https://your-website.com"
                          className="h-11 rounded-xl"
                        />
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-6"
              >
                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl text-base font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Save className="w-5 h-5 mr-2" />
                      Сохранить изменения
                    </>
                  )}
                </Button>
              </motion.div>
            </form>
          </motion.div>
        )}
      </main>
    </div>
  );
}

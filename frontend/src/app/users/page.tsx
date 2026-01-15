'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { usersApi, SearchedUser } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Logo } from '@/components/ui/logo';
import {
  ArrowLeft,
  Loader2,
  Search,
  Filter,
  Users,
  Star,
  Clock,
  Code,
  Palette,
  Briefcase,
  TrendingUp,
  BarChart,
  UserCircle,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

const roleConfig: Record<string, { label: string; icon: any; color: string }> = {
  DEVELOPER: { label: 'Разработчик', icon: Code, color: 'bg-blue-100 text-blue-700' },
  DESIGNER: { label: 'Дизайнер', icon: Palette, color: 'bg-purple-100 text-purple-700' },
  MANAGER: { label: 'Менеджер', icon: Briefcase, color: 'bg-green-100 text-green-700' },
  MARKETER: { label: 'Маркетолог', icon: TrendingUp, color: 'bg-orange-100 text-orange-700' },
  ANALYST: { label: 'Аналитик', icon: BarChart, color: 'bg-cyan-100 text-cyan-700' },
  OTHER: { label: 'Другое', icon: UserCircle, color: 'bg-gray-100 text-gray-700' },
};

const UserCard = ({ user, index }: { user: SearchedUser; index: number }) => {
  const roleInfo = roleConfig[user.role] || roleConfig.OTHER;
  const RoleIcon = roleInfo.icon;

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const topSkills = user.skills?.slice(0, 4) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4 }}
    >
      <Link href={`/users/${user.id}`}>
        <Card className="glass-card border-0 overflow-hidden h-full hover:shadow-xl transition-shadow cursor-pointer">
          <CardContent className="p-5">
            <div className="flex items-start gap-4">
              <Avatar className="w-14 h-14 border-2 border-white shadow-md">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white font-semibold">
                  {getInitials(user.name || 'U')}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-lg truncate">{user.name}</h3>
                  {user.averageRating > 0 && (
                    <div className="flex items-center gap-1 text-yellow-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm font-medium">{user.averageRating}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <Badge className={`${roleInfo.color} text-xs`}>
                    <RoleIcon className="w-3 h-3 mr-1" />
                    {roleInfo.label}
                  </Badge>
                  {user.hoursPerWeek && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {user.hoursPerWeek}ч/нед
                    </span>
                  )}
                </div>

                {user.bio && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {user.bio}
                  </p>
                )}

                {topSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {topSkills.map((us) => (
                      <Badge key={us.id} variant="secondary" className="text-xs">
                        {us.skill.name}
                      </Badge>
                    ))}
                    {user.skills.length > 4 && (
                      <Badge variant="outline" className="text-xs">
                        +{user.skills.length - 4}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2 mt-4 pt-4 border-t border-white/20">
              <Button className="flex-1 rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90">
                Профиль
              </Button>
              <Button variant="outline" size="icon" className="rounded-xl">
                <MessageCircle className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
};

export default function UsersSearchPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    setPage(1);
  }, [roleFilter, selectedSkills]);

  const { data: skills } = useQuery({
    queryKey: ['skills'],
    queryFn: () => usersApi.getSkills(),
  });

  const { data: searchResult, isLoading } = useQuery({
    queryKey: ['users-search', debouncedQuery, roleFilter, selectedSkills, page],
    queryFn: () =>
      usersApi.search({
        query: debouncedQuery || undefined,
        role: roleFilter !== 'all' ? roleFilter : undefined,
        skills: selectedSkills.length > 0 ? selectedSkills : undefined,
        page,
        limit: 12,
      }),
    enabled: isAuthenticated,
  });

  const users = searchResult?.data || [];
  const meta = searchResult?.meta;

  const toggleSkill = (skillName: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skillName)
        ? prev.filter((s) => s !== skillName)
        : [...prev, skillName]
    );
  };

  const clearFilters = () => {
    setSearchQuery('');
    setRoleFilter('all');
    setSelectedSkills([]);
    setPage(1);
  };

  const hasActiveFilters = searchQuery || roleFilter !== 'all' || selectedSkills.length > 0;

  const skillsByCategory = skills?.reduce((acc: Record<string, any[]>, skill: any) => {
    if (!acc[skill.category]) {
      acc[skill.category] = [];
    }
    acc[skill.category].push(skill);
    return acc;
  }, {}) || {};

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
            <span className="font-medium hidden sm:inline">Назад</span>
          </Link>
          <Logo size="sm" />
          <div className="w-20" />
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Поиск участников</h1>
            <p className="text-muted-foreground">
              Найдите разработчиков, дизайнеров и специалистов для вашего проекта
            </p>
          </div>

          <Card className="glass-card border-0 mb-6">
            <CardContent className="p-4 space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Поиск по имени или описанию..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-11 rounded-xl bg-white/50 border-white/20"
                  />
                </div>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-full sm:w-48 h-11 rounded-xl bg-white/50 border-white/20">
                    <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                    <SelectValue placeholder="Роль" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="all">Все роли</SelectItem>
                    {Object.entries(roleConfig).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {Object.keys(skillsByCategory).length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">
                      Фильтр по навыкам
                    </span>
                    {hasActiveFilters && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearFilters}
                        className="text-xs h-7"
                      >
                        <X className="w-3 h-3 mr-1" />
                        Сбросить
                      </Button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(skillsByCategory)
                      .slice(0, 3)
                      .flatMap(([_, categorySkills]: [string, any[]]) =>
                        categorySkills.slice(0, 5).map((skill: any) => (
                          <Badge
                            key={skill.id}
                            variant={selectedSkills.includes(skill.name) ? 'default' : 'outline'}
                            className={`cursor-pointer transition-colors ${
                              selectedSkills.includes(skill.name)
                                ? 'bg-primary text-white'
                                : 'hover:bg-primary/10'
                            }`}
                            onClick={() => toggleSkill(skill.name)}
                          >
                            {skill.name}
                          </Badge>
                        ))
                      )}
                  </div>
                </div>
              )}

              {selectedSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-white/20">
                  <span className="text-sm text-muted-foreground">Выбрано:</span>
                  {selectedSkills.map((skill) => (
                    <Badge
                      key={skill}
                      className="bg-primary text-white cursor-pointer gap-1"
                      onClick={() => toggleSkill(skill)}
                    >
                      {skill}
                      <X className="w-3 h-3" />
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {meta && (
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                Найдено: <span className="font-medium text-foreground">{meta.total}</span> участников
              </p>
              {meta.totalPages > 1 && (
                <p className="text-sm text-muted-foreground">
                  Страница {meta.page} из {meta.totalPages}
                </p>
              )}
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : users.length === 0 ? (
            <Card className="glass-card border-0 text-center p-8">
              <Users className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
              <h3 className="text-lg font-semibold mb-2">Участники не найдены</h3>
              <p className="text-muted-foreground mb-4">
                Попробуйте изменить параметры поиска
              </p>
              {hasActiveFilters && (
                <Button variant="outline" onClick={clearFilters} className="rounded-xl">
                  Сбросить фильтры
                </Button>
              )}
            </Card>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                {users.map((user, index) => (
                  <UserCard key={user.id} user={user} index={index} />
                ))}
              </div>

              {meta && meta.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-xl"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, meta.totalPages) }, (_, i) => {
                      let pageNum: number;
                      if (meta.totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= meta.totalPages - 2) {
                        pageNum = meta.totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }
                      return (
                        <Button
                          key={pageNum}
                          variant={page === pageNum ? 'default' : 'outline'}
                          size="icon"
                          className={`rounded-xl w-10 h-10 ${
                            page === pageNum ? 'bg-primary' : ''
                          }`}
                          onClick={() => setPage(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-xl"
                    disabled={page === meta.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
}

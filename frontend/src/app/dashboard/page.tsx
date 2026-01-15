'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { usersApi, projectsApi, teamsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Rocket,
  Users,
  Plus,
  Search,
  MessageCircle,
  LogOut,
  ChevronRight,
  Sparkles,
  FolderOpen,
  UserCircle,
  Trophy,
  Bell,
  Zap,
  ArrowUpRight,
} from 'lucide-react';
import { NotificationBell } from '@/components/notification-bell';

const StatCard = ({
  icon: Icon,
  title,
  description,
  value,
  actionLabel,
  actionHref,
  delay = 0,
  gradient,
}: {
  icon: any;
  title: string;
  description: string;
  value: number;
  actionLabel: string;
  actionHref: string;
  delay?: number;
  gradient: string;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    whileHover={{ y: -4, transition: { duration: 0.2 } }}
    className="group relative"
  >
    <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-accent/30 rounded-3xl blur-lg opacity-0 group-hover:opacity-60 transition-opacity duration-500" />

    <Card className="relative glass-card border-0 rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-300">
      <div className={`absolute top-0 right-0 w-32 h-32 ${gradient} rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity`} />

      <CardHeader className="pb-3 relative z-10">
        <div className="flex items-center justify-between">
          <motion.div
            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300"
            whileHover={{ rotate: [0, -5, 5, 0] }}
          >
            <Icon className="w-7 h-7 text-primary" />
          </motion.div>
          <motion.span
            className="text-4xl font-black text-gradient"
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ delay: delay + 0.2, type: 'spring', stiffness: 200 }}
          >
            {value}
          </motion.span>
        </div>
      </CardHeader>
      <CardContent className="relative z-10">
        <CardTitle className="text-lg font-bold mb-1">{title}</CardTitle>
        <CardDescription className="text-sm mb-4">{description}</CardDescription>
        <Link href={actionHref}>
          <Button
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all shadow-lg hover:shadow-xl font-semibold gap-2 group/btn"
          >
            {actionLabel}
            <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  </motion.div>
);

const ProjectCard = ({ project, delay = 0 }: { project: any; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    whileHover={{ y: -4, scale: 1.01, transition: { duration: 0.2 } }}
    className="group relative"
  >
    <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-accent/20 rounded-2xl blur opacity-0 group-hover:opacity-60 transition-opacity" />

    <Card className="relative glass-card border-0 h-full rounded-2xl overflow-hidden hover:shadow-lg transition-all">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-primary/10 to-accent/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />

      <CardHeader className="pb-2 relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-3 py-1 rounded-full text-xs bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 font-semibold">
            {project.status === 'RECRUITING' ? 'Набор' : project.status}
          </span>
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Users className="w-3 h-3" />
            {project.team?.members?.length || 0}
          </span>
        </div>
        <CardTitle className="text-lg line-clamp-1 group-hover:text-primary transition-colors">{project.title}</CardTitle>
      </CardHeader>
      <CardContent className="relative z-10">
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {project.description}
        </p>
        <Link href={`/projects/${project.id}`}>
          <Button
            variant="ghost"
            className="p-0 h-auto text-primary hover:text-primary/80 font-semibold gap-1 group/btn"
          >
            Подробнее
            <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  </motion.div>
);

const QuickAction = ({ href, icon: Icon, label, delay }: { href: string; icon: any; label: string; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay, duration: 0.3 }}
    whileHover={{ scale: 1.03 }}
    whileTap={{ scale: 0.98 }}
  >
    <Link href={href}>
      <Button
        variant="outline"
        className="rounded-2xl gap-2 border-2 bg-white/60 hover:bg-white hover:border-primary/50 hover:shadow-lg transition-all h-12 px-5 font-semibold"
      >
        <Icon className="w-4 h-4" />
        {label}
      </Button>
    </Link>
  </motion.div>
);

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, token, user, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, isLoading, router]);

  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: () => usersApi.getMe(token!),
    enabled: !!token,
  });

  const { data: myProjects } = useQuery({
    queryKey: ['my-projects'],
    queryFn: () => projectsApi.getMy(token!),
    enabled: !!token,
  });

  const { data: myTeams } = useQuery({
    queryKey: ['my-teams'],
    queryFn: () => teamsApi.getMy(token!),
    enabled: !!token,
  });

  const { data: invitesData } = useQuery({
    queryKey: ['invites'],
    queryFn: () => teamsApi.getInvites(token!),
    enabled: !!token,
  });

  const invites = invitesData || [];

  if (isLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 -right-32 w-96 h-96 bg-gradient-to-br from-primary/10 to-accent/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 -left-32 w-96 h-96 bg-gradient-to-br from-accent/10 to-primary/10 rounded-full blur-3xl" />
      </div>

      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50 glass border-b border-white/20"
      >
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <nav className="flex items-center gap-1">
            <Link href="/swipe">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl gap-2 hover:bg-primary/10 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span className="hidden sm:inline">Свайп</span>
              </Button>
            </Link>
            <Link href="/projects">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl gap-2 hover:bg-primary/10 transition-colors"
              >
                <FolderOpen className="w-4 h-4" />
                <span className="hidden sm:inline">Проекты</span>
              </Button>
            </Link>
            <Link href="/chat">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl gap-2 hover:bg-primary/10 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Чат</span>
              </Button>
            </Link>
            <Link href="/events">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl gap-2 hover:bg-primary/10 transition-colors"
              >
                <Trophy className="w-4 h-4" />
                <span className="hidden sm:inline">События</span>
              </Button>
            </Link>
            <Link href="/profile">
              <Button
                variant="ghost"
                size="sm"
                className="rounded-xl gap-2 hover:bg-primary/10 transition-colors"
              >
                <UserCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Профиль</span>
              </Button>
            </Link>
            <NotificationBell />
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10 transition-colors ml-1"
              onClick={logout}
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </nav>
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-4xl font-black mb-3">
            Привет, <span className="text-gradient">{profile?.name || user?.email?.split('@')[0]}</span>! 👋
          </h1>
          {!profile?.name && (
            <p className="text-muted-foreground text-lg">
              <Link href="/profile" className="text-primary hover:underline font-semibold">
                Заполните профиль
              </Link>{' '}
              чтобы другие участники могли вас найти
            </p>
          )}
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <StatCard
            icon={Rocket}
            title="Мои проекты"
            description="Проекты, которые вы создали"
            value={myProjects?.length || 0}
            actionLabel="Создать проект"
            actionHref="/projects/new"
            delay={0.1}
            gradient="bg-gradient-to-br from-blue-400 to-purple-500"
          />
          <StatCard
            icon={Users}
            title="Мои команды"
            description="Команды, в которых вы участвуете"
            value={myTeams?.length || 0}
            actionLabel="Найти проект"
            actionHref="/swipe"
            delay={0.2}
            gradient="bg-gradient-to-br from-green-400 to-emerald-500"
          />
          <StatCard
            icon={Bell}
            title="Приглашения"
            description="Ожидают вашего ответа"
            value={invites?.length || 0}
            actionLabel={invites?.length ? 'Посмотреть' : 'Нет приглашений'}
            actionHref="/invites"
            delay={0.3}
            gradient="bg-gradient-to-br from-orange-400 to-red-500"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mb-12"
        >
          <h2 className="text-2xl font-bold mb-5 flex items-center gap-2">
            <Zap className="w-6 h-6 text-primary" />
            Быстрые действия
          </h2>
          <div className="flex flex-wrap gap-3">
            <QuickAction href="/projects/new" icon={Plus} label="Новый проект" delay={0.5} />
            <QuickAction href="/swipe" icon={Search} label="Искать команду" delay={0.55} />
            <QuickAction href="/users" icon={Users} label="Найти участников" delay={0.6} />
            <QuickAction href="/profile" icon={UserCircle} label="Редактировать профиль" delay={0.65} />
          </div>
        </motion.div>

        {myProjects && myProjects.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <FolderOpen className="w-6 h-6 text-primary" />
                Ваши проекты
              </h2>
              <Link href="/projects">
                <Button variant="ghost" className="text-primary gap-1 font-semibold rounded-xl group">
                  Все проекты
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {myProjects.slice(0, 6).map((project: any, index: number) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  delay={0.5 + index * 0.1}
                />
              ))}
            </div>
          </motion.div>
        )}

        {(!myProjects || myProjects.length === 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center py-16"
          >
            <motion.div
              className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-6"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Rocket className="w-12 h-12 text-primary" />
            </motion.div>
            <h3 className="text-2xl font-bold mb-3">У вас пока нет проектов</h3>
            <p className="text-muted-foreground mb-8 max-w-md mx-auto text-lg">
              Создайте свой первый проект или найдите команду для участия
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/projects/new">
                <Button className="rounded-2xl gap-2 bg-gradient-to-r from-primary to-accent h-14 px-8 text-lg font-bold shadow-xl hover:shadow-2xl transition-shadow">
                  <Plus className="w-5 h-5" />
                  Создать проект
                </Button>
              </Link>
              <Link href="/swipe">
                <Button variant="outline" className="rounded-2xl gap-2 h-14 px-8 text-lg font-bold border-2 hover:border-primary/50">
                  <Search className="w-5 h-5" />
                  Найти команду
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

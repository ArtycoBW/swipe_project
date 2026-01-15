'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  Plus,
  Search,
  Users,
  ChevronRight,
  Filter,
  Loader2,
  Sparkles,
  FolderOpen,
} from 'lucide-react';
import { projectsApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import { Logo } from '@/components/ui/logo';

const statusLabels: Record<string, { label: string; className: string }> = {
  RECRUITING: { label: 'Набор', className: 'bg-green-100 text-green-700' },
  IN_PROGRESS: { label: 'В работе', className: 'bg-blue-100 text-blue-700' },
  COMPLETED: { label: 'Завершён', className: 'bg-gray-100 text-gray-700' },
  ON_HOLD: { label: 'На паузе', className: 'bg-yellow-100 text-yellow-700' },
};

const ProjectCard = ({ project, index }: { project: any; index: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05, duration: 0.3 }}
    whileHover={{ y: -4, transition: { duration: 0.2 } }}
  >
    <Card className="glass-card border-0 h-full hover:shadow-lg transition-all group">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-lg line-clamp-1 group-hover:text-primary transition-colors">
            {project.title}
          </CardTitle>
          <Badge
            variant="secondary"
            className={`shrink-0 ${
              statusLabels[project.status]?.className || 'bg-gray-100'
            }`}
          >
            {statusLabels[project.status]?.label || project.status}
          </Badge>
        </div>
        <CardDescription className="flex items-center gap-1">
          <Users className="w-3 h-3" />
          {project.owner?.name || project.owner?.email?.split('@')[0]}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {project.description}
        </p>

        {project.tags?.length > 0 && (
          <div className="flex gap-1.5 mb-4 flex-wrap">
            {project.tags?.slice(0, 3).map((t: any) => (
              <Badge
                key={t.id}
                variant="outline"
                className="text-xs bg-primary/5 border-primary/20 text-primary"
              >
                {t.tag}
              </Badge>
            ))}
            {project.tags?.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{project.tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        <div className="flex justify-between items-center pt-2 border-t border-border/50">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            <span>
              {project.team?.members?.length || 0}/{project.maxMembers}
            </span>
          </div>
          <Link href={`/projects/${project.id}`}>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1 text-primary hover:text-primary hover:bg-primary/10"
            >
              Подробнее
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  </motion.div>
);

export default function ProjectsPage() {
  const { isAuthenticated } = useAuth();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('all');

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects', search, status],
    queryFn: () =>
      projectsApi.getAll({
        search: search || undefined,
        status: status !== 'all' ? status : undefined,
      }),
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50 glass border-b border-white/20"
      >
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/">
            <Logo size="sm" />
          </Link>
          <nav className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost" size="sm" className="rounded-xl">
                    Дашборд
                  </Button>
                </Link>
                <Link href="/swipe">
                  <Button variant="ghost" size="sm" className="rounded-xl gap-1">
                    <Sparkles className="w-4 h-4" />
                    Свайп
                  </Button>
                </Link>
              </>
            ) : (
              <Link href="/auth">
                <Button className="rounded-xl bg-gradient-to-r from-primary to-accent">
                  Войти
                </Button>
              </Link>
            )}
          </nav>
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <FolderOpen className="w-8 h-8 text-primary" />
              Проекты
            </h1>
            <p className="text-muted-foreground mt-1">
              Найдите интересный проект или создайте свой
            </p>
          </div>
          {isAuthenticated && (
            <Link href="/projects/new">
              <Button className="rounded-xl gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90">
                <Plus className="w-4 h-4" />
                Создать проект
              </Button>
            </Link>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-4 mb-8"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              placeholder="Поиск проектов..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11 rounded-xl bg-white/50 border-white/20"
            />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-full sm:w-48 h-11 rounded-xl bg-white/50 border-white/20">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Статус" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="all">Все статусы</SelectItem>
              <SelectItem value="RECRUITING">Набор</SelectItem>
              <SelectItem value="IN_PROGRESS">В работе</SelectItem>
              <SelectItem value="COMPLETED">Завершённые</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {isLoading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Загружаем проекты...</p>
          </motion.div>
        ) : projects?.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <Card className="glass-card border-0 max-w-md mx-auto p-8">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Проекты не найдены</h3>
              <p className="text-muted-foreground mb-6">
                Попробуйте изменить параметры поиска или создайте свой проект
              </p>
              {isAuthenticated && (
                <Link href="/projects/new">
                  <Button className="rounded-xl gap-2 bg-gradient-to-r from-primary to-accent">
                    <Plus className="w-4 h-4" />
                    Создать проект
                  </Button>
                </Link>
              )}
            </Card>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects?.map((project: any, index: number) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

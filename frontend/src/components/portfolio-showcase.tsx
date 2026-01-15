'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { portfolioApi, PortfolioProject } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  ExternalLink,
  Github,
  Loader2,
  FolderOpen,
  Calendar,
  Users,
  Star,
  Eye,
  Link as LinkIcon,
  Code,
  Sparkles,
  Pencil,
  Trash2,
  Plus,
} from 'lucide-react';
import { PortfolioForm } from './portfolio-form';
import { useToast } from '@/hooks/use-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface PortfolioShowcaseProps {
  userId: string;
  isOwner?: boolean;
}

const ProjectCard = ({
  project,
  index,
  onClick,
  isOwner,
  onEdit,
  onDelete,
}: {
  project: PortfolioProject;
  index: number;
  onClick: () => void;
  isOwner?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -4 }}
      className="cursor-pointer relative"
    >
      {isOwner && (
        <div className="absolute top-2 right-2 z-10 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="icon"
            variant="secondary"
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow-md"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.();
            }}
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="w-8 h-8 rounded-full bg-white/90 hover:bg-destructive hover:text-white shadow-md"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.();
            }}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}
      <Card
        className="glass-card border-0 overflow-hidden h-full hover:shadow-xl transition-shadow group"
        onClick={onClick}
      >
        {project.image ? (
          <div className="h-40 bg-gray-100 relative overflow-hidden">
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          </div>
        ) : (
          <div className="h-40 peach-gradient relative">
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Code className="w-12 h-12 text-white/50" />
            </div>
          </div>
        )}

        <CardContent className="p-4">
          <h3 className="font-semibold text-lg mb-1 line-clamp-1 group-hover:text-primary transition-colors">
            {project.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {project.description}
          </p>

          <div className="flex flex-wrap gap-1 mb-3">
            {project.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {project.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{project.tags.length - 3}
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(project.completedAt).toLocaleDateString('ru-RU', {
                month: 'short',
                year: 'numeric',
              })}
            </span>
            {project.teamSize && (
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                {project.teamSize}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const ProjectDetail = ({ project }: { project: PortfolioProject }) => {
  return (
    <div className="space-y-6">
      {project.image ? (
        <div className="rounded-xl overflow-hidden">
          <img
            src={project.image}
            alt={project.title}
            className="w-full h-64 object-cover"
          />
        </div>
      ) : (
        <div className="h-48 rounded-xl peach-gradient flex items-center justify-center">
          <Code className="w-16 h-16 text-white/30" />
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold mb-2">{project.title}</h2>
        <p className="text-muted-foreground">{project.description}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <Badge key={tag} variant="secondary">
            {tag}
          </Badge>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 rounded-xl bg-primary/5">
          <p className="text-xs text-muted-foreground mb-1">Роль</p>
          <p className="font-medium">{project.role}</p>
        </div>
        <div className="p-3 rounded-xl bg-primary/5">
          <p className="text-xs text-muted-foreground mb-1">Завершён</p>
          <p className="font-medium">
            {new Date(project.completedAt).toLocaleDateString('ru-RU', {
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
        {project.teamSize && (
          <div className="p-3 rounded-xl bg-primary/5">
            <p className="text-xs text-muted-foreground mb-1">Команда</p>
            <p className="font-medium">{project.teamSize} человек</p>
          </div>
        )}
      </div>

      {project.highlights && project.highlights.length > 0 && (
        <div>
          <h4 className="font-medium mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            Достижения
          </h4>
          <ul className="space-y-2">
            {project.highlights.map((highlight, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Star className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                {highlight}
              </li>
            ))}
          </ul>
        </div>
      )}

      {project.links && (
        <div className="flex gap-2">
          {project.links.github && (
            <Button variant="outline" className="rounded-xl gap-2" asChild>
              <a href={project.links.github} target="_blank" rel="noopener noreferrer">
                <Github className="w-4 h-4" />
                GitHub
              </a>
            </Button>
          )}
          {project.links.demo && (
            <Button
              className="rounded-xl gap-2 bg-gradient-to-r from-primary to-accent"
              asChild
            >
              <a href={project.links.demo} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4" />
                Демо
              </a>
            </Button>
          )}
          {project.links.other && (
            <Button variant="outline" className="rounded-xl gap-2" asChild>
              <a href={project.links.other} target="_blank" rel="noopener noreferrer">
                <LinkIcon className="w-4 h-4" />
                Ссылка
              </a>
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export function PortfolioShowcase({ userId, isOwner = false }: PortfolioShowcaseProps) {
  const { token } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editProject, setEditProject] = useState<PortfolioProject | null>(null);
  const [deleteProject, setDeleteProject] = useState<PortfolioProject | null>(null);

  const { data: portfolio, isLoading } = useQuery({
    queryKey: ['portfolio', userId],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/portfolio/${userId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return { projects: [] };
      return res.json();
    },
    enabled: !!userId,
  });

  const deleteMutation = useMutation({
    mutationFn: (projectId: string) => portfolioApi.delete(token!, projectId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio', userId] });
      toast({
        title: 'Проект удалён',
        description: 'Проект успешно удалён из портфолио',
      });
      setDeleteProject(null);
    },
    onError: (error: Error) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleEdit = (project: PortfolioProject) => {
    setEditProject(project);
    setFormOpen(true);
  };

  const handleFormClose = (open: boolean) => {
    setFormOpen(open);
    if (!open) {
      setEditProject(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const projects = portfolio?.projects || [];

  return (
    <div>
      {isOwner && projects.length > 0 && (
        <div className="flex justify-end mb-4">
          <Button
            onClick={() => setFormOpen(true)}
            className="rounded-xl bg-gradient-to-r from-primary to-accent"
          >
            <Plus className="w-4 h-4 mr-2" />
            Добавить проект
          </Button>
        </div>
      )}

      {projects.length === 0 ? (
        <Card className="glass-card border-0 text-center p-8">
          <FolderOpen className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
          <h3 className="text-lg font-semibold mb-2">Портфолио пусто</h3>
          <p className="text-muted-foreground mb-4">
            {isOwner
              ? 'Добавьте свои лучшие проекты, чтобы показать свои навыки'
              : 'У этого пользователя пока нет проектов в портфолио'}
          </p>
          {isOwner && (
            <Button
              onClick={() => setFormOpen(true)}
              className="rounded-xl bg-gradient-to-r from-primary to-accent"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Добавить проект
            </Button>
          )}
        </Card>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project: PortfolioProject, index: number) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onClick={() => setSelectedProject(project)}
                isOwner={isOwner}
                onEdit={() => handleEdit(project)}
                onDelete={() => setDeleteProject(project)}
              />
            ))}
          </div>

          <Dialog
            open={!!selectedProject}
            onOpenChange={(open) => !open && setSelectedProject(null)}
          >
            <DialogContent className="max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-primary" />
                  Детали проекта
                </DialogTitle>
              </DialogHeader>
              {selectedProject && <ProjectDetail project={selectedProject} />}
            </DialogContent>
          </Dialog>
        </>
      )}

      <PortfolioForm
        open={formOpen}
        onOpenChange={handleFormClose}
        editProject={editProject}
        userId={userId}
      />

      <AlertDialog open={!!deleteProject} onOpenChange={(open) => !open && setDeleteProject(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить проект?</AlertDialogTitle>
            <AlertDialogDescription>
              Проект &quot;{deleteProject?.title}&quot; будет удалён из вашего портфолио.
              Это действие нельзя отменить.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Отмена</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl bg-destructive hover:bg-destructive/90"
              onClick={() => deleteProject && deleteMutation.mutate(deleteProject.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Удаление...
                </>
              ) : (
                'Удалить'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export function PortfolioPreview({ userId }: { userId: string }) {
  const { token } = useAuth();

  const { data: portfolio } = useQuery({
    queryKey: ['portfolio-preview', userId],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/portfolio/${userId}?limit=3`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) return { projects: [], total: 0 };
      return res.json();
    },
    enabled: !!userId,
  });

  if (!portfolio?.projects?.length) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-primary" />
          Портфолио
        </h4>
        {portfolio.total > 3 && (
          <Badge variant="secondary" className="text-xs">
            +{portfolio.total - 3}
          </Badge>
        )}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {portfolio.projects.slice(0, 3).map((project: PortfolioProject) => (
          <div
            key={project.id}
            className="aspect-video rounded-lg overflow-hidden bg-gray-100"
          >
            {project.image ? (
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full peach-gradient flex items-center justify-center">
                <Code className="w-6 h-6 text-white/30" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

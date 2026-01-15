'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { portfolioApi, CreatePortfolioProjectData, PortfolioProject } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  Loader2,
  Plus,
  X,
  Calendar,
  Users,
  Github,
  ExternalLink,
  Link as LinkIcon,
  Image as ImageIcon,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface PortfolioFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editProject?: PortfolioProject | null;
  userId: string;
}

const roleOptions = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'UI/UX Designer',
  'Product Manager',
  'Team Lead',
  'DevOps Engineer',
  'Data Scientist',
  'Mobile Developer',
  'QA Engineer',
];

export function PortfolioForm({ open, onOpenChange, editProject, userId }: PortfolioFormProps) {
  const { token } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<CreatePortfolioProjectData>({
    title: '',
    description: '',
    image: '',
    role: '',
    completedAt: new Date().toISOString().split('T')[0],
    githubUrl: '',
    demoUrl: '',
    otherUrl: '',
    tags: [],
    highlights: [],
    teamSize: undefined,
  });

  const [tagInput, setTagInput] = useState('');
  const [highlightInput, setHighlightInput] = useState('');

  useEffect(() => {
    if (editProject) {
      setFormData({
        title: editProject.title,
        description: editProject.description,
        image: editProject.image || '',
        role: editProject.role,
        completedAt: editProject.completedAt.split('T')[0],
        githubUrl: editProject.links?.github || '',
        demoUrl: editProject.links?.demo || '',
        otherUrl: editProject.links?.other || '',
        tags: editProject.tags || [],
        highlights: editProject.highlights || [],
        teamSize: editProject.teamSize,
      });
    } else {
      setFormData({
        title: '',
        description: '',
        image: '',
        role: '',
        completedAt: new Date().toISOString().split('T')[0],
        githubUrl: '',
        demoUrl: '',
        otherUrl: '',
        tags: [],
        highlights: [],
        teamSize: undefined,
      });
    }
    setTagInput('');
    setHighlightInput('');
  }, [editProject, open]);

  const createMutation = useMutation({
    mutationFn: (data: CreatePortfolioProjectData) =>
      portfolioApi.create(token!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio', userId] });
      toast({
        title: 'Проект добавлен',
        description: 'Проект успешно добавлен в портфолио',
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreatePortfolioProjectData) =>
      portfolioApi.update(token!, editProject!.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolio', userId] });
      toast({
        title: 'Проект обновлён',
        description: 'Изменения успешно сохранены',
      });
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const submitData: CreatePortfolioProjectData = {
      ...formData,
      image: formData.image || undefined,
      githubUrl: formData.githubUrl || undefined,
      demoUrl: formData.demoUrl || undefined,
      otherUrl: formData.otherUrl || undefined,
      teamSize: formData.teamSize || undefined,
    };

    if (editProject) {
      updateMutation.mutate(submitData);
    } else {
      createMutation.mutate(submitData);
    }
  };

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !formData.tags?.includes(tag)) {
      setFormData((prev) => ({
        ...prev,
        tags: [...(prev.tags || []), tag],
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags?.filter((t) => t !== tagToRemove),
    }));
  };

  const addHighlight = () => {
    const highlight = highlightInput.trim();
    if (highlight && !formData.highlights?.includes(highlight)) {
      setFormData((prev) => ({
        ...prev,
        highlights: [...(prev.highlights || []), highlight],
      }));
      setHighlightInput('');
    }
  };

  const removeHighlight = (highlightToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      highlights: prev.highlights?.filter((h) => h !== highlightToRemove),
    }));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const handleHighlightKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addHighlight();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            {editProject ? 'Редактировать проект' : 'Добавить проект в портфолио'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Название проекта *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="E-commerce Platform"
                className="mt-1.5 rounded-xl"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Описание *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Опишите проект, его цели и ваш вклад..."
                className="mt-1.5 rounded-xl min-h-[100px]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="role">Ваша роль *</Label>
                <Input
                  id="role"
                  value={formData.role}
                  onChange={(e) => setFormData((prev) => ({ ...prev, role: e.target.value }))}
                  placeholder="Full Stack Developer"
                  className="mt-1.5 rounded-xl"
                  list="role-options"
                  required
                />
                <datalist id="role-options">
                  {roleOptions.map((role) => (
                    <option key={role} value={role} />
                  ))}
                </datalist>
              </div>

              <div>
                <Label htmlFor="completedAt" className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Дата завершения *
                </Label>
                <Input
                  id="completedAt"
                  type="date"
                  value={formData.completedAt}
                  onChange={(e) => setFormData((prev) => ({ ...prev, completedAt: e.target.value }))}
                  className="mt-1.5 rounded-xl"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="teamSize" className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  Размер команды
                </Label>
                <Input
                  id="teamSize"
                  type="number"
                  min="1"
                  value={formData.teamSize || ''}
                  onChange={(e) => setFormData((prev) => ({
                    ...prev,
                    teamSize: e.target.value ? parseInt(e.target.value) : undefined
                  }))}
                  placeholder="5"
                  className="mt-1.5 rounded-xl"
                />
              </div>

              <div>
                <Label htmlFor="image" className="flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5" />
                  URL изображения
                </Label>
                <Input
                  id="image"
                  type="url"
                  value={formData.image}
                  onChange={(e) => setFormData((prev) => ({ ...prev, image: e.target.value }))}
                  placeholder="https://example.com/image.jpg"
                  className="mt-1.5 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Ссылки</Label>
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center gap-2">
                  <Github className="w-4 h-4 text-muted-foreground shrink-0" />
                  <Input
                    type="url"
                    value={formData.githubUrl}
                    onChange={(e) => setFormData((prev) => ({ ...prev, githubUrl: e.target.value }))}
                    placeholder="https://github.com/user/project"
                    className="rounded-xl"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-muted-foreground shrink-0" />
                  <Input
                    type="url"
                    value={formData.demoUrl}
                    onChange={(e) => setFormData((prev) => ({ ...prev, demoUrl: e.target.value }))}
                    placeholder="https://demo.example.com"
                    className="rounded-xl"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-4 h-4 text-muted-foreground shrink-0" />
                  <Input
                    type="url"
                    value={formData.otherUrl}
                    onChange={(e) => setFormData((prev) => ({ ...prev, otherUrl: e.target.value }))}
                    placeholder="https://project.com"
                    className="rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label>Технологии</Label>
              <div className="flex gap-2 mt-1.5">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="React, Node.js..."
                  className="rounded-xl"
                />
                <Button type="button" variant="outline" onClick={addTag} className="rounded-xl shrink-0">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {formData.tags && formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1 pr-1">
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-1 hover:bg-destructive/20 rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div>
              <Label className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                Достижения
              </Label>
              <div className="flex gap-2 mt-1.5">
                <Input
                  value={highlightInput}
                  onChange={(e) => setHighlightInput(e.target.value)}
                  onKeyDown={handleHighlightKeyDown}
                  placeholder="Увеличил конверсию на 30%..."
                  className="rounded-xl"
                />
                <Button type="button" variant="outline" onClick={addHighlight} className="rounded-xl shrink-0">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {formData.highlights && formData.highlights.length > 0 && (
                <div className="space-y-2 mt-2">
                  {formData.highlights.map((highlight, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 p-2 rounded-lg bg-primary/5 text-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="flex-1">{highlight}</span>
                      <button
                        type="button"
                        onClick={() => removeHighlight(highlight)}
                        className="hover:bg-destructive/20 rounded-full p-1"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl"
              disabled={isLoading}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-primary to-accent"
              disabled={isLoading || !formData.title || !formData.description || !formData.role}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {editProject ? 'Сохранение...' : 'Добавление...'}
                </>
              ) : (
                editProject ? 'Сохранить' : 'Добавить проект'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Rocket,
  Loader2,
  Sparkles,
  Tag,
  Users,
  FileText,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { projectsApi, usersApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Logo } from '@/components/ui/logo';
import { toast } from '@/hooks/use-toast';

export default function NewProjectPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading, token } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    maxMembers: 5,
    tags: '',
    requiredSkillIds: [] as string[],
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  const { data: skills } = useQuery({
    queryKey: ['skills'],
    queryFn: () => usersApi.getSkills(),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => projectsApi.create(token!, data),
    onSuccess: (project) => {
      toast({
        title: 'Проект создан!',
        description: 'Теперь вы можете искать участников',
      });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['my-projects'] });
      router.push(`/projects/${project.id}`);
    },
    onError: (error: any) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      title: formData.title,
      description: formData.description,
      maxMembers: formData.maxMembers,
      status: 'RECRUITING', 
      tags: formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      requiredSkills: formData.requiredSkillIds.map((id) => ({
        skillId: id,
        minLevel: 1,
      })),
    });
  };

  const toggleSkill = (skillId: string) => {
    setFormData((prev) => ({
      ...prev,
      requiredSkillIds: prev.requiredSkillIds.includes(skillId)
        ? prev.requiredSkillIds.filter((id) => id !== skillId)
        : [...prev.requiredSkillIds, skillId],
    }));
  };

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

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
              <Rocket className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Создать проект</h1>
            <p className="text-muted-foreground">
              Опишите вашу идею и найдите команду мечты
            </p>
          </div>

          <Card className="glass-card border-0">
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    Название проекта
                  </Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="Мой крутой проект"
                    className="h-11 rounded-xl"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    Описание
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Опишите идею проекта, цели, что планируете создать..."
                    className="min-h-[140px] rounded-xl resize-none"
                    required
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="maxMembers" className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary" />
                      Размер команды
                    </Label>
                    <Input
                      id="maxMembers"
                      type="number"
                      min={2}
                      max={20}
                      value={formData.maxMembers}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          maxMembers: parseInt(e.target.value),
                        }))
                      }
                      className="h-11 rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tags" className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-primary" />
                      Теги
                    </Label>
                    <Input
                      id="tags"
                      value={formData.tags}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, tags: e.target.value }))
                      }
                      placeholder="web, mobile, AI"
                      className="h-11 rounded-xl"
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div>
                    <Label className="flex items-center gap-2 mb-1">
                      <Sparkles className="w-4 h-4 text-primary" />
                      Требуемые навыки
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      Выберите навыки, которые нужны для проекта
                    </p>
                  </div>

                  {formData.requiredSkillIds.length > 0 && (
                    <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-primary/5 border border-primary/10">
                      {formData.requiredSkillIds.map((skillId) => {
                        const skill = skills?.find((s: any) => s.id === skillId);
                        return skill ? (
                          <Badge
                            key={skillId}
                            className="gap-1 bg-primary text-white hover:bg-primary/90 cursor-pointer"
                            onClick={() => toggleSkill(skillId)}
                          >
                            {skill.name}
                            <X className="w-3 h-3" />
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  )}

                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                    {['Языки программирования', 'Фреймворки', 'Базы данных', 'Инструменты'].map(
                      (category) => {
                        const categorySkills = skills?.filter(
                          (s: any) => s.category === category
                        );
                        if (!categorySkills?.length) return null;
                        return (
                          <div key={category}>
                            <Label className="text-xs text-muted-foreground mb-2 block">
                              {category}
                            </Label>
                            <div className="flex flex-wrap gap-2">
                              {categorySkills.map((skill: any) => (
                                <Badge
                                  key={skill.id}
                                  variant={
                                    formData.requiredSkillIds.includes(skill.id)
                                      ? 'default'
                                      : 'outline'
                                  }
                                  className={`cursor-pointer transition-all ${
                                    formData.requiredSkillIds.includes(skill.id)
                                      ? 'bg-primary hover:bg-primary/90'
                                      : 'hover:bg-primary/10 hover:border-primary'
                                  }`}
                                  onClick={() => toggleSkill(skill.id)}
                                >
                                  {skill.name}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl text-base font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Rocket className="w-5 h-5 mr-2" />
                      Создать проект
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { projectsApi, teamsApi, swipeApi, aiApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Logo } from '@/components/ui/logo';
import { AITeamBuilder } from '@/components/ai-team-builder';
import { UserProfileModal } from '@/components/user-profile-modal';
import { toast } from '@/hooks/use-toast';
import {
  ArrowLeft,
  Users,
  Calendar,
  Tag,
  Loader2,
  UserPlus,
  MessageCircle,
  Settings,
  Trash2,
  Edit,
  Sparkles,
  Clock,
  Target,
  Crown,
  CheckCircle,
  XCircle,
  LayoutDashboard,
  Heart,
  X,
  User,
  Search,
  Filter,
  SlidersHorizontal,
} from 'lucide-react';

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  RECRUITING: { label: 'Набор участников', color: 'bg-green-100 text-green-700', icon: UserPlus },
  IN_PROGRESS: { label: 'В работе', color: 'bg-blue-100 text-blue-700', icon: Target },
  COMPLETED: { label: 'Завершён', color: 'bg-gray-100 text-gray-700', icon: CheckCircle },
  ON_HOLD: { label: 'На паузе', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
};

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  const { isAuthenticated, token, user } = useAuth();
  const queryClient = useQueryClient();


  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editMaxMembers, setEditMaxMembers] = useState(5);

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);


  const [candidateSearch, setCandidateSearch] = useState('');
  const [candidateRoleFilter, setCandidateRoleFilter] = useState<string>('all');
  const [candidateStatusFilter, setCandidateStatusFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  const openUserProfile = (userId: string) => {
    setSelectedUserId(userId);
    setProfileModalOpen(true);
  };

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectsApi.getById(projectId),
    enabled: !!projectId,
  });

  useEffect(() => {
    if (project) {
      setEditTitle(project.title);
      setEditDescription(project.description);
      setEditStatus(project.status);
      setEditMaxMembers(project.maxMembers);
    }
  }, [project]);

  const updateMutation = useMutation({
    mutationFn: (data: any) => projectsApi.update(token!, projectId, data),
    onSuccess: () => {
      toast({ title: 'Проект обновлён' });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setEditOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => projectsApi.delete(token!, projectId),
    onSuccess: () => {
      toast({ title: 'Проект удалён' });
      router.push('/dashboard');
    },
    onError: (error: any) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleUpdateProject = () => {
    updateMutation.mutate({
      title: editTitle,
      description: editDescription,
      status: editStatus,
      maxMembers: editMaxMembers,
    });
  };

  const { data: candidates, refetch: refetchCandidates } = useQuery({
    queryKey: ['candidates', projectId],
    queryFn: () => swipeApi.getCandidates(token!, projectId, 50),
    enabled: !!token && !!project && project.ownerId === user?.id,
  });

  const swipeCandidateMutation = useMutation({
    mutationFn: ({ candidateId, type }: { candidateId: string; type: string }) =>
      swipeApi.swipeCandidate(token!, projectId, candidateId, type),
    onSuccess: (data) => {
      if (data.match) {
        toast({
          title: 'Match!',
          description: 'Приглашение отправлено кандидату.',
        });
        queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      }
      refetchCandidates();
    },
    onError: (error: any) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const swipeProjectMutation = useMutation({
    mutationFn: () => swipeApi.swipeProject(token!, projectId, 'LIKE'),
    onSuccess: (data) => {
      toast({
        title: 'Отклик отправлен!',
        description: data.match
          ? 'Ваш отклик одобрен! Вы добавлены в команду.'
          : 'Владелец проекта получил ваш отклик.',
      });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
    },
    onError: (error: any) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const removeMemberMutation = useMutation({
    mutationFn: (memberId: string) => teamsApi.removeMember(token!, projectId, memberId),
    onSuccess: () => {
      toast({ title: 'Участник удалён из команды' });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
    },
    onError: (error: any) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const isOwner = project?.ownerId === user?.id;
  const isMember = project?.team?.members?.some((m: any) => m.userId === user?.id);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const StatusIcon = statusConfig[project?.status]?.icon || Target;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-background">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50 glass border-b border-white/20"
      >
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link
            href="/projects"
            className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">К проектам</span>
          </Link>
          <Logo size="sm" />
          <div className="w-24" />
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : !project ? (
          <Card className="glass-card border-0 text-center p-8">
            <XCircle className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">Проект не найден</h2>
            <p className="text-muted-foreground mb-6">
              Возможно, проект был удалён или у вас нет доступа
            </p>
            <Link href="/projects">
              <Button className="rounded-xl">Вернуться к проектам</Button>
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
              <CardContent className="relative -mt-8 pb-6">
                <div className="flex flex-col md:flex-row md:items-end gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-white shadow-lg flex items-center justify-center">
                    <StatusIcon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <Badge className={statusConfig[project.status]?.color}>
                        {statusConfig[project.status]?.label || project.status}
                      </Badge>
                      {project.tags?.map((t: any) => (
                        <Badge key={t.id} variant="outline" className="bg-white/50">
                          {t.tag}
                        </Badge>
                      ))}
                    </div>
                    <h1 className="text-3xl font-bold mb-1">{project.title}</h1>
                    <p className="text-muted-foreground flex items-center gap-2">
                      <Crown className="w-4 h-4" />
                      {project.owner?.name || project.owner?.email}
                    </p>
                  </div>
                  {isAuthenticated && (
                    <div className="flex gap-2">
                      {(isOwner || isMember) && (
                        <Link href={`/projects/${projectId}/kanban`}>
                          <Button variant="outline" className="rounded-xl gap-2">
                            <LayoutDashboard className="w-4 h-4" />
                            Kanban
                          </Button>
                        </Link>
                      )}
                      {isOwner && (
                        <>
                          <Dialog open={editOpen} onOpenChange={setEditOpen}>
                            <DialogTrigger asChild>
                              <Button variant="outline" className="rounded-xl gap-2">
                                <Edit className="w-4 h-4" />
                                Изменить
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[500px] rounded-2xl">
                              <DialogHeader>
                                <DialogTitle>Редактировать проект</DialogTitle>
                                <DialogDescription>
                                  Измените данные проекта
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 py-4">
                                <div className="space-y-2">
                                  <Label htmlFor="edit-title">Название</Label>
                                  <Input
                                    id="edit-title"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    className="rounded-xl"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-description">Описание</Label>
                                  <Textarea
                                    id="edit-description"
                                    value={editDescription}
                                    onChange={(e) => setEditDescription(e.target.value)}
                                    className="rounded-xl min-h-[100px]"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Статус</Label>
                                  <Select value={editStatus} onValueChange={setEditStatus}>
                                    <SelectTrigger className="rounded-xl">
                                      <SelectValue placeholder="Выберите статус" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="RECRUITING">Набор участников</SelectItem>
                                      <SelectItem value="IN_PROGRESS">В работе</SelectItem>
                                      <SelectItem value="ON_HOLD">На паузе</SelectItem>
                                      <SelectItem value="COMPLETED">Завершён</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="edit-max-members">Макс. участников</Label>
                                  <Input
                                    id="edit-max-members"
                                    type="number"
                                    min={1}
                                    max={50}
                                    value={editMaxMembers}
                                    onChange={(e) => setEditMaxMembers(Number(e.target.value))}
                                    className="rounded-xl"
                                  />
                                </div>
                              </div>
                              <DialogFooter>
                                <Button
                                  variant="outline"
                                  onClick={() => setEditOpen(false)}
                                  className="rounded-xl"
                                >
                                  Отмена
                                </Button>
                                <Button
                                  onClick={handleUpdateProject}
                                  disabled={updateMutation.isPending}
                                  className="rounded-xl bg-gradient-to-r from-primary to-accent"
                                >
                                  {updateMutation.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    'Сохранить'
                                  )}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                className="rounded-xl text-destructive border-destructive/30 hover:bg-destructive/10"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="rounded-2xl">
                              <AlertDialogHeader>
                                <AlertDialogTitle>Удалить проект?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Это действие нельзя отменить. Все данные проекта будут удалены.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="rounded-xl">Отмена</AlertDialogCancel>
                                <AlertDialogAction
                                  className="rounded-xl bg-destructive hover:bg-destructive/90"
                                  onClick={() => deleteMutation.mutate()}
                                >
                                  {deleteMutation.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    'Удалить'
                                  )}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className={`grid w-full h-12 rounded-xl bg-white/50 ${isOwner ? 'grid-cols-5' : 'grid-cols-4'}`}>
                <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-white">
                  О проекте
                </TabsTrigger>
                <TabsTrigger value="team" className="rounded-lg data-[state=active]:bg-white">
                  Команда
                </TabsTrigger>
                {isOwner && (
                  <TabsTrigger value="candidates" className="rounded-lg data-[state=active]:bg-white">
                    Кандидаты
                    {candidates && candidates.filter((c: any) => c.isInterested).length > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary text-white rounded-full">
                        {candidates.filter((c: any) => c.isInterested).length}
                      </span>
                    )}
                  </TabsTrigger>
                )}
                <TabsTrigger value="skills" className="rounded-lg data-[state=active]:bg-white">
                  Навыки
                </TabsTrigger>
                <TabsTrigger value="ai" className="rounded-lg data-[state=active]:bg-white">
                  AI
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview">
                <div className="grid md:grid-cols-3 gap-6">
                  <Card className="glass-card border-0 md:col-span-2">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-primary" />
                        Описание
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground whitespace-pre-wrap">
                        {project.description}
                      </p>
                    </CardContent>
                  </Card>

                  <div className="space-y-4">
                    <Card className="glass-card border-0">
                      <CardContent className="pt-6">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                              <Users className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Команда</p>
                              <p className="font-semibold">
                                {project.team?.members?.length || 0} / {project.maxMembers}
                              </p>
                            </div>
                          </div>
                          <Separator />
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                              <Calendar className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground">Создан</p>
                              <p className="font-semibold">
                                {new Date(project.createdAt).toLocaleDateString('ru-RU')}
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {!isOwner && !isMember && isAuthenticated && project.status === 'RECRUITING' && (
                      <Button
                        className="w-full h-12 rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90"
                        onClick={() => swipeProjectMutation.mutate()}
                        disabled={swipeProjectMutation.isPending}
                      >
                        {swipeProjectMutation.isPending ? (
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        ) : (
                          <Sparkles className="w-5 h-5 mr-2" />
                        )}
                        Откликнуться
                      </Button>
                    )}
                  </div>
                </div>
              </TabsContent>


              <TabsContent value="team">
                <Card className="glass-card border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5 text-primary" />
                      Участники команды
                    </CardTitle>
                    <CardDescription>
                      {project.team?.members?.length || 0} из {project.maxMembers} участников
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {!project.team?.members?.length ? (
                      <div className="text-center py-8">
                        <Users className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                        <p className="text-muted-foreground">В команде пока нет участников</p>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-4">
                        {project.team.members.map((member: any) => (
                          <motion.div
                            key={member.id}
                            whileHover={{ y: -2 }}
                            className="flex items-center gap-3 p-4 rounded-xl bg-white/50 border border-white/20"
                          >
                            <Avatar className="cursor-pointer" onClick={() => openUserProfile(member.user.id)}>
                              <AvatarImage src={member.user.avatar} />
                              <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                                {getInitials(member.user.name || member.user.email)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span
                                  className="font-medium truncate cursor-pointer hover:text-primary transition-colors"
                                  onClick={() => openUserProfile(member.user.id)}
                                >
                                  {member.user.name || member.user.email}
                                </span>
                                {member.userId === project.ownerId && (
                                  <Crown className="w-4 h-4 text-yellow-500" />
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">{member.role}</p>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="rounded-xl"
                                onClick={() => openUserProfile(member.user.id)}
                              >
                                <User className="w-4 h-4" />
                              </Button>
                              {member.user.id !== user?.id && (
                                <Button variant="ghost" size="icon" className="rounded-xl">
                                  <MessageCircle className="w-4 h-4" />
                                </Button>
                              )}
                              {isOwner && member.userId !== project.ownerId && (
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="rounded-xl text-destructive hover:bg-destructive/10"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent className="rounded-2xl">
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Удалить участника?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        {member.user.name || member.user.email} будет удалён из команды.
                                        Это действие можно отменить, пригласив участника снова.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel className="rounded-xl">Отмена</AlertDialogCancel>
                                      <AlertDialogAction
                                        className="rounded-xl bg-destructive hover:bg-destructive/90"
                                        onClick={() => removeMemberMutation.mutate(member.id)}
                                      >
                                        {removeMemberMutation.isPending ? (
                                          <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                          'Удалить'
                                        )}
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {isOwner && (
                <TabsContent value="candidates">
                  <Card className="glass-card border-0">
                    <CardHeader>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <UserPlus className="w-5 h-5 text-primary" />
                            Кандидаты
                            {candidates && candidates.length > 0 && (
                              <Badge variant="secondary" className="ml-2">
                                {candidates.length}
                              </Badge>
                            )}
                          </CardTitle>
                          <CardDescription>
                            Пользователи заинтересованные в вашем проекте
                          </CardDescription>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-xl gap-2"
                          onClick={() => setShowFilters(!showFilters)}
                        >
                          <SlidersHorizontal className="w-4 h-4" />
                          Фильтры
                        </Button>
                      </div>

                      <motion.div
                        initial={false}
                        animate={{ height: showFilters ? 'auto' : 0, opacity: showFilters ? 1 : 0 }}
                      >
                        <div className="pt-4 space-y-4">
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                              placeholder="Поиск по имени или email..."
                              value={candidateSearch}
                              onChange={(e) => setCandidateSearch(e.target.value)}
                              className="pl-10 rounded-xl"
                            />
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-sm">Роль</Label>
                              <Select value={candidateRoleFilter} onValueChange={setCandidateRoleFilter}>
                                <SelectTrigger className="rounded-xl">
                                  <SelectValue placeholder="Все роли" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">Все роли</SelectItem>
                                  <SelectItem value="DEVELOPER">Разработчик</SelectItem>
                                  <SelectItem value="DESIGNER">Дизайнер</SelectItem>
                                  <SelectItem value="MANAGER">Менеджер</SelectItem>
                                  <SelectItem value="MARKETER">Маркетолог</SelectItem>
                                  <SelectItem value="ANALYST">Аналитик</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm">Статус</Label>
                              <Select value={candidateStatusFilter} onValueChange={setCandidateStatusFilter}>
                                <SelectTrigger className="rounded-xl">
                                  <SelectValue placeholder="Все" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">Все кандидаты</SelectItem>
                                  <SelectItem value="interested">Хотят в команду</SelectItem>
                                  <SelectItem value="other">Другие</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          {(candidateSearch || candidateRoleFilter !== 'all' || candidateStatusFilter !== 'all') && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-muted-foreground"
                              onClick={() => {
                                setCandidateSearch('');
                                setCandidateRoleFilter('all');
                                setCandidateStatusFilter('all');
                              }}
                            >
                              Сбросить фильтры
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    </CardHeader>
                    <CardContent>
                      {!candidates?.length ? (
                        <div className="text-center py-8">
                          <UserPlus className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                          <p className="text-muted-foreground">Пока нет кандидатов</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            Когда кто-то лайкнет ваш проект, он появится здесь
                          </p>
                        </div>
                      ) : (() => {

                        const filteredCandidates = candidates.filter((c: any) => {

                          const searchMatch = !candidateSearch ||
                            (c.name?.toLowerCase().includes(candidateSearch.toLowerCase()) ||
                             c.email?.toLowerCase().includes(candidateSearch.toLowerCase()));

                          const roleMatch = candidateRoleFilter === 'all' || c.role === candidateRoleFilter;

                          const statusMatch =
                            candidateStatusFilter === 'all' ||
                            (candidateStatusFilter === 'interested' && c.isInterested) ||
                            (candidateStatusFilter === 'other' && !c.isInterested);

                          return searchMatch && roleMatch && statusMatch;
                        });

                        if (filteredCandidates.length === 0) {
                          return (
                            <div className="text-center py-8">
                              <Filter className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                              <p className="text-muted-foreground">Нет кандидатов по заданным фильтрам</p>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="mt-2"
                                onClick={() => {
                                  setCandidateSearch('');
                                  setCandidateRoleFilter('all');
                                  setCandidateStatusFilter('all');
                                }}
                              >
                                Сбросить фильтры
                              </Button>
                            </div>
                          );
                        }

                        const interestedCandidates = filteredCandidates.filter((c: any) => c.isInterested);
                        const otherCandidates = filteredCandidates.filter((c: any) => !c.isInterested);

                        const roleLabels: Record<string, string> = {
                          DEVELOPER: 'Разработчик',
                          DESIGNER: 'Дизайнер',
                          MANAGER: 'Менеджер',
                          MARKETER: 'Маркетолог',
                          ANALYST: 'Аналитик',
                          OTHER: 'Другое',
                        };

                        return (
                          <div className="space-y-6">
                            <div className="text-sm text-muted-foreground">
                              Найдено: {filteredCandidates.length} из {candidates.length}
                            </div>

                            {interestedCandidates.length > 0 && (
                              <div>
                                <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                                  <Heart className="w-4 h-4 text-green-500" />
                                  Заинтересованы в проекте ({interestedCandidates.length})
                                </h4>
                                <div className="grid sm:grid-cols-2 gap-4">
                                  {interestedCandidates.map((candidate: any) => (
                                    <motion.div
                                      key={candidate.id}
                                      whileHover={{ y: -2 }}
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 hover:shadow-md transition-shadow"
                                    >
                                      <Avatar className="cursor-pointer w-12 h-12" onClick={() => openUserProfile(candidate.id)}>
                                        <AvatarImage src={candidate.avatar} />
                                        <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                                          {getInitials(candidate.name || candidate.email)}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <span
                                            className="font-semibold truncate cursor-pointer hover:text-primary transition-colors"
                                            onClick={() => openUserProfile(candidate.id)}
                                          >
                                            {candidate.name || candidate.email}
                                          </span>
                                          <Badge variant="secondary" className="text-xs bg-green-100 text-green-700 border-0">
                                            Хочет в команду
                                          </Badge>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                          {roleLabels[candidate.role] || candidate.role}
                                        </p>
                                        {candidate.skills?.length > 0 && (
                                          <div className="flex gap-1 mt-2 flex-wrap">
                                            {candidate.skills.slice(0, 4).map((s: any) => (
                                              <span
                                                key={s.id}
                                                className="text-xs px-2 py-0.5 bg-white/80 rounded-full border border-green-100"
                                              >
                                                {s.skill.name}
                                              </span>
                                            ))}
                                            {candidate.skills.length > 4 && (
                                              <span className="text-xs px-2 py-0.5 text-muted-foreground">
                                                +{candidate.skills.length - 4}
                                              </span>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                      <div className="flex gap-2 shrink-0">
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          className="rounded-xl h-9 w-9"
                                          onClick={() => openUserProfile(candidate.id)}
                                        >
                                          <User className="w-4 h-4" />
                                        </Button>
                                        <Button
                                          size="icon"
                                          variant="outline"
                                          className="rounded-xl h-9 w-9 border-red-200 text-red-500 hover:bg-red-50"
                                          onClick={() =>
                                            swipeCandidateMutation.mutate({
                                              candidateId: candidate.id,
                                              type: 'DISLIKE',
                                            })
                                          }
                                          disabled={swipeCandidateMutation.isPending}
                                        >
                                          <X className="w-4 h-4" />
                                        </Button>
                                        <Button
                                          size="icon"
                                          className="rounded-xl h-9 w-9 bg-gradient-to-r from-primary to-accent hover:opacity-90"
                                          onClick={() =>
                                            swipeCandidateMutation.mutate({
                                              candidateId: candidate.id,
                                              type: 'LIKE',
                                            })
                                          }
                                          disabled={swipeCandidateMutation.isPending}
                                        >
                                          <Heart className="w-4 h-4" />
                                        </Button>
                                      </div>
                                    </motion.div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {otherCandidates.length > 0 && (
                              <div>
                                <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
                                  <Users className="w-4 h-4" />
                                  Другие пользователи ({otherCandidates.length})
                                </h4>
                                <div className="grid sm:grid-cols-2 gap-4">
                                  {otherCandidates.map((candidate: any) => (
                                    <motion.div
                                      key={candidate.id}
                                      whileHover={{ y: -2 }}
                                      initial={{ opacity: 0, y: 10 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      className="flex items-center gap-3 p-4 rounded-xl bg-white/60 border border-white/40 hover:shadow-md transition-shadow"
                                    >
                                      <Avatar className="cursor-pointer w-12 h-12" onClick={() => openUserProfile(candidate.id)}>
                                        <AvatarImage src={candidate.avatar} />
                                        <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                                          {getInitials(candidate.name || candidate.email)}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div className="flex-1 min-w-0">
                                        <span
                                          className="font-semibold truncate block cursor-pointer hover:text-primary transition-colors"
                                          onClick={() => openUserProfile(candidate.id)}
                                        >
                                          {candidate.name || candidate.email}
                                        </span>
                                        <p className="text-sm text-muted-foreground">
                                          {roleLabels[candidate.role] || candidate.role}
                                        </p>
                                        {candidate.skills?.length > 0 && (
                                          <div className="flex gap-1 mt-2 flex-wrap">
                                            {candidate.skills.slice(0, 3).map((s: any) => (
                                              <span
                                                key={s.id}
                                                className="text-xs px-2 py-0.5 bg-white rounded-full border"
                                              >
                                                {s.skill.name}
                                              </span>
                                            ))}
                                            {candidate.skills.length > 3 && (
                                              <span className="text-xs px-2 py-0.5 text-muted-foreground">
                                                +{candidate.skills.length - 3}
                                              </span>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                      <div className="flex gap-2 shrink-0">
                                        <Button
                                          size="icon"
                                          variant="ghost"
                                          className="rounded-xl h-9 w-9"
                                          onClick={() => openUserProfile(candidate.id)}
                                        >
                                          <User className="w-4 h-4" />
                                        </Button>
                                        <Button
                                          size="icon"
                                          variant="outline"
                                          className="rounded-xl h-9 w-9 border-red-200 text-red-500 hover:bg-red-50"
                                          onClick={() =>
                                            swipeCandidateMutation.mutate({
                                              candidateId: candidate.id,
                                              type: 'DISLIKE',
                                            })
                                          }
                                          disabled={swipeCandidateMutation.isPending}
                                        >
                                          <X className="w-4 h-4" />
                                        </Button>
                                        <Button
                                          size="icon"
                                          className="rounded-xl h-9 w-9 bg-gradient-to-r from-primary to-accent hover:opacity-90"
                                          onClick={() =>
                                            swipeCandidateMutation.mutate({
                                              candidateId: candidate.id,
                                              type: 'LIKE',
                                            })
                                          }
                                          disabled={swipeCandidateMutation.isPending}
                                        >
                                          <Heart className="w-4 h-4" />
                                        </Button>
                                      </div>
                                    </motion.div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </CardContent>
                  </Card>
                </TabsContent>
              )}

              <TabsContent value="skills">
                <Card className="glass-card border-0">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-primary" />
                      Требуемые навыки
                    </CardTitle>
                    <CardDescription>
                      Навыки, необходимые для участия в проекте
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {!project.requiredSkills?.length ? (
                      <div className="text-center py-8">
                        <Tag className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                        <p className="text-muted-foreground">Навыки не указаны</p>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {project.requiredSkills.map((rs: any) => (
                          <Badge
                            key={rs.id}
                            variant="outline"
                            className="px-4 py-2 text-sm bg-primary/5 border-primary/20"
                          >
                            {rs.skill.name}
                            {rs.minLevel > 1 && (
                              <span className="ml-1 text-primary">Lv.{rs.minLevel}</span>
                            )}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="ai">
                <AITeamBuilder projectId={projectId} teamId={project?.team?.id} />
              </TabsContent>
            </Tabs>
          </motion.div>
        )}

        <UserProfileModal
          userId={selectedUserId}
          open={profileModalOpen}
          onOpenChange={setProfileModalOpen}
        />
      </main>
    </div>
  );
}

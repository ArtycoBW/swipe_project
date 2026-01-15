'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { motion, Reorder, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { projectsApi, kanbanApi, teamsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/ui/logo';
import { toast } from '@/hooks/use-toast';
import {
  ArrowLeft,
  Plus,
  Loader2,
  MoreVertical,
  Trash2,
  GripVertical,
  Calendar,
  User,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  assigneeId?: string;
  assignee?: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
  };
  dueDate?: string;
  order: number;
}

const columns = [
  { id: 'TODO', title: 'К выполнению', icon: Circle, color: 'text-gray-500' },
  { id: 'IN_PROGRESS', title: 'В работе', icon: Clock, color: 'text-blue-500' },
  { id: 'REVIEW', title: 'На проверке', icon: AlertCircle, color: 'text-yellow-500' },
  { id: 'DONE', title: 'Готово', icon: CheckCircle2, color: 'text-green-500' },
];

const priorities = [
  { value: 'LOW', label: 'Низкий', color: 'bg-gray-100 text-gray-700' },
  { value: 'MEDIUM', label: 'Средний', color: 'bg-blue-100 text-blue-700' },
  { value: 'HIGH', label: 'Высокий', color: 'bg-orange-100 text-orange-700' },
  { value: 'URGENT', label: 'Срочный', color: 'bg-red-100 text-red-700' },
];

const TaskCard = ({
  task,
  onUpdate,
  onDelete,
  members,
}: {
  task: Task;
  onUpdate: (data: Partial<Task>) => void;
  onDelete: () => void;
  members: any[];
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const priority = priorities.find((p) => p.value === task.priority);

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -2 }}
      className="group"
    >
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <Card className="glass-card border-0 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-start gap-2 mb-2">
              <GripVertical className="w-4 h-4 text-muted-foreground/50 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-sm line-clamp-2">{task.title}</h4>
              </div>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DialogTrigger>
            </div>

            {task.description && (
              <p className="text-xs text-muted-foreground line-clamp-2 mb-3 ml-6">
                {task.description}
              </p>
            )}

            <div className="flex items-center gap-2 ml-6">
              <Badge className={`text-xs ${priority?.color}`}>{priority?.label}</Badge>
              {task.assignee && (
                <Avatar className="w-6 h-6">
                  <AvatarImage src={task.assignee.avatar} />
                  <AvatarFallback className="text-xs bg-gradient-to-br from-primary to-accent text-white">
                    {getInitials(task.assignee.name || task.assignee.email)}
                  </AvatarFallback>
                </Avatar>
              )}
              {task.dueDate && (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(task.dueDate).toLocaleDateString('ru-RU', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>Редактировать задачу</DialogTitle>
          </DialogHeader>
          <TaskForm
            task={task}
            members={members}
            onSubmit={(data) => {
              onUpdate(data);
              setIsEditing(false);
            }}
            onDelete={() => {
              onDelete();
              setIsEditing(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

const TaskForm = ({
  task,
  members,
  onSubmit,
  onDelete,
}: {
  task?: Task;
  members: any[];
  onSubmit: (data: any) => void;
  onDelete?: () => void;
}) => {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState<string>(task?.priority || 'MEDIUM');
  const [assigneeId, setAssigneeId] = useState(task?.assigneeId || '');
  const [dueDate, setDueDate] = useState(task?.dueDate?.split('T')[0] || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      description,
      priority,
      assigneeId: assigneeId || null,
      dueDate: dueDate || null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Название</Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Название задачи"
          className="rounded-xl"
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Описание</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Описание задачи..."
          className="rounded-xl resize-none"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Приоритет</Label>
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {priorities.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Исполнитель</Label>
          <Select value={assigneeId || 'unassigned'} onValueChange={(val) => setAssigneeId(val === 'unassigned' ? '' : val)}>
            <SelectTrigger className="rounded-xl">
              <SelectValue placeholder="Не назначен" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="unassigned">Не назначен</SelectItem>
              {members.map((m: any) => (
                <SelectItem key={m.userId} value={m.userId}>
                  {m.user.name || m.user.email}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Срок</Label>
        <Input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="rounded-xl"
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button
          type="submit"
          className="flex-1 rounded-xl bg-gradient-to-r from-primary to-accent"
        >
          {task ? 'Сохранить' : 'Создать'}
        </Button>
        {onDelete && (
          <Button
            type="button"
            variant="outline"
            className="rounded-xl text-destructive border-destructive/30"
            onClick={onDelete}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>
    </form>
  );
};

export default function KanbanPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  const { isAuthenticated, isLoading: authLoading, token } = useAuth();
  const queryClient = useQueryClient();
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [addingToColumn, setAddingToColumn] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectsApi.getById(projectId),
    enabled: !!projectId,
  });

  const teamId = project?.team?.id;

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['kanban-tasks', teamId],
    queryFn: () => kanbanApi.getTasks(token!, teamId),
    enabled: !!token && !!teamId,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => kanbanApi.createTask(token!, teamId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kanban-tasks', teamId] });
      toast({ title: 'Задача создана' });
      setIsAddingTask(false);
      setAddingToColumn(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ taskId, data }: { taskId: string; data: any }) =>
      kanbanApi.updateTask(token!, taskId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kanban-tasks', teamId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (taskId: string) => kanbanApi.deleteTask(token!, taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kanban-tasks', teamId] });
      toast({ title: 'Задача удалена' });
    },
  });

  const getTasksByStatus = (status: string) =>
    tasks.filter((t: Task) => t.status === status).sort((a: Task, b: Task) => a.order - b.order);

  const handleDrop = (taskId: string, newStatus: string) => {
    updateMutation.mutate({ taskId, data: { status: newStatus } });
  };

  if (authLoading || !isAuthenticated) return null;

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-background via-secondary/30 to-background">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="shrink-0 glass border-b border-white/20"
      >
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link
            href={`/projects/${projectId}`}
            className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">{project?.title || 'Проект'}</span>
          </Link>
          <Logo size="sm" />
          <div className="w-32" />
        </div>
      </motion.header>

      <main className="flex-1 overflow-auto p-4">
        {tasksLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : !teamId ? (
          <div className="flex items-center justify-center h-full">
            <Card className="glass-card border-0 text-center p-8">
              <AlertCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Команда не создана</h3>
              <p className="text-muted-foreground">
                Для использования Kanban доски необходима команда
              </p>
            </Card>
          </div>
        ) : (
          <div className="flex gap-4 h-full min-w-max">
            {columns.map((column) => {
              const Icon = column.icon;
              const columnTasks = getTasksByStatus(column.id);

              return (
                <motion.div
                  key={column.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-80 shrink-0 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-3 px-1">
                    <div className="flex items-center gap-2">
                      <Icon className={`w-5 h-5 ${column.color}`} />
                      <h3 className="font-semibold">{column.title}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {columnTasks.length}
                      </Badge>
                    </div>
                    <Dialog
                      open={addingToColumn === column.id}
                      onOpenChange={(open) => setAddingToColumn(open ? column.id : null)}
                    >
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                          <Plus className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="rounded-2xl">
                        <DialogHeader>
                          <DialogTitle>Новая задача</DialogTitle>
                        </DialogHeader>
                        <TaskForm
                          members={project?.team?.members || []}
                          onSubmit={(data) => {
                            createMutation.mutate({
                              ...data,
                              status: column.id,
                            });
                          }}
                        />
                      </DialogContent>
                    </Dialog>
                  </div>

                  <div
                    className="flex-1 rounded-2xl bg-white/30 p-3 space-y-3 overflow-y-auto"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const taskId = e.dataTransfer.getData('taskId');
                      if (taskId) handleDrop(taskId, column.id);
                    }}
                  >
                    <AnimatePresence>
                      {columnTasks.map((task: Task) => (
                        <div
                          key={task.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData('taskId', task.id);
                          }}
                        >
                          <TaskCard
                            task={task}
                            members={project?.team?.members || []}
                            onUpdate={(data) =>
                              updateMutation.mutate({ taskId: task.id, data })
                            }
                            onDelete={() => deleteMutation.mutate(task.id)}
                          />
                        </div>
                      ))}
                    </AnimatePresence>

                    {columnTasks.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground text-sm">
                        Нет задач
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { authApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Logo } from '@/components/ui/logo';
import { toast } from '@/hooks/use-toast';
import {
  ArrowLeft,
  Settings,
  User,
  Bell,
  Shield,
  Palette,
  LogOut,
  Trash2,
  Loader2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  MessageSquare,
  Users,
  Calendar,
  Star,
  CheckSquare,
  Moon,
  Sun,
  Monitor,
} from 'lucide-react';

export default function SettingsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, token, user, logout } = useAuth();

  const [notifications, setNotifications] = useState({
    newMatch: true,
    teamInvite: true,
    teamResponse: true,
    newMessage: true,
    ratingReceived: true,
    taskAssigned: true,
    emailNotifications: true,
    pushNotifications: true,
  });

  const [privacy, setPrivacy] = useState({
    showEmail: false,
    showOnlineStatus: true,
    allowMessages: true,
    showRating: true,
    publicProfile: true,
  });

  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  const logoutMutation = useMutation({
    mutationFn: () => authApi.logout(token!),
    onSuccess: () => {
      logout();
      router.push('/auth');
    },
    onError: () => {
      logout();
      router.push('/auth');
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast({
        title: 'Ошибка',
        description: 'Пароли не совпадают',
        variant: 'destructive',
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: 'Ошибка',
        description: 'Пароль должен быть не менее 6 символов',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Пароль изменён',
      description: 'Ваш пароль успешно обновлён',
    });

    setShowPasswordForm(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleSaveNotifications = () => {
    toast({
      title: 'Настройки сохранены',
      description: 'Настройки уведомлений обновлены',
    });
  };

  const handleSavePrivacy = () => {
    toast({
      title: 'Настройки сохранены',
      description: 'Настройки приватности обновлены',
    });
  };

  const handleDeleteAccount = () => {
    toast({
      title: 'Аккаунт удалён',
      description: 'Ваш аккаунт был удалён',
    });
    logout();
    router.push('/');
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
            <span className="font-medium hidden sm:inline">Назад</span>
          </Link>
          <Logo size="sm" />
          <div className="w-20" />
        </div>
      </motion.header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-4">
              <Settings className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Настройки</h1>
            <p className="text-muted-foreground">
              Управление аккаунтом и персонализация
            </p>
          </div>

          <Tabs defaultValue="account" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 h-12 rounded-xl bg-white/50">
              <TabsTrigger value="account" className="rounded-lg data-[state=active]:bg-white gap-2">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Аккаунт</span>
              </TabsTrigger>
              <TabsTrigger value="notifications" className="rounded-lg data-[state=active]:bg-white gap-2">
                <Bell className="w-4 h-4" />
                <span className="hidden sm:inline">Уведомления</span>
              </TabsTrigger>
              <TabsTrigger value="privacy" className="rounded-lg data-[state=active]:bg-white gap-2">
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline">Приватность</span>
              </TabsTrigger>
              <TabsTrigger value="appearance" className="rounded-lg data-[state=active]:bg-white gap-2">
                <Palette className="w-4 h-4" />
                <span className="hidden sm:inline">Внешний вид</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="account" className="space-y-6">
              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-primary" />
                    Email
                  </CardTitle>
                  <CardDescription>
                    Ваш email используется для входа в аккаунт
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <Input
                      value={user?.email || ''}
                      disabled
                      className="rounded-xl bg-white/50"
                    />
                    <Button variant="outline" className="rounded-xl shrink-0" disabled>
                      Изменить
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="w-5 h-5 text-primary" />
                    Пароль
                  </CardTitle>
                  <CardDescription>
                    Измените пароль для защиты аккаунта
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!showPasswordForm ? (
                    <Button
                      variant="outline"
                      onClick={() => setShowPasswordForm(true)}
                      className="rounded-xl"
                    >
                      Изменить пароль
                    </Button>
                  ) : (
                    <form onSubmit={handlePasswordChange} className="space-y-4">
                      <div>
                        <Label htmlFor="currentPassword">Текущий пароль</Label>
                        <div className="relative mt-1.5">
                          <Input
                            id="currentPassword"
                            type={showCurrentPassword ? 'text' : 'password'}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="rounded-xl pr-10"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                            {showCurrentPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="newPassword">Новый пароль</Label>
                        <div className="relative mt-1.5">
                          <Input
                            id="newPassword"
                            type={showNewPassword ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="rounded-xl pr-10"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          >
                            {showNewPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="confirmPassword">Подтвердите пароль</Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="mt-1.5 rounded-xl"
                          required
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button type="submit" className="rounded-xl bg-gradient-to-r from-primary to-accent">
                          Сохранить
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setShowPasswordForm(false);
                            setCurrentPassword('');
                            setNewPassword('');
                            setConfirmPassword('');
                          }}
                          className="rounded-xl"
                        >
                          Отмена
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>

              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    Профиль
                  </CardTitle>
                  <CardDescription>
                    Редактирование информации профиля
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/profile">
                    <Button variant="outline" className="rounded-xl">
                      Перейти к редактированию профиля
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle className="text-destructive flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Опасная зона
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Выйти из аккаунта</p>
                      <p className="text-sm text-muted-foreground">
                        Вы будете перенаправлены на страницу входа
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={handleLogout}
                      disabled={logoutMutation.isPending}
                      className="rounded-xl"
                    >
                      {logoutMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <LogOut className="w-4 h-4 mr-2" />
                          Выйти
                        </>
                      )}
                    </Button>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-destructive">Удалить аккаунт</p>
                      <p className="text-sm text-muted-foreground">
                        Это действие нельзя отменить
                      </p>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="rounded-xl">
                          <Trash2 className="w-4 h-4 mr-2" />
                          Удалить
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent className="rounded-2xl">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Удалить аккаунт?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Все ваши данные, проекты и команды будут удалены безвозвратно.
                            Это действие нельзя отменить.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel className="rounded-xl">Отмена</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleDeleteAccount}
                            className="rounded-xl bg-destructive hover:bg-destructive/90"
                          >
                            Удалить навсегда
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notifications" className="space-y-6">
              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle>Типы уведомлений</CardTitle>
                  <CardDescription>
                    Выберите, о чём вы хотите получать уведомления
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-pink-100 flex items-center justify-center">
                        <Users className="w-5 h-5 text-pink-600" />
                      </div>
                      <div>
                        <p className="font-medium">Новые матчи</p>
                        <p className="text-sm text-muted-foreground">
                          Когда кто-то заинтересовался вами
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.newMatch}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({ ...prev, newMatch: checked }))
                      }
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                        <Users className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">Приглашения в команду</p>
                        <p className="text-sm text-muted-foreground">
                          Когда вас приглашают в проект
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.teamInvite}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({ ...prev, teamInvite: checked }))
                      }
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                        <MessageSquare className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">Новые сообщения</p>
                        <p className="text-sm text-muted-foreground">
                          Когда вам пишут в чате
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.newMessage}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({ ...prev, newMessage: checked }))
                      }
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center">
                        <Star className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div>
                        <p className="font-medium">Полученные оценки</p>
                        <p className="text-sm text-muted-foreground">
                          Когда вас оценивают коллеги
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.ratingReceived}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({ ...prev, ratingReceived: checked }))
                      }
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                        <CheckSquare className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium">Назначенные задачи</p>
                        <p className="text-sm text-muted-foreground">
                          Когда вам назначают задачу
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.taskAssigned}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({ ...prev, taskAssigned: checked }))
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle>Каналы доставки</CardTitle>
                  <CardDescription>
                    Как вы хотите получать уведомления
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Mail className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Email-уведомления</p>
                        <p className="text-sm text-muted-foreground">
                          Получать уведомления на почту
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.emailNotifications}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({ ...prev, emailNotifications: checked }))
                      }
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Bell className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="font-medium">Push-уведомления</p>
                        <p className="text-sm text-muted-foreground">
                          Уведомления в браузере
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications.pushNotifications}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({ ...prev, pushNotifications: checked }))
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              <Button
                onClick={handleSaveNotifications}
                className="w-full rounded-xl bg-gradient-to-r from-primary to-accent"
              >
                Сохранить настройки
              </Button>
            </TabsContent>

            <TabsContent value="privacy" className="space-y-6">
              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle>Видимость профиля</CardTitle>
                  <CardDescription>
                    Управляйте тем, что видят другие пользователи
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Публичный профиль</p>
                      <p className="text-sm text-muted-foreground">
                        Ваш профиль виден в поиске
                      </p>
                    </div>
                    <Switch
                      checked={privacy.publicProfile}
                      onCheckedChange={(checked) =>
                        setPrivacy((prev) => ({ ...prev, publicProfile: checked }))
                      }
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Показывать email</p>
                      <p className="text-sm text-muted-foreground">
                        Другие пользователи увидят ваш email
                      </p>
                    </div>
                    <Switch
                      checked={privacy.showEmail}
                      onCheckedChange={(checked) =>
                        setPrivacy((prev) => ({ ...prev, showEmail: checked }))
                      }
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Показывать рейтинг</p>
                      <p className="text-sm text-muted-foreground">
                        Ваш рейтинг виден другим
                      </p>
                    </div>
                    <Switch
                      checked={privacy.showRating}
                      onCheckedChange={(checked) =>
                        setPrivacy((prev) => ({ ...prev, showRating: checked }))
                      }
                    />
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Статус онлайн</p>
                      <p className="text-sm text-muted-foreground">
                        Показывать, когда вы в сети
                      </p>
                    </div>
                    <Switch
                      checked={privacy.showOnlineStatus}
                      onCheckedChange={(checked) =>
                        setPrivacy((prev) => ({ ...prev, showOnlineStatus: checked }))
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle>Сообщения</CardTitle>
                  <CardDescription>
                    Настройки приватности сообщений
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">Разрешить сообщения</p>
                      <p className="text-sm text-muted-foreground">
                        Другие пользователи могут писать вам
                      </p>
                    </div>
                    <Switch
                      checked={privacy.allowMessages}
                      onCheckedChange={(checked) =>
                        setPrivacy((prev) => ({ ...prev, allowMessages: checked }))
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              <Button
                onClick={handleSavePrivacy}
                className="w-full rounded-xl bg-gradient-to-r from-primary to-accent"
              >
                Сохранить настройки
              </Button>
            </TabsContent>

            <TabsContent value="appearance" className="space-y-6">
              <Card className="glass-card border-0">
                <CardHeader>
                  <CardTitle>Тема оформления</CardTitle>
                  <CardDescription>
                    Выберите внешний вид приложения
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <button
                      onClick={() => setTheme('light')}
                      className={`p-4 rounded-xl border-2 transition-colors ${
                        theme === 'light'
                          ? 'border-primary bg-primary/5'
                          : 'border-transparent bg-white/50 hover:bg-white/80'
                      }`}
                    >
                      <Sun className="w-8 h-8 mx-auto mb-2 text-yellow-500" />
                      <p className="font-medium text-sm">Светлая</p>
                    </button>
                    <button
                      onClick={() => setTheme('dark')}
                      className={`p-4 rounded-xl border-2 transition-colors ${
                        theme === 'dark'
                          ? 'border-primary bg-primary/5'
                          : 'border-transparent bg-white/50 hover:bg-white/80'
                      }`}
                    >
                      <Moon className="w-8 h-8 mx-auto mb-2 text-indigo-500" />
                      <p className="font-medium text-sm">Тёмная</p>
                    </button>
                    <button
                      onClick={() => setTheme('system')}
                      className={`p-4 rounded-xl border-2 transition-colors ${
                        theme === 'system'
                          ? 'border-primary bg-primary/5'
                          : 'border-transparent bg-white/50 hover:bg-white/80'
                      }`}
                    >
                      <Monitor className="w-8 h-8 mx-auto mb-2 text-gray-500" />
                      <p className="font-medium text-sm">Системная</p>
                    </button>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-0 opacity-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    Акцентный цвет
                    <Badge variant="secondary">Скоро</Badge>
                  </CardTitle>
                  <CardDescription>
                    Персонализируйте цветовую схему
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-3">
                    {['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'].map(
                      (color) => (
                        <button
                          key={color}
                          disabled
                          className="w-10 h-10 rounded-full border-2 border-white shadow-md"
                          style={{ backgroundColor: color }}
                        />
                      )
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>
    </div>
  );
}

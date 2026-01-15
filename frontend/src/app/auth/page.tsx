'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { Logo } from '@/components/ui/logo';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from '@/components/ui/input-otp';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { authApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { Loader2, ArrowRight, Mail, KeyRound, User, Sparkles, Briefcase } from 'lucide-react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';

type AuthMode = 'login' | 'register';
type Step = 'email' | 'code' | 'password' | 'profile';

const roles = [
  { value: 'DEVELOPER', label: 'Разработчик' },
  { value: 'DESIGNER', label: 'Дизайнер' },
  { value: 'PM', label: 'Менеджер проекта' },
  { value: 'ANALYST', label: 'Аналитик' },
  { value: 'QA', label: 'Тестировщик' },
  { value: 'DEVOPS', label: 'DevOps' },
  { value: 'OTHER', label: 'Другое' },
];

const FloatingShape = ({ className, delay = 0 }: { className: string; delay?: number }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, scale: 0 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay, duration: 0.5 }}
  >
    <motion.div
      animate={{
        y: [0, -20, 0],
        rotate: [0, 5, -5, 0],
      }}
      transition={{
        duration: 4 + delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className="w-full h-full rounded-full bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-sm"
    />
  </motion.div>
);

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('DEVELOPER');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setAuth } = useAuth();

  const resetForm = () => {
    setStep('email');
    setCode('');
    setPassword('');
    setConfirmPassword('');
    setName('');
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    resetForm();
  };

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'login') {
        await authApi.loginRequestCode(email);
      } else {
        await authApi.registerRequestCode(email);
      }
      setStep('code');
      toast({
        title: 'Код отправлен',
        description: 'Проверьте почту и введите 6-значный код',
      });
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'login') {
        await authApi.loginVerifyCode(email, code);
        setStep('password');
      } else {
        await authApi.registerVerifyCode(email, code);
        setStep('profile');
      }
      toast({
        title: 'Email подтвержден',
        description: mode === 'login' ? 'Введите пароль' : 'Заполните профиль',
      });
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authApi.loginWithPassword(email, password);
      setAuth(response);
      toast({ title: 'Добро пожаловать!' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast({
        title: 'Ошибка',
        description: 'Пароли не совпадают',
        variant: 'destructive',
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: 'Ошибка',
        description: 'Пароль должен быть минимум 6 символов',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      const response = await authApi.registerComplete({ email, password, name, role });
      setAuth(response);
      toast({ title: 'Регистрация завершена!' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStepTitle = () => {
    if (step === 'email') return mode === 'login' ? 'Вход в аккаунт' : 'Создать аккаунт';
    if (step === 'code') return 'Подтвердите email';
    if (step === 'password') return 'Введите пароль';
    return 'Заполните профиль';
  };

  const getStepDescription = () => {
    if (step === 'email') return mode === 'login'
      ? 'Рады видеть вас снова!'
      : 'Присоединяйтесь к сообществу';
    if (step === 'code') return `Мы отправили код на ${email}`;
    if (step === 'password') return 'Осталось совсем чуть-чуть';
    return 'Расскажите о себе';
  };

  const formVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, x: -20, transition: { duration: 0.2 } },
  };

  return (
    <div className="min-h-screen peach-gradient relative overflow-hidden">
      <FloatingShape className="absolute top-20 left-10 w-32 h-32" delay={0} />
      <FloatingShape className="absolute top-40 right-20 w-24 h-24" delay={0.2} />
      <FloatingShape className="absolute bottom-32 left-1/4 w-20 h-20" delay={0.4} />
      <FloatingShape className="absolute bottom-20 right-10 w-28 h-28" delay={0.3} />
      <FloatingShape className="absolute top-1/2 left-5 w-16 h-16" delay={0.5} />

      <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <motion.div
            className="flex justify-center mb-8"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          >
            <Logo size="xl" />
          </motion.div>

          <motion.div
            className="glass-card rounded-3xl p-8 shadow-2xl peach-glow"
            layout
          >
            <motion.div
              className="text-center mb-8"
              key={`${mode}-${step}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-2xl font-bold text-foreground mb-2">
                {getStepTitle()}
              </h1>
              <p className="text-muted-foreground">{getStepDescription()}</p>
            </motion.div>

            <AnimatePresence mode="wait">
              {step === 'email' && (
                <motion.form
                  key="email-form"
                  variants={formVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onSubmit={handleRequestCode}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-10 h-12 rounded-xl bg-white/50 border-white/20 focus:bg-white transition-colors"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl text-base font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        Продолжить
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </motion.form>
              )}

              {step === 'code' && (
                <motion.form
                  key="code-form"
                  variants={formVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onSubmit={handleVerifyCode}
                  className="space-y-6"
                >
                  <div className="space-y-4">
                    <Label className="text-sm font-medium text-center block">
                      Код подтверждения
                    </Label>
                    <div className="flex justify-center">
                      <InputOTP
                        maxLength={6}
                        value={code}
                        onChange={(value) => setCode(value)}
                        pattern={REGEXP_ONLY_DIGITS}
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} className="w-12 h-14 text-xl rounded-l-xl bg-white/50 border-white/30" />
                          <InputOTPSlot index={1} className="w-12 h-14 text-xl bg-white/50 border-white/30" />
                          <InputOTPSlot index={2} className="w-12 h-14 text-xl bg-white/50 border-white/30" />
                        </InputOTPGroup>
                        <InputOTPSeparator />
                        <InputOTPGroup>
                          <InputOTPSlot index={3} className="w-12 h-14 text-xl bg-white/50 border-white/30" />
                          <InputOTPSlot index={4} className="w-12 h-14 text-xl bg-white/50 border-white/30" />
                          <InputOTPSlot index={5} className="w-12 h-14 text-xl rounded-r-xl bg-white/50 border-white/30" />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                    <p className="text-xs text-center text-muted-foreground">
                      Введите 6-значный код из письма
                    </p>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl text-base font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
                    disabled={loading || code.length !== 6}
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        Подтвердить
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => setStep('email')}
                  >
                    Изменить email
                  </Button>
                </motion.form>
              )}

              {step === 'password' && (
                <motion.form
                  key="password-form"
                  variants={formVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onSubmit={handleLogin}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium">Пароль</Label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <PasswordInput
                        id="password"
                        placeholder="Введите пароль"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-10 h-12 rounded-xl bg-white/50 border-white/20 transition-colors border-1 border-2"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl text-base font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        Войти
                        <Sparkles className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={resetForm}
                  >
                    Начать заново
                  </Button>
                </motion.form>
              )}

              {step === 'profile' && (
                <motion.form
                  key="profile-form"
                  variants={formVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onSubmit={handleRegister}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium">Имя</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="name"
                        type="text"
                        placeholder="Как вас зовут?"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="pl-10 h-12 rounded-xl bg-white/50 border-white/20 focus:bg-white transition-colors"
                        required
                        minLength={2}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role" className="text-sm font-medium">Роль</Label>
                    <Select value={role} onValueChange={setRole}>
                      <SelectTrigger className="h-12 rounded-xl bg-white/50 border-white/20 focus:bg-white transition-colors">
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-muted-foreground" />
                          <SelectValue placeholder="Выберите роль" />
                        </div>
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {roles.map((r) => (
                          <SelectItem key={r.value} value={r.value} className="rounded-lg">
                            {r.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reg-password" className="text-sm font-medium">Пароль</Label>
                    <PasswordInput
                      id="reg-password"
                      placeholder="Минимум 6 символов"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-12 rounded-xl bg-white/50 border-white/20 focus:bg-white transition-colors"
                      required
                      minLength={6}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password" className="text-sm font-medium">Повторите пароль</Label>
                    <PasswordInput
                      id="confirm-password"
                      placeholder="Повторите пароль"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="h-12 rounded-xl bg-white/50 border-white/20 focus:bg-white transition-colors"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl text-base font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        Создать аккаунт
                        <Sparkles className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>

            {step === 'email' && (
              <motion.div
                className="mt-8 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/20" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white/80 px-2 text-muted-foreground rounded">
                      или
                    </span>
                  </div>
                </div>

                <motion.button
                  type="button"
                  onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                  className="mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {mode === 'login' ? (
                    <>
                      Нет аккаунта?{' '}
                      <span className="text-primary font-semibold">Зарегистрироваться</span>
                    </>
                  ) : (
                    <>
                      Уже есть аккаунт?{' '}
                      <span className="text-primary font-semibold">Войти</span>
                    </>
                  )}
                </motion.button>
              </motion.div>
            )}
          </motion.div>

          <motion.p
            className="text-center text-sm text-white/60 mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Находи проекты. Собирай команду. Достигай целей.
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}

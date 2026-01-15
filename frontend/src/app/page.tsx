'use client';

import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';
import {
  Sparkles,
  Users,
  TrendingUp,
  Zap,
  Heart,
  ArrowRight,
  Code,
  Palette,
  Briefcase,
  LayoutDashboard,
  MousePointer2,
  Target,
  Rocket,
  Shield,
} from 'lucide-react';
import { useRef } from 'react';

const GradientOrb = ({
  className,
  delay = 0,
  size = 300,
}: {
  className: string;
  delay?: number;
  size?: number;
}) => {
  return (
    <motion.div
      className={`absolute rounded-full blur-3xl opacity-60 pointer-events-none ${className}`}
      style={{ width: size, height: size }}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{
        opacity: [0.4, 0.6, 0.4],
        scale: [1, 1.2, 1],
        x: [0, 30, 0],
        y: [0, -20, 0],
      }}
      transition={{
        delay,
        duration: 8,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
};

const FloatingParticle = ({ delay = 0, x, y }: { delay?: number; x: string; y: string }) => {
  return (
    <motion.div
      className="absolute w-2 h-2 rounded-full bg-white/40"
      style={{ left: x, top: y }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{
        opacity: [0, 1, 0],
        scale: [0, 1, 0],
        y: [0, -100],
      }}
      transition={{
        delay,
        duration: 3,
        repeat: Infinity,
        ease: 'easeOut',
      }}
    />
  );
};

const FeatureCard = ({
  icon: Icon,
  title,
  description,
  delay,
  gradient,
}: {
  icon: any;
  title: string;
  description: string;
  delay: number;
  gradient: string;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    whileHover={{
      y: -8,
      scale: 1.02,
      transition: { duration: 0.3, ease: 'easeOut' }
    }}
    className="group relative"
  >
    <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/50 to-accent/50 rounded-3xl blur-lg opacity-0 group-hover:opacity-75 transition-opacity duration-500" />

    <div className="relative glass-card rounded-3xl p-8 h-full border border-white/20 backdrop-blur-xl bg-white/80 dark:bg-black/40 overflow-hidden">
      <div className={`absolute top-0 right-0 w-32 h-32 ${gradient} rounded-full blur-3xl opacity-20 group-hover:opacity-40 transition-opacity`} />

      <div className="relative z-10">
        <motion.div
          className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300"
          whileHover={{ rotate: [0, -10, 10, 0] }}
          transition={{ duration: 0.5 }}
        >
          <Icon className="w-8 h-8 text-primary" />
        </motion.div>
        <h3 className="text-xl font-bold text-foreground mb-3">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  </motion.div>
);

const RoleTag = ({
  icon: Icon,
  label,
  delay,
}: {
  icon: any;
  label: string;
  delay: number;
}) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.5, y: 20 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    transition={{ delay, type: 'spring', stiffness: 200, damping: 15 }}
    whileHover={{ scale: 1.1, y: -3 }}
    whileTap={{ scale: 0.95 }}
    className="group relative cursor-pointer"
  >
    <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-full blur-md opacity-0 group-hover:opacity-50 transition-opacity" />
    <div className="relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/90 backdrop-blur-sm shadow-lg border border-white/50 group-hover:border-primary/30 transition-colors">
      <Icon className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
      <span className="text-sm font-semibold text-foreground">{label}</span>
    </div>
  </motion.div>
);

const AnimatedStat = ({ value, label, delay }: { value: string; label: string; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    className="text-center group"
  >
    <motion.div
      className="text-4xl md:text-5xl font-bold text-gradient mb-2"
      whileHover={{ scale: 1.1 }}
      transition={{ type: 'spring', stiffness: 400 }}
    >
      {value}
    </motion.div>
    <div className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{label}</div>
  </motion.div>
);

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const heroY = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <main ref={containerRef} className="min-h-screen relative overflow-hidden">
      <div className="fixed inset-0 peach-gradient" />

      <GradientOrb className="bg-gradient-to-r from-primary/40 to-accent/40 top-20 -left-32" delay={0} size={400} />
      <GradientOrb className="bg-gradient-to-r from-accent/30 to-primary/30 top-1/3 -right-32" delay={2} size={500} />
      <GradientOrb className="bg-gradient-to-r from-primary/20 to-accent/20 bottom-20 left-1/4" delay={4} size={300} />

      {[...Array(8)].map((_, i) => (
        <FloatingParticle
          key={i}
          delay={i * 0.5}
          x={`${10 + i * 12}%`}
          y={`${40 + (i % 3) * 20}%`}
        />
      ))}

      <div className="fixed inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }}
      />

      <motion.header
        className="relative z-50 px-6 py-5"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo size="md" />
          {!isLoading && (
            isAuthenticated ? (
              <Link href="/dashboard">
                <Button
                  className="rounded-2xl px-6 h-12 bg-white/80 hover:bg-white border border-white/50 text-foreground shadow-lg backdrop-blur-sm gap-2 font-semibold transition-all hover:scale-105"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Панель управления
                </Button>
              </Link>
            ) : (
              <Link href="/auth">
                <Button
                  className="rounded-2xl px-6 h-12 bg-white/80 hover:bg-white border border-white/50 text-foreground shadow-lg backdrop-blur-sm font-semibold transition-all hover:scale-105"
                >
                  Войти
                </Button>
              </Link>
            )
          )}
        </div>
      </motion.header>

      <motion.div
        className="relative z-10 container mx-auto px-6 pt-16 pb-24"
        style={{ y: heroY, opacity: heroOpacity }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/70 backdrop-blur-sm mb-8 shadow-lg border border-white/50"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              >
                <Sparkles className="w-4 h-4 text-primary" />
              </motion.div>
              <span className="text-sm font-semibold text-foreground">Подбор команды с помощью ИИ</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="text-6xl md:text-8xl font-black mb-8 tracking-tight"
            >
              <span className="text-foreground">Найди </span>
              <span className="text-gradient relative">
                идеальную
                <motion.span
                  className="absolute -bottom-2 left-0 right-0 h-3 bg-gradient-to-r from-primary/30 to-accent/30 rounded-full blur-sm"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.8, duration: 0.6 }}
                />
              </span>
              <br />
              <span className="text-foreground">команду</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Создавай проекты, свайпай участников, собирай dream team.
              <span className="text-foreground font-medium"> Искусственный интеллект </span>
              поможет найти людей с нужными навыками.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/auth">
                <Button
                  size="lg"
                  className="h-16 px-10 rounded-2xl text-lg font-bold bg-gradient-to-r from-primary via-primary to-accent hover:opacity-90 transition-all shadow-2xl shadow-primary/25 hover:shadow-primary/40 hover:scale-105 relative overflow-hidden group"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    Начать бесплатно
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-accent to-primary"
                    initial={{ x: '100%' }}
                    whileHover={{ x: 0 }}
                    transition={{ duration: 0.3 }}
                  />
                </Button>
              </Link>
              <Link href="/projects">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-16 px-10 rounded-2xl text-lg font-bold border-2 border-foreground/20 bg-white/60 hover:bg-white backdrop-blur-sm hover:border-primary/50 transition-all hover:scale-105"
                >
                  <MousePointer2 className="w-5 h-5 mr-2" />
                  Смотреть проекты
                </Button>
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="flex flex-wrap gap-4 justify-center mb-24"
          >
            <RoleTag icon={Code} label="Разработчики" delay={0.7} />
            <RoleTag icon={Palette} label="Дизайнеры" delay={0.8} />
            <RoleTag icon={Briefcase} label="Менеджеры" delay={0.9} />
            <RoleTag icon={TrendingUp} label="Аналитики" delay={1.0} />
            <RoleTag icon={Rocket} label="Стартаперы" delay={1.1} />
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 mb-24">
            <FeatureCard
              icon={Zap}
              title="Умный подбор"
              description="ИИ анализирует навыки, опыт и предпочтения, чтобы найти идеальных кандидатов для вашего проекта"
              delay={0.8}
              gradient="bg-gradient-to-br from-yellow-400 to-orange-500"
            />
            <FeatureCard
              icon={Target}
              title="Конструктор команды"
              description="Получайте рекомендации по составу команды и узнавайте, каких специалистов не хватает"
              delay={0.9}
              gradient="bg-gradient-to-br from-blue-400 to-purple-500"
            />
            <FeatureCard
              icon={Shield}
              title="Прогноз успеха"
              description="Оценка потенциала успеха проекта на основе состава команды и выбранных технологий"
              delay={1.0}
              gradient="bg-gradient-to-br from-green-400 to-emerald-500"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.6 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 rounded-[2.5rem] blur-2xl" />

            <div className="relative glass-card rounded-[2.5rem] p-10 md:p-14 border border-white/30 backdrop-blur-xl bg-white/70">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
                <AnimatedStat value="500+" label="Активных проектов" delay={1.2} />
                <AnimatedStat value="2K+" label="Участников" delay={1.3} />
                <AnimatedStat value="85%" label="Точность подбора" delay={1.4} />
                <AnimatedStat value="50+" label="Навыков" delay={1.5} />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            className="mt-24 text-center"
          >
            <motion.div
              className="inline-flex items-center gap-2 mb-6"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Heart className="w-6 h-6 text-primary" />
              <span className="text-lg font-medium text-foreground/80">Присоединяйся к сообществу</span>
            </motion.div>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-8">
              Готов найти <span className="text-gradient">свою команду</span>?
            </h2>
            <Link href="/auth">
              <Button
                size="lg"
                className="h-16 px-12 rounded-2xl text-lg font-bold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all shadow-2xl shadow-primary/25 hover:shadow-primary/40 hover:scale-105"
              >
                Начать сейчас
                <Sparkles className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </motion.div>

      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3, duration: 0.5 }}
        className="relative z-10 border-t border-white/20 py-8 mt-20"
      >
        <div className="container mx-auto px-6 text-center">
          <p className="text-foreground/60 font-medium">
            © 2024 SwipeProject. Создано с любовью ❤️
          </p>
        </div>
      </motion.footer>
    </main>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import { Heart, X, ArrowLeft, Users, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { swipeApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { Navbar } from '@/components/layout/Navbar';
import Link from 'next/link';

const FloatingShape = ({
  className,
  delay = 0,
}: {
  className: string;
  delay?: number;
}) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, scale: 0 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay, duration: 0.5 }}
  >
    <motion.div
      animate={{
        y: [0, -10, 0],
        rotate: [0, 3, -3, 0],
      }}
      transition={{
        duration: 4 + delay * 2,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className="w-full h-full rounded-full bg-gradient-to-br from-white/30 to-white/10 backdrop-blur-sm"
    />
  </motion.div>
);

export default function SwipePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, token } = useAuth();
  const queryClient = useQueryClient();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-25, 25]);
  const likeOpacity = useTransform(x, [0, 100], [0, 1]);
  const dislikeOpacity = useTransform(x, [-100, 0], [1, 0]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth');
    }
  }, [isAuthenticated, authLoading, router]);

  const { data: projects, isLoading } = useQuery({
    queryKey: ['swipe-projects'],
    queryFn: () => swipeApi.getProjects(token!, 100),
    enabled: !!token,
    staleTime: 5 * 60 * 1000, 
  });

  const swipeMutation = useMutation({
    mutationFn: ({ projectId, type }: { projectId: string; type: string }) =>
      swipeApi.swipeProject(token!, projectId, type),
    onSuccess: (data) => {
      if (data.match) {
        toast({
          title: 'Match!',
          description: 'Вы понравились друг другу! Приглашение отправлено.',
        });
        queryClient.invalidateQueries({ queryKey: ['invites'] });
      }
    },
  });

  const currentProject = projects?.[currentIndex];

  const handleSwipe = (type: 'LIKE' | 'DISLIKE' | 'SUPERLIKE') => {
    if (!currentProject || isAnimating) return;
    setIsAnimating(true);

    const animateX = type === 'DISLIKE' ? -400 : 400;
    const animateY = type === 'SUPERLIKE' ? -400 : 0;

    x.set(type === 'DISLIKE' ? -300 : type === 'LIKE' ? 300 : 0);

    setTimeout(() => {
      swipeMutation.mutate({ projectId: currentProject.id, type });
      setCurrentIndex((prev) => prev + 1);
      x.set(0);
      setIsAnimating(false);
    }, 300);
  };

  if (authLoading || !isAuthenticated) return null;

  return (
    <div className="min-h-screen peach-gradient-soft relative overflow-hidden">
      <FloatingShape className="absolute top-20 left-10 w-20 h-20" delay={0} />
      <FloatingShape className="absolute top-40 right-16 w-16 h-16" delay={0.2} />
      <FloatingShape className="absolute bottom-40 left-[10%] w-24 h-24" delay={0.3} />
      <FloatingShape className="absolute bottom-20 right-[15%] w-20 h-20" delay={0.4} />

      <div className="relative z-20">
        <Navbar showBackButton backHref="/dashboard" backLabel="Назад" />
      </div>

      <main className="container mx-auto px-4 py-8 flex flex-col items-center relative z-10">
        {isLoading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">Загружаем проекты...</p>
          </motion.div>
        ) : !currentProject ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md"
          >
            <Card className="glass-card border-0 text-center p-8">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-10 h-10 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-3">Проекты закончились</h2>
              <p className="text-muted-foreground mb-6">
                Вы просмотрели все доступные проекты. Загляните позже!
              </p>
              <Link href="/dashboard">
                <Button className="rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-90">
                  Вернуться на главную
                </Button>
              </Link>
            </Card>
          </motion.div>
        ) : (
          <>
            <div className="relative w-full max-w-md h-[520px] mb-8">
              {projects?.slice(currentIndex + 1, currentIndex + 3).map((p: any, i: number) => (
                <div
                  key={p.id}
                  className="absolute inset-0"
                  style={{
                    transform: `scale(${1 - (i + 1) * 0.05}) translateY(${(i + 1) * 10}px)`,
                    opacity: 1 - (i + 1) * 0.2,
                    zIndex: -i - 1,
                  }}
                >
                  <Card className="h-full glass-card border-0 shadow-lg" />
                </div>
              ))}

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentProject.id}
                  style={{ x, rotate }}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{
                    x: x.get() > 0 ? 400 : -400,
                    opacity: 0,
                    transition: { duration: 0.2 }
                  }}
                  drag={!isAnimating ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.x > 100) {
                      handleSwipe('LIKE');
                    } else if (info.offset.x < -100) {
                      handleSwipe('DISLIKE');
                    }
                  }}
                  className="absolute inset-0 cursor-grab active:cursor-grabbing"
                >
                  <Card className="h-full glass-card border-0 shadow-xl overflow-hidden">
                    <motion.div
                      style={{ opacity: likeOpacity }}
                      className="absolute top-6 right-6 z-10 px-4 py-2 rounded-xl bg-green-500 text-white font-bold rotate-12"
                    >
                      LIKE
                    </motion.div>
                    <motion.div
                      style={{ opacity: dislikeOpacity }}
                      className="absolute top-6 left-6 z-10 px-4 py-2 rounded-xl bg-red-500 text-white font-bold -rotate-12"
                    >
                      NOPE
                    </motion.div>

                    <div className="h-28 peach-gradient relative">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4">
                        <span className="px-3 py-1 rounded-full text-xs bg-white/90 text-foreground font-medium">
                          {currentProject.status}
                        </span>
                      </div>
                    </div>

                    <CardContent className="p-6">
                      <h2 className="text-2xl font-bold mb-3 text-foreground">
                        {currentProject.title}
                      </h2>

                      <div className="flex gap-2 mb-4 flex-wrap">
                        {currentProject.tags?.slice(0, 4).map((t: any) => (
                          <span
                            key={t.id}
                            className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium"
                          >
                            {t.tag}
                          </span>
                        ))}
                      </div>

                      <p className="text-muted-foreground mb-5 line-clamp-3">
                        {currentProject.description}
                      </p>

                      <div className="space-y-3 text-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <Users className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <p className="text-muted-foreground">Команда</p>
                            <p className="font-medium">
                              {currentProject.team?.members?.length || 0} / {currentProject.maxMembers} участников
                            </p>
                          </div>
                        </div>

                        {currentProject.requiredSkills?.length > 0 && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-2">Нужны:</p>
                            <div className="flex gap-1.5 flex-wrap">
                              {currentProject.requiredSkills.slice(0, 5).map((s: any) => (
                                <span
                                  key={s.id}
                                  className="px-2 py-0.5 bg-secondary rounded text-xs"
                                >
                                  {s.skill.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatePresence>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center gap-8"
            >
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSwipe('DISLIKE')}
                disabled={isAnimating}
                className="w-18 h-18 rounded-full bg-white shadow-lg border-2 border-red-200 flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50 p-5"
              >
                <X className="w-10 h-10" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSwipe('LIKE')}
                disabled={isAnimating}
                className="w-18 h-18 rounded-full bg-gradient-to-br from-primary to-accent shadow-lg flex items-center justify-center text-white hover:shadow-xl transition-shadow disabled:opacity-50 peach-glow p-5"
              >
                <Heart className="w-10 h-10" />
              </motion.button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center text-sm text-muted-foreground mt-6"
            >
              Свайп влево/вправо или используйте кнопки
            </motion.p>
          </>
        )}
      </main>
    </div>
  );
}

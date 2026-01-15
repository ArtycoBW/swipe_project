'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';
import {
  Star,
  MessageSquare,
  Loader2,
  ThumbsUp,
  Zap,
  Users,
  Clock,
  Heart,
  Code,
} from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface MemberRatingProps {
  memberId: string;
  memberName: string;
  memberAvatar?: string;
  projectId: string;
}

const ratingCategories = [
  { id: 'communication', label: 'Коммуникация', icon: MessageSquare },
  { id: 'skills', label: 'Навыки', icon: Code },
  { id: 'teamwork', label: 'Работа в команде', icon: Users },
  { id: 'reliability', label: 'Надёжность', icon: Clock },
  { id: 'creativity', label: 'Креативность', icon: Zap },
];

export function MemberRating({
  memberId,
  memberName,
  memberAvatar,
  projectId,
}: MemberRatingProps) {
  const { token, user } = useAuth();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [ratings, setRatings] = useState<Record<string, number>>({
    communication: 0,
    skills: 0,
    teamwork: 0,
    reliability: 0,
    creativity: 0,
  });
  const [comment, setComment] = useState('');
  const [hoveredStars, setHoveredStars] = useState<Record<string, number>>({});

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const { data: existingRating } = useQuery({
    queryKey: ['member-rating', memberId, projectId],
    queryFn: async () => {
      const res = await fetch(
        `${API_URL}/api/ratings/member/${memberId}?projectId=${projectId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!token && !!memberId && isOpen,
  });

  const { data: memberStats } = useQuery({
    queryKey: ['member-stats', memberId],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/ratings/member/${memberId}/stats`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!token && !!memberId,
  });

  const submitMutation = useMutation({
    mutationFn: async (data: { ratings: Record<string, number>; comment: string }) => {
      const res = await fetch(`${API_URL}/api/ratings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          targetUserId: memberId,
          projectId,
          ...data,
        }),
      });
      if (!res.ok) throw new Error('Ошибка при сохранении оценки');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['member-rating', memberId] });
      queryClient.invalidateQueries({ queryKey: ['member-stats', memberId] });
      toast({ title: 'Оценка сохранена' });
      setIsOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: 'Ошибка',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleSubmit = () => {
    const hasRatings = Object.values(ratings).some((r) => r > 0);
    if (!hasRatings) {
      toast({
        title: 'Ошибка',
        description: 'Оцените хотя бы один критерий',
        variant: 'destructive',
      });
      return;
    }
    submitMutation.mutate({ ratings, comment });
  };

  const renderStars = (category: string, currentValue: number) => {
    const hovered = hoveredStars[category] || 0;
    const displayValue = hovered || currentValue;

    return (
      <div
        className="flex gap-1"
        onMouseLeave={() => setHoveredStars((prev) => ({ ...prev, [category]: 0 }))}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <motion.button
            key={star}
            type="button"
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            onMouseEnter={() => setHoveredStars((prev) => ({ ...prev, [category]: star }))}
            onClick={() => setRatings((prev) => ({ ...prev, [category]: star }))}
            className="focus:outline-none"
          >
            <Star
              className={`w-6 h-6 transition-colors ${
                star <= displayValue
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          </motion.button>
        ))}
      </div>
    );
  };

  const averageRating = memberStats?.average || 0;
  const totalRatings = memberStats?.count || 0;

  if (memberId === user?.id) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2 rounded-xl">
          <Star className="w-4 h-4" />
          <span className="hidden sm:inline">Оценить</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src={memberAvatar} />
              <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                {getInitials(memberName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <span className="block">Оценить участника</span>
              <span className="text-sm font-normal text-muted-foreground">
                {memberName}
              </span>
            </div>
          </DialogTitle>
          <DialogDescription>
            Оцените работу участника по различным критериям
          </DialogDescription>
        </DialogHeader>

        {totalRatings > 0 && (
          <Card className="border-0 bg-gradient-to-br from-primary/5 to-accent/5">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(averageRating)
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-semibold">{averageRating.toFixed(1)}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  {totalRatings} оценок
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          {ratingCategories.map((category) => {
            const Icon = category.icon;
            return (
              <div key={category.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="font-medium">{category.label}</span>
                </div>
                {renderStars(category.id, ratings[category.id])}
              </div>
            );
          })}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Комментарий (опционально)</label>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Напишите отзыв о работе участника..."
            className="rounded-xl resize-none"
            rows={3}
          />
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 rounded-xl"
            onClick={() => setIsOpen(false)}
          >
            Отмена
          </Button>
          <Button
            className="flex-1 rounded-xl bg-gradient-to-r from-primary to-accent"
            onClick={handleSubmit}
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <ThumbsUp className="w-4 h-4 mr-2" />
                Сохранить
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function UserRatingBadge({ userId }: { userId: string }) {
  const { token } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ['member-stats', userId],
    queryFn: async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/ratings/member/${userId}/stats`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!token && !!userId,
  });

  if (!stats || stats.count === 0) return null;

  return (
    <Badge variant="secondary" className="gap-1">
      <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
      {stats.average.toFixed(1)}
    </Badge>
  );
}

export function UserRatingCard({ userId }: { userId: string }) {
  const { token } = useAuth();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['member-detailed-stats', userId],
    queryFn: async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/ratings/member/${userId}/detailed`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!token && !!userId,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-4">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!stats) return null;

  return (
    <Card className="glass-card border-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-400" />
          Рейтинг участника
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 mb-4">
          <div className="text-3xl font-bold">{stats.average.toFixed(1)}</div>
          <div className="flex flex-col">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(stats.average)
                      ? 'text-yellow-400 fill-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {stats.count} оценок
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {ratingCategories.map((category) => {
            const value = stats.categories?.[category.id] || 0;
            const Icon = category.icon;
            return (
              <div key={category.id}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    <span>{category.label}</span>
                  </div>
                  <span className="font-medium">{value.toFixed(1)}</span>
                </div>
                <Progress value={value * 20} className="h-1.5" />
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

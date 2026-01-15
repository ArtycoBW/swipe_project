'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { aiApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Sparkles,
  Brain,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Loader2,
  RefreshCw,
  Target,
  Zap,
  Shield,
  Star,
} from 'lucide-react';

interface AITeamBuilderProps {
  projectId: string;
  teamId?: string;
}

export function AITeamBuilder({ projectId, teamId }: AITeamBuilderProps) {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<'analysis' | 'predict' | 'suggest'>('analysis');

  const {
    data: analysis,
    isLoading: analysisLoading,
    refetch: refetchAnalysis,
  } = useQuery({
    queryKey: ['ai-analysis', teamId],
    queryFn: () => aiApi.analyzeTeam(token!, teamId!),
    enabled: !!token && !!teamId,
    retry: false,
  });

  const {
    data: prediction,
    isLoading: predictionLoading,
    refetch: refetchPrediction,
  } = useQuery({
    queryKey: ['ai-prediction', projectId],
    queryFn: () => aiApi.predictSuccess(token!, projectId),
    enabled: !!token && activeTab === 'predict',
    retry: false,
  });

  const {
    data: suggestions,
    isLoading: suggestionsLoading,
    refetch: refetchSuggestions,
  } = useQuery({
    queryKey: ['ai-suggestions', projectId],
    queryFn: () => aiApi.suggestMembers(token!, projectId),
    enabled: !!token && activeTab === 'suggest',
    retry: false,
  });

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    if (score >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <Card className="glass-card border-0">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center relative overflow-hidden group-hover:scale-105 transition-transform">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 animate-pulse" />
              <Brain className="w-6 h-6 text-purple-500 relative z-10" />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                ИИ-конструктор команды
                <Badge variant="secondary" className="text-xs bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 border-0">
                  Бета
                </Badge>
              </CardTitle>
              <CardDescription className="text-sm">Умный анализ команды с помощью Gemini AI</CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex gap-2 mb-6 p-1 rounded-xl bg-white/50">
          <Button
            variant={activeTab === 'analysis' ? 'default' : 'ghost'}
            size="sm"
            className={`flex-1 rounded-lg gap-2 ${
              activeTab === 'analysis' ? 'bg-gradient-to-r from-primary to-accent' : ''
            }`}
            onClick={() => setActiveTab('analysis')}
          >
            <Users className="w-4 h-4" />
            Анализ
          </Button>
          <Button
            variant={activeTab === 'predict' ? 'default' : 'ghost'}
            size="sm"
            className={`flex-1 rounded-lg gap-2 ${
              activeTab === 'predict' ? 'bg-gradient-to-r from-primary to-accent' : ''
            }`}
            onClick={() => setActiveTab('predict')}
          >
            <TrendingUp className="w-4 h-4" />
            Прогноз
          </Button>
          <Button
            variant={activeTab === 'suggest' ? 'default' : 'ghost'}
            size="sm"
            className={`flex-1 rounded-lg gap-2 ${
              activeTab === 'suggest' ? 'bg-gradient-to-r from-primary to-accent' : ''
            }`}
            onClick={() => setActiveTab('suggest')}
          >
            <Sparkles className="w-4 h-4" />
            Подбор
          </Button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'analysis' && (
            <motion.div
              key="analysis"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {!teamId ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="text-muted-foreground">
                    Команда не сформирована
                  </p>
                </div>
              ) : analysisLoading ? (
                <div className="flex flex-col items-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
                  <p className="text-muted-foreground">AI анализирует команду...</p>
                </div>
              ) : analysis ? (
                <div className="space-y-6">
                  <div className="text-center p-4 rounded-xl bg-white/50">
                    <p className="text-sm text-muted-foreground mb-2">Баланс команды</p>
                    <div className={`text-4xl font-bold ${getScoreColor(analysis.balanceScore)}`}>
                      {analysis.balanceScore}%
                    </div>
                  </div>

                  {analysis.skillCoverage && (
                    <div>
                      <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                        <Target className="w-4 h-4 text-primary" />
                        Покрытие навыков
                      </h4>
                      <div className="space-y-2">
                        {Object.entries(analysis.skillCoverage).map(([skill, coverage]: [string, any]) => (
                          <div key={skill}>
                            <div className="flex justify-between text-sm mb-1">
                              <span>{skill}</span>
                              <span className={getScoreColor(coverage)}>{coverage}%</span>
                            </div>
                            <Progress value={coverage} className="h-2" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysis.gaps?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-yellow-500" />
                        Недостающие навыки
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {analysis.gaps.map((gap: string) => (
                          <Badge key={gap} variant="outline" className="bg-yellow-50 border-yellow-200">
                            {gap}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysis.recommendations?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-primary" />
                        Рекомендации
                      </h4>
                      <ul className="space-y-2">
                        {analysis.recommendations.map((rec: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    className="w-full rounded-xl gap-2"
                    onClick={() => refetchAnalysis()}
                  >
                    <RefreshCw className="w-4 h-4" />
                    Обновить анализ
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Button
                    onClick={() => refetchAnalysis()}
                    className="rounded-xl gap-2 bg-gradient-to-r from-primary to-accent"
                  >
                    <Brain className="w-4 h-4" />
                    Запустить анализ
                  </Button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'predict' && (
            <motion.div
              key="predict"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {predictionLoading ? (
                <div className="flex flex-col items-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
                  <p className="text-muted-foreground">AI оценивает шансы успеха...</p>
                </div>
              ) : prediction ? (
                <div className="space-y-6">
                  <div className="text-center p-6 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10">
                    <p className="text-sm text-muted-foreground mb-2">Прогноз успеха</p>
                    <div className={`text-5xl font-bold ${getScoreColor(prediction.successRate)}`}>
                      {prediction.successRate}%
                    </div>
                    <div className="flex items-center justify-center gap-1 mt-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-5 h-5 ${
                            star <= prediction.successRate / 20
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {prediction.factors && (
                    <div>
                      <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                        <Shield className="w-4 h-4 text-primary" />
                        Факторы оценки
                      </h4>
                      <div className="space-y-3">
                        {Object.entries(prediction.factors).map(([factor, score]: [string, any]) => (
                          <div key={factor} className="flex items-center gap-3">
                            <div className="flex-1">
                              <div className="flex justify-between text-sm mb-1">
                                <span>{factor}</span>
                                <span className={getScoreColor(score)}>{score}%</span>
                              </div>
                              <Progress value={score} className="h-2" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {prediction.risks?.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-orange-500" />
                        Риски
                      </h4>
                      <ul className="space-y-2">
                        {prediction.risks.map((risk: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0 mt-2" />
                            {risk}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    className="w-full rounded-xl gap-2"
                    onClick={() => refetchPrediction()}
                  >
                    <RefreshCw className="w-4 h-4" />
                    Обновить прогноз
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Button
                    onClick={() => refetchPrediction()}
                    className="rounded-xl gap-2 bg-gradient-to-r from-primary to-accent"
                  >
                    <TrendingUp className="w-4 h-4" />
                    Получить прогноз
                  </Button>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'suggest' && (
            <motion.div
              key="suggest"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {suggestionsLoading ? (
                <div className="flex flex-col items-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
                  <p className="text-muted-foreground">AI ищет подходящих кандидатов...</p>
                </div>
              ) : suggestions?.candidates?.length > 0 ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Рекомендованные кандидаты для вашего проекта:
                  </p>
                  {suggestions.candidates.map((candidate: any) => (
                    <motion.div
                      key={candidate.id}
                      whileHover={{ y: -2 }}
                      className="flex items-center gap-3 p-3 rounded-xl bg-white/50 border border-white/20"
                    >
                      <Avatar>
                        <AvatarImage src={candidate.avatar} />
                        <AvatarFallback className="bg-gradient-to-br from-primary to-accent text-white">
                          {getInitials(candidate.name || candidate.email)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium truncate">
                            {candidate.name || candidate.email}
                          </span>
                          <Badge variant="secondary" className="text-xs bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 border-0">
                            {candidate.matchScore}% совпадение
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {candidate.skills?.join(', ')}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        className="rounded-lg bg-gradient-to-r from-primary to-accent"
                      >
                        Пригласить
                      </Button>
                    </motion.div>
                  ))}

                  <Button
                    variant="outline"
                    className="w-full rounded-xl gap-2"
                    onClick={() => refetchSuggestions()}
                  >
                    <RefreshCw className="w-4 h-4" />
                    Найти ещё
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Sparkles className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="text-muted-foreground mb-4">
                    AI подберёт подходящих кандидатов
                  </p>
                  <Button
                    onClick={() => refetchSuggestions()}
                    className="rounded-xl gap-2 bg-gradient-to-r from-primary to-accent"
                  >
                    <Sparkles className="w-4 h-4" />
                    Найти кандидатов
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

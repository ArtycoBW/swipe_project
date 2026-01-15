import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

@Injectable()
export class AiService implements OnModuleInit {
  private genAI: GoogleGenerativeAI;
  private model: GenerativeModel;
  private readonly logger = new Logger(AiService.name);

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('GOOGLE_AI_KEY');
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    }
  }

  private isConfigured(): boolean {
    return !!this.model;
  }

  private parseAIResponse(text: string): any {
    try {
      // Remove markdown code blocks if present
      let cleanText = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '');

      // Try to find JSON object in the response
      const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      // If no JSON found, return as summary
      return { summary: text };
    } catch (error) {
      this.logger.warn('Failed to parse AI response as JSON', error);
      return { summary: text };
    }
  }

  async analyzeTeamBalance(teamId: string) {
    if (!this.isConfigured()) {
      return { error: 'AI не настроен. Добавьте GOOGLE_AI_KEY в .env' };
    }

    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      include: {
        project: {
          include: { requiredSkills: { include: { skill: true } } },
        },
        members: {
          where: { status: 'ACCEPTED' },
          include: {
            user: {
              include: { skills: { include: { skill: true } } },
            },
          },
        },
      },
    });

    if (!team) {
      return { error: 'Команда не найдена' };
    }

    const prompt = `Проанализируй баланс команды для проекта.

Проект: ${team.project.title}
Описание: ${team.project.description}

Требуемые навыки:
${team.project.requiredSkills.map((s: { skill: { name: any; }; minLevel: any; }) => `- ${s.skill.name} (минимум уровень ${s.minLevel})`).join('\n')}

Участники команды:
${team.members.map((m: { user: { name: any; email: any; skills: any[]; }; role: any; }) => `- ${m.user.name || m.user.email} (роль: ${m.role})
  Навыки: ${m.user.skills.map((s: { skill: { name: any; }; level: any; }) => `${s.skill.name} (${s.level}/5)`).join(', ')}`).join('\n\n')}

Проанализируй:
1. Покрыты ли все требуемые навыки?
2. Какие навыки отсутствуют или недостаточны?
3. Есть ли дисбаланс ролей?
4. Рекомендации по улучшению состава команды.

Ответь ТОЛЬКО в формате JSON (без markdown блоков):
{
  "coverage": 0-100,
  "missingSkills": ["skill1", "skill2"],
  "roleBalance": "описание баланса ролей",
  "recommendations": ["рекомендация 1", "рекомендация 2"],
  "summary": "краткое резюме"
}`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      if (!text) {
        return { error: 'AI не вернул ответ' };
      }

      return this.parseAIResponse(text);
    } catch (error: any) {
      this.logger.error('AI analysis failed', error);
      if (error.message?.includes('429') || error.message?.includes('quota')) {
        return { error: 'Превышен лимит запросов к AI. Попробуйте позже.' };
      }
      if (error.message?.includes('API key')) {
        return { error: 'Неверный API ключ Google AI' };
      }
      return { error: 'Ошибка AI анализа. Попробуйте позже.' };
    }
  }

  async predictProjectSuccess(projectId: string) {
    if (!this.isConfigured()) {
      return { error: 'AI не настроен. Добавьте GOOGLE_AI_KEY в .env' };
    }

    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        requiredSkills: { include: { skill: true } },
        team: {
          include: {
            members: {
              where: { status: 'ACCEPTED' },
              include: {
                user: {
                  include: {
                    skills: { include: { skill: true } },
                    ratingsReceived: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!project) {
      return { error: 'Проект не найден' };
    }

    const avgRatings = project.team?.members.map((m: { user: { ratingsReceived: any; }; }) => {
      const ratings = m.user.ratingsReceived;
      if (ratings.length === 0) return null;
      const totalScores = ratings.map((r: { communication: any; skills: any; teamwork: any; reliability: any; creativity: any; }) => {
        const categories = [r.communication, r.skills, r.teamwork, r.reliability, r.creativity].filter((c) => c > 0);
        return categories.length > 0 ? categories.reduce((a, b) => a + b, 0) / categories.length : 0;
      });
      return totalScores.reduce((a: any, b: any) => a + b, 0) / totalScores.length;
    });

    const prompt = `Оцени шансы успеха проекта на основе данных.

Проект: ${project.title}
Описание: ${project.description}
Статус: ${project.status}
Сроки: ${project.startDate || 'не указано'} - ${project.endDate || 'не указано'}

Требуемые навыки: ${project.requiredSkills.map((s: { skill: { name: any; }; }) => s.skill.name).join(', ')}

Команда (${project.team?.members.length || 0} человек):
${project.team?.members.map((m: { user: { name: any; email: any; skills: any[]; hoursPerWeek: any; }; role: any; }, i: number) => `- ${m.user.name || m.user.email}
  Роль: ${m.role}
  Навыки: ${m.user.skills.map((s: { skill: { name: any; }; level: any; }) => `${s.skill.name}(${s.level})`).join(', ')}
  Средний рейтинг: ${avgRatings?.[i]?.toFixed(1) || 'нет оценок'}
  Часов в неделю: ${m.user.hoursPerWeek}`).join('\n\n') || 'Команда не сформирована'}

Оцени проект и ответь ТОЛЬКО в формате JSON (без markdown блоков):
{
  "successScore": 0-100,
  "strengths": ["сильная сторона 1", "сильная сторона 2"],
  "risks": ["риск 1", "риск 2"],
  "recommendations": ["рекомендация 1"],
  "summary": "краткий вывод"
}`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      if (!text) {
        return { error: 'AI не вернул ответ' };
      }

      const parsedResult = this.parseAIResponse(text);

      if (parsedResult.successScore !== undefined) {
        await this.prisma.project.update({
          where: { id: projectId },
          data: {
            aiSuccessScore: parsedResult.successScore,
            aiAnalysis: JSON.stringify(parsedResult),
          },
        });
      }

      return parsedResult;
    } catch (error: any) {
      this.logger.error('AI prediction failed', error);
      if (error.message?.includes('429') || error.message?.includes('quota')) {
        return { error: 'Превышен лимит запросов к AI. Попробуйте позже.' };
      }
      if (error.message?.includes('API key')) {
        return { error: 'Неверный API ключ Google AI' };
      }
      return { error: 'Ошибка AI прогноза. Попробуйте позже.' };
    }
  }

  async suggestTeamMembers(projectId: string) {
    if (!this.isConfigured()) {
      return { error: 'AI не настроен. Добавьте GOOGLE_AI_KEY в .env' };
    }

    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        requiredSkills: { include: { skill: true } },
        team: {
          include: {
            members: {
              where: { status: 'ACCEPTED' },
              include: { user: { include: { skills: { include: { skill: true } } } } },
            },
          },
        },
      },
    });

    if (!project) {
      return { error: 'Проект не найден' };
    }

    const currentMemberIds = project.team?.members.map((m: { user: { id: any; }; }) => m.user.id) || [];
    const candidates = await this.prisma.user.findMany({
      where: {
        id: { notIn: [...currentMemberIds, project.ownerId] },
      },
      include: {
        skills: { include: { skill: true } },
        ratingsReceived: true,
      },
      take: 20,
    });

    const prompt = `Помоги подобрать участников для проекта.

Проект: ${project.title}
Требуемые навыки: ${project.requiredSkills.map((s: { skill: { name: any; }; minLevel: any; }) => `${s.skill.name} (мин. уровень ${s.minLevel})`).join(', ')}

Текущие участники: ${project.team?.members.map((m: { user: { name: any; email: any; }; role: any; }) => `${m.user.name || m.user.email} (${m.role})`).join(', ') || 'нет'}

Кандидаты:
${candidates.map((c: { name: any; email: any; role: any; skills: any[]; hoursPerWeek: any; ratingsReceived: any[]; }, i: number) => `${i + 1}. ${c.name || c.email}
   Роль: ${c.role}
   Навыки: ${c.skills.map((s: { skill: { name: any; }; level: any; }) => `${s.skill.name}(${s.level})`).join(', ')}
   Часов в неделю: ${c.hoursPerWeek}
   Рейтинг: ${c.ratingsReceived.length > 0 ? (c.ratingsReceived.reduce((s: number, r: { communication: any; skills: any; teamwork: any; reliability: any; creativity: any; }) => {
        const cats = [r.communication, r.skills, r.teamwork, r.reliability, r.creativity].filter((x) => x > 0);
        return s + (cats.length > 0 ? cats.reduce((a, b) => a + b, 0) / cats.length : 0);
      }, 0) / c.ratingsReceived.length).toFixed(1) : 'нет'}`).join('\n\n')}

Выбери топ-5 лучших кандидатов и объясни почему.
Ответь ТОЛЬКО в формате JSON (без markdown блоков):
{
  "recommendations": [
    {"candidateIndex": 1, "reason": "причина", "matchScore": 0-100},
    ...
  ],
  "missingRoles": ["роль которую нужно искать"],
  "summary": "общий вывод"
}`;

    try {
      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      if (!text) {
        return { error: 'AI не вернул ответ' };
      }

      const parsedResult = this.parseAIResponse(text);

      if (parsedResult.recommendations) {
        parsedResult.recommendations = parsedResult.recommendations?.map((rec: any) => ({
          ...rec,
          candidate: candidates[rec.candidateIndex - 1],
        }));
      }

      return parsedResult;
    } catch (error: any) {
      this.logger.error('AI suggestion failed', error);
      if (error.message?.includes('429') || error.message?.includes('quota')) {
        return { error: 'Превышен лимит запросов к AI. Попробуйте позже.' };
      }
      if (error.message?.includes('API key')) {
        return { error: 'Неверный API ключ Google AI' };
      }
      return { error: 'Ошибка AI подбора. Попробуйте позже.' };
    }
  }
}

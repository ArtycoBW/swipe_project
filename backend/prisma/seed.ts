import { PrismaClient, EventType } from '@prisma/client';

const prisma = new PrismaClient();

const skills = [
  // Языки программирования
  { name: 'JavaScript', category: 'Языки программирования' },
  { name: 'TypeScript', category: 'Языки программирования' },
  { name: 'Python', category: 'Языки программирования' },
  { name: 'Java', category: 'Языки программирования' },
  { name: 'Go', category: 'Языки программирования' },
  { name: 'Rust', category: 'Языки программирования' },
  { name: 'C#', category: 'Языки программирования' },
  { name: 'C++', category: 'Языки программирования' },
  { name: 'PHP', category: 'Языки программирования' },
  { name: 'Ruby', category: 'Языки программирования' },
  { name: 'Swift', category: 'Языки программирования' },
  { name: 'Kotlin', category: 'Языки программирования' },

  // Фреймворки
  { name: 'React', category: 'Фреймворки' },
  { name: 'Vue.js', category: 'Фреймворки' },
  { name: 'Angular', category: 'Фреймворки' },
  { name: 'Next.js', category: 'Фреймворки' },
  { name: 'Nuxt.js', category: 'Фреймворки' },
  { name: 'Svelte', category: 'Фреймворки' },
  { name: 'Node.js', category: 'Фреймворки' },
  { name: 'NestJS', category: 'Фреймворки' },
  { name: 'Express', category: 'Фреймворки' },
  { name: 'Django', category: 'Фреймворки' },
  { name: 'FastAPI', category: 'Фреймворки' },
  { name: 'Flask', category: 'Фреймворки' },
  { name: 'Spring Boot', category: 'Фреймворки' },
  { name: '.NET', category: 'Фреймворки' },
  { name: 'React Native', category: 'Фреймворки' },
  { name: 'Flutter', category: 'Фреймворки' },
  { name: 'Tailwind CSS', category: 'Фреймворки' },
  { name: 'Bootstrap', category: 'Фреймворки' },

  // Базы данных
  { name: 'PostgreSQL', category: 'Базы данных' },
  { name: 'MySQL', category: 'Базы данных' },
  { name: 'MongoDB', category: 'Базы данных' },
  { name: 'Redis', category: 'Базы данных' },
  { name: 'SQLite', category: 'Базы данных' },
  { name: 'Prisma', category: 'Базы данных' },
  { name: 'TypeORM', category: 'Базы данных' },
  { name: 'Elasticsearch', category: 'Базы данных' },
  { name: 'ClickHouse', category: 'Базы данных' },
  { name: 'Firebase', category: 'Базы данных' },

  // Инструменты
  { name: 'Git', category: 'Инструменты' },
  { name: 'Docker', category: 'Инструменты' },
  { name: 'Kubernetes', category: 'Инструменты' },
  { name: 'AWS', category: 'Инструменты' },
  { name: 'GCP', category: 'Инструменты' },
  { name: 'Azure', category: 'Инструменты' },
  { name: 'CI/CD', category: 'Инструменты' },
  { name: 'Linux', category: 'Инструменты' },
  { name: 'Nginx', category: 'Инструменты' },
  { name: 'GraphQL', category: 'Инструменты' },
  { name: 'REST API', category: 'Инструменты' },
  { name: 'WebSocket', category: 'Инструменты' },
  { name: 'Figma', category: 'Инструменты' },
  { name: 'Photoshop', category: 'Инструменты' },
  { name: 'Illustrator', category: 'Инструменты' },
  { name: 'Jest', category: 'Инструменты' },
  { name: 'Cypress', category: 'Инструменты' },
  { name: 'Webpack', category: 'Инструменты' },
  { name: 'Vite', category: 'Инструменты' },

  // Soft Skills
  { name: 'Agile/Scrum', category: 'Soft Skills' },
  { name: 'Project Management', category: 'Soft Skills' },
  { name: 'Team Leadership', category: 'Soft Skills' },
  { name: 'UI/UX Design', category: 'Soft Skills' },
  { name: 'Product Management', category: 'Soft Skills' },
  { name: 'Technical Writing', category: 'Soft Skills' },
  { name: 'Code Review', category: 'Soft Skills' },
  { name: 'Mentoring', category: 'Soft Skills' },
  { name: 'Communication', category: 'Soft Skills' },
  { name: 'Problem Solving', category: 'Soft Skills' },

  // AI/ML
  { name: 'Machine Learning', category: 'Инструменты' },
  { name: 'TensorFlow', category: 'Инструменты' },
  { name: 'PyTorch', category: 'Инструменты' },
  { name: 'OpenAI API', category: 'Инструменты' },
  { name: 'NLP', category: 'Инструменты' },
  { name: 'Computer Vision', category: 'Инструменты' },
];

async function main() {
  console.log('Seeding database...');

  // Создаем навыки
  for (const skill of skills) {
    await prisma.skill.upsert({
      where: { name: skill.name },
      update: { category: skill.category },
      create: skill,
    });
  }

  console.log(`Created ${skills.length} skills`);

  // Создаем тестового пользователя для событий
  const organizer = await prisma.user.upsert({
    where: { email: 'organizer@example.com' },
    update: {},
    create: {
      email: 'organizer@example.com',
      password: '$2b$10$abcdefghijklmnopqrstuvwxyz123456', // хэш пароля "password"
      name: 'Организатор Событий',
      role: 'PM',
      isEmailVerified: true,
      bio: 'Организатор крутых IT-мероприятий',
      hoursPerWeek: 20,
    },
  });

  // Создаем события
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const nextMonth = new Date(now);
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  const lastMonth = new Date(now);
  lastMonth.setMonth(lastMonth.getMonth() - 1);

  const events = [
    {
      title: 'Хакатон AI Challenge 2026',
      description:
        'Разработайте AI-приложение за 48 часов и выиграйте призы! Командная работа, менторство от экспертов, питание включено.',
      type: EventType.HACKATHON,
      location: 'Москва, Технопарк Сколково',
      isOnline: false,
      externalUrl: 'https://example.com/ai-hackathon',
      prize: '500 000 ₽',
      startDate: nextWeek,
      endDate: new Date(nextWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
      maxParticipants: 100,
      tags: ['AI', 'ML', 'Python', 'TensorFlow'],
      organizerId: organizer.id,
    },
    {
      title: 'React Meetup: Next.js 15',
      description:
        'Обсудим новые возможности Next.js 15, Server Components и App Router. Выступления от разработчиков Vercel.',
      type: EventType.MEETUP,
      location: 'Санкт-Петербург, IT-Hub',
      isOnline: true,
      externalUrl: 'https://example.com/react-meetup',
      startDate: tomorrow,
      endDate: tomorrow,
      maxParticipants: 50,
      tags: ['React', 'Next.js', 'JavaScript'],
      organizerId: organizer.id,
    },
    {
      title: 'Воркшоп по Docker и Kubernetes',
      description:
        'Практический воркшоп по контейнеризации приложений. Научитесь деплоить приложения в production.',
      type: EventType.WORKSHOP,
      location: 'Онлайн',
      isOnline: true,
      externalUrl: 'https://example.com/docker-workshop',
      prize: 'Сертификат участника',
      startDate: nextMonth,
      endDate: nextMonth,
      maxParticipants: 30,
      tags: ['Docker', 'Kubernetes', 'DevOps'],
      organizerId: organizer.id,
    },
    {
      title: 'Frontend Conference 2026',
      description:
        'Крупнейшая конференция по фронтенд-разработке в России. 20+ спикеров, воркшопы, нетворкинг.',
      type: EventType.CONFERENCE,
      location: 'Москва, Crocus Expo',
      isOnline: true,
      externalUrl: 'https://example.com/frontend-conf',
      prize: 'Бесплатные билеты для первых 10',
      startDate: new Date(nextMonth.getTime() + 15 * 24 * 60 * 60 * 1000),
      endDate: new Date(nextMonth.getTime() + 17 * 24 * 60 * 60 * 1000),
      maxParticipants: 500,
      tags: ['Frontend', 'React', 'Vue', 'Angular'],
      organizerId: organizer.id,
    },
    {
      title: 'Code Battle: Алгоритмы',
      description:
        'Соревнование по решению алгоритмических задач. Докажите, что вы лучший!',
      type: EventType.COMPETITION,
      location: 'Онлайн',
      isOnline: true,
      externalUrl: 'https://example.com/code-battle',
      prize: '100 000 ₽',
      startDate: new Date(nextWeek.getTime() + 3 * 24 * 60 * 60 * 1000),
      endDate: new Date(nextWeek.getTime() + 3 * 24 * 60 * 60 * 1000),
      maxParticipants: 200,
      tags: ['Algorithms', 'Competitive Programming'],
      organizerId: organizer.id,
    },
    {
      title: 'GameDev Хакатон',
      description:
        'Создайте игру за выходные! Unity, Unreal Engine, Godot - выбирайте любой движок.',
      type: EventType.HACKATHON,
      location: 'Казань, IT-Park',
      isOnline: false,
      prize: '300 000 ₽',
      startDate: new Date(nextMonth.getTime() + 20 * 24 * 60 * 60 * 1000),
      endDate: new Date(nextMonth.getTime() + 22 * 24 * 60 * 60 * 1000),
      maxParticipants: 80,
      tags: ['GameDev', 'Unity', 'C#'],
      organizerId: organizer.id,
    },
    // Прошедшее событие
    {
      title: 'Web3 Meetup (завершено)',
      description:
        'Обсуждение блокчейн-технологий и децентрализованных приложений.',
      type: EventType.MEETUP,
      location: 'Москва',
      isOnline: false,
      startDate: lastMonth,
      endDate: lastMonth,
      maxParticipants: 40,
      tags: ['Blockchain', 'Web3', 'Solidity'],
      organizerId: organizer.id,
    },
  ];

  let eventsCreated = 0;
  for (const event of events) {
    try {
      await prisma.event.create({
        data: event,
      });
      eventsCreated++;
    } catch (error) {
      console.log(`Event "${event.title}" already exists or error occurred`);
    }
  }

  console.log(`Created ${eventsCreated} events`);
  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

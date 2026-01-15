# SwipeProject

Платформа для поиска команд и проектов с AI-анализом.

## Технологии

**Backend:**
- NestJS 11
- Prisma ORM
- PostgreSQL
- Socket.IO
- Google Gemini AI

**Frontend:**
- Next.js 15
- React 19
- TailwindCSS
- Framer Motion
- shadcn/ui

## Быстрый старт с Docker

### Требования
- Docker
- Docker Compose

### Запуск

1. Клонируйте репозиторий:
```bash
git clone <repository-url>
cd swipe
```

2. Создайте `.env` файл в корне проекта:
```bash
cp .env.example .env
```

3. Запустите все сервисы:
```bash
docker-compose up -d
```

4. Приложение будет доступно:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Swagger Docs: http://localhost:3001/api/docs

### Остановка
```bash
docker-compose down
```

### Остановка с удалением данных
```bash
docker-compose down -v
```

## Локальная разработка

### Требования
- Node.js 20+
- PostgreSQL 16+
- npm

### Настройка Backend

```bash
cd backend
npm install
cp .env.example .env
```

Отредактируйте `.env` и укажите:
- `DATABASE_URL` - подключение к PostgreSQL
- `JWT_SECRET` - секретный ключ для JWT
- `GOOGLE_AI_KEY` - ключ Google AI (опционально)

```bash
npx prisma migrate dev
npm run start:dev
```

### Настройка Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## Переменные окружения

### Backend (.env)
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/swipe_project"
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-super-secret-refresh-key"
JWT_EXPIRATION="15m"
JWT_REFRESH_EXPIRATION="7d"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
GOOGLE_AI_KEY="your-google-ai-key"
PORT=3001
FRONTEND_URL="http://localhost:3000"
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL="http://localhost:3001"
NEXT_PUBLIC_WS_URL="ws://localhost:3001"
```

## API Документация

После запуска backend, Swagger документация доступна по адресу:
http://localhost:3001/api/docs

## Структура проекта

```
swipe/
├── backend/
│   ├── src/
│   │   ├── ai/          # AI сервисы (Gemini)
│   │   ├── auth/        # Аутентификация
│   │   ├── chat/        # Чат и WebSocket
│   │   ├── events/      # Мероприятия
│   │   ├── kanban/      # Kanban доска
│   │   ├── notifications/
│   │   ├── prisma/      # Prisma сервис
│   │   ├── projects/    # Проекты
│   │   ├── ratings/     # Рейтинги
│   │   ├── swipe/       # Свайпы и матчинг
│   │   ├── teams/       # Команды
│   │   └── users/       # Пользователи
│   ├── prisma/
│   │   └── schema.prisma
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/         # Next.js App Router
│   │   ├── components/  # React компоненты
│   │   ├── hooks/       # Custom hooks
│   │   └── lib/         # Утилиты и API
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

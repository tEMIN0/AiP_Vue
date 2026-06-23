# JournalistHub - GitHub для журналистов

Полноценное веб-приложение для журналистов, созданное по методичке Vue3.

## Стек технологий

### Backend
- Node.js + Express
- SQLite (база данных)
- JWT (авторизация)
- bcrypt (хеширование паролей)
- multer (загрузка файлов)

### Frontend
- Vue 3 (Options API)
- Vuetify 3 (UI компоненты)
- Vuex 4 (управление состоянием)
- Vue Router 4 (маршрутизация)
- Axios (HTTP запросы)
- marked (рендеринг Markdown)
- jsPDF (экспорт в PDF)

## Функциональность

### Авторизация
- Регистрация с валидацией
- Логин
- Выход
- Защита роутов

### Проекты
- Создание проекта с загрузкой .md файла
- Просмотр списка проектов с фильтрацией и пагинацией
- Детальный просмотр проекта с рендерингом Markdown
- История версий
- Создание новых версий (списывает 1 COIN)

### COIN-система
- 200 COIN при регистрации
- 1 COIN за создание новой версии проекта
- Отображение баланса в профиле и хедере

### Подписки
- Подписка на авторов
- Отображение подписчиков и подписок
- Список подписок в бургер-меню

### Профиль пользователя
- Просмотр профиля
- Редактирование профиля (аватар, имя, описание, тема)
- Список проектов пользователя

### Таблица лидеров
- Топ по количеству проектов
- Топ по количеству подписчиков
- Топ по балансу COIN

### Админ-панель
- Управление пользователями (редактирование баланса и роли)
- Управление проектами (блокировка/разблокировка)
- Экспорт таблиц в PDF

### Темы
- Светлая тема
- Темная тема
- Системная тема

## Установка и запуск

### Рекомендуемый способ: Docker

Для запуска приложения через Docker не требуется устанавливать Node.js или npm локально. Все зависимости устанавливаются внутри контейнеров.

```bash
# Сборка и запуск контейнеров
docker-compose up --build

# Инициализация базы данных тестовыми данными
docker-compose exec backend npm run seed
```

Приложение будет доступно по адресу:
- Frontend: http://localhost:8080
- Backend: http://localhost:5000

Для остановки контейнеров:
```bash
docker-compose down
```

Данные сохраняются в локальных папках:
- `./data` - база данных SQLite
- `./uploads` - загруженные файлы

### Локальный запуск (альтернативный способ)

#### Backend

```bash
cd backend
npm install
npm run seed  # Заполнение базы тестовыми данными
npm start
```

Backend будет запущен на порту 5000.

#### Frontend

```bash
cd frontend
npm install
npm run serve
```

Frontend будет запущен на порту 8080.

## Тестовые пользователи

- **Admin**: username: `admin`, password: `adminadmin`
- **Test**: username: `test`, password: `testtest`

## Структура проекта

```
journalisthub-vue/
├── backend/
│   ├── server.js
│   ├── routes/
│   ├── models/
│   ├── middleware/
│   └── seed.js
├── frontend/
│   ├── src/
│   │   ├── main.js
│   │   ├── App.vue
│   │   ├── router/
│   │   ├── store/
│   │   ├── views/
│   │   └── components/
│   └── package.json
└── README.md
```

## API Эндпоинты

### Auth
- POST `/api/auth/register` - регистрация
- POST `/api/auth/login` - логин
- GET `/api/auth/me` - текущий пользователь

### Users
- GET `/api/users/:id` - профиль пользователя
- PUT `/api/users/:id` - обновление профиля

### Projects
- GET `/api/projects` - список проектов
- POST `/api/projects` - создание проекта
- GET `/api/projects/:id` - детальный просмотр
- PUT `/api/projects/:id` - обновление проекта
- DELETE `/api/projects/:id` - удаление проекта

### Versions
- POST `/api/versions/:id` - создание новой версии
- GET `/api/versions/:id/:versionId` - содержимое версии

### Subscriptions
- POST `/api/subscriptions` - подписаться
- DELETE `/api/subscriptions/:authorId` - отписаться
- GET `/api/subscriptions/followers/:authorId` - подписчики
- GET `/api/subscriptions/following/:subscriberId` - подписки

### Leaderboard
- GET `/api/leaderboard` - данные таблицы лидеров

### Admin
- GET `/api/admin/users` - все пользователи
- PUT `/api/admin/users/:id` - обновление пользователя
- GET `/api/admin/projects` - все проекты
- PUT `/api/admin/projects/:id/status` - обновление статуса проекта

## Применение методички Vue3

Все компоненты и функциональные блоки реализованы в соответствии с разделами методички. В комментариях указаны ссылки на разделы методички:

- Глава 3 - Валидация полей ввода
- Глава 4 - Компоненты
- Глава 5 - Директивы (v-for, v-if, v-show)
- Глава 7 - Стилизация через Vuetify
- Глава 10 - Vuex
- Глава 14 - Vue Router
- Глава 15 - Поддержка сессии и авторизация

## Лицензия

MIT

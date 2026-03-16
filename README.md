# MineHost - Панель управления Minecraft сервером

Полноценный хостинг Minecraft серверов для Railway с красивой панелью управления в стиле glassmorphism 2025.

## 🎮 Возможности

- ✅ **Автоматическое скачивание** PaperMC 1.16.5
- ✅ **Запуск/остановка/перезапуск** сервера
- ✅ **Консоль** с реальными логами и выполнением команд
- ✅ **Файловый менеджер** с редактированием файлов
- ✅ **Установка плагинов** (EssentialsX, WorldEdit, Vault, LuckPerms, WorldGuard)
- ✅ **Настройки сервера** (MOTD, gamemode, difficulty, PvP, whitelist)
- ✅ **Реальные системные характеристики** (CPU, RAM, аптайм)
- ✅ **Публичный IP** через Railway TCP Proxy

## 🚀 Деплой на Railway

### 1. Загрузи код на GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/ВАШ_ЮЗЕРНЕЙМ/ВАШ_РЕПОЗИТОРИЙ.git
git push -u origin main
```

### 2. Создай проект в Railway

1. Зайди на [railway.app](https://railway.app)
2. Нажми "New Project" → "Deploy from GitHub repo"
3. Выбери свой репозиторий

### 3. Настрой порты

**HTTP панель (автоматически):**
- Port: `8080`
- Domain: `ваш-проект.up.railway.app`

**TCP Proxy для Minecraft (ВАЖНО!):**
1. В настройках сервиса открой вкладку **Networking**
2. Найди секцию **TCP Proxy**
3. Нажми "Add TCP Proxy"
4. Укажи порт: `25565`
5. Скопируй адрес типа `metro.proxy.rlwy.net:22521`

### 4. Обнови IP в коде

Открой `server.js` и обнови строку:

```javascript
ip: 'metro.proxy.rlwy.net:22521', // Твой TCP Proxy адрес
```

### 5. Пуш изменений

```bash
git add .
git commit -m "Update server IP"
git push
```

Railway автоматически пересоберёт проект!

## 🎨 Визуал

- **Стиль:** Glassmorphism 2025
- **Адаптивный дизайн** для всех мониторов
- **Фоны Minecraft** из твоих ссылок
- **Логотип Dirt Block** везде где нужно

## 📁 Структура файлов

```
/
├── src/                    # Фронтенд (React + TypeScript)
│   ├── pages/             # Страницы
│   │   ├── Landing.tsx    # Главная страница
│   │   ├── Dashboard.tsx  # Панель управления
│   │   ├── Console.tsx    # Консоль
│   │   ├── Files.tsx      # Файловый менеджер
│   │   ├── Plugins.tsx    # Плагины
│   │   └── Settings.tsx   # Настройки
│   ├── components/        # Компоненты
│   │   └── Layout.tsx     # Layout с sidebar
│   ├── api.ts            # API клиент
│   └── index.css         # Стили glassmorphism
├── server.js             # Бэкенд (Express + Minecraft)
├── railway.json          # Конфигурация Railway
└── nixpacks.toml        # Java 17 + Node.js 20
```

## 🎮 Как подключиться к серверу

1. Открой панель: `https://ваш-проект.up.railway.app`
2. Запусти сервер через Dashboard
3. Скопируй IP адрес (например `metro.proxy.rlwy.net:22521`)
4. В Minecraft добавь сервер с этим IP
5. Готово! Играй с друзьями 🎉

## ⚙️ API Endpoints

- `GET /api/status` - Статус сервера
- `POST /api/start` - Запустить сервер
- `POST /api/stop` - Остановить сервер
- `POST /api/restart` - Перезапустить сервер
- `POST /api/command` - Выполнить команду
- `GET /api/console` - Получить логи
- `GET /api/files` - Список файлов
- `GET /api/file` - Содержимое файла
- `POST /api/file` - Сохранить файл
- `GET /api/plugins` - Список плагинов
- `POST /api/plugin/install` - Установить плагин
- `POST /api/plugin/delete` - Удалить плагин
- `GET /api/settings` - Настройки сервера
- `POST /api/settings` - Сохранить настройки

## 🔧 Технологии

**Frontend:**
- React 18
- TypeScript
- Tailwind CSS
- React Router
- Zustand (state management)
- Lucide React (иконки)

**Backend:**
- Node.js 20
- Express
- Java 17 (для Minecraft)
- PaperMC 1.16.5

## 📝 Лицензия

Используй как хочешь! Сделано для личного хостинга Minecraft серверов.

---

**Made with ❤️ for Minecraft**

# Инструкция по установке и настройке

## Быстрый старт

### 1. Установка PostgreSQL

#### macOS
```bash
# Используя Homebrew
brew install postgresql@14
brew services start postgresql@14

# Или скачайте с официального сайта
# https://www.postgresql.org/download/macosx/
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

#### Windows
1. Скачайте установщик с https://www.postgresql.org/download/windows/
2. Запустите установщик и следуйте инструкциям
3. Запомните пароль для пользователя `postgres`

### 2. Создание базы данных

```bash
# Войдите в PostgreSQL
psql -U postgres

# Создайте базу данных
CREATE DATABASE author_landing;

# Выйдите из psql
\q
```

### 3. Установка Python-зависимостей

```bash
pip install -r requirements.txt
```

### 4. Настройка переменных окружения

Создайте файл `.env` в корне проекта:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=author_landing
DB_USER=postgres
DB_PASSWORD=ваш_пароль
PORT=3000
CORS_ORIGIN=http://localhost:8000
```

### 5. Инициализация базы данных

Используйте готовый SQL-скрипт `db/schema.sql`:

```bash
psql -U postgres -d author_landing -f db/schema.sql
```

Эта команда создаст все необходимые таблицы в базе данных.

### 6. Запуск Python-сервера (FastAPI)

```bash
uvicorn backend.main:app --reload --port 3000
```

Сервер будет доступен на `http://localhost:3000`

### 7. Запуск фронтенда

Откройте `index.html` в браузере или используйте локальный сервер:

```bash
# Python
python -m http.server 8000

# Node.js
npx serve -p 8000
```

## Проверка работы

1. Откройте `http://localhost:3000/api/health` в браузере
   - Должен вернуться JSON с `{"status":"ok","database":"connected"}`

2. Откройте админ-панель: `http://localhost:8000/admin.html`
   - Если сервер запущен, вы увидите форму для редактирования данных
   - Если сервер не запущен, появится сообщение об ошибке

## Решение проблем

### Ошибка подключения к PostgreSQL

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Решение:**
- Убедитесь, что PostgreSQL запущен
- Проверьте правильность настроек в `.env`
- Проверьте, что порт 5432 не занят другим приложением

### Ошибка "database does not exist"

**Решение:**
- Создайте базу данных: `CREATE DATABASE author_landing;`
- Проверьте имя базы данных в `.env`

### Ошибка "password authentication failed"

**Решение:**
- Проверьте пароль в `.env`
- Если забыли пароль, сбросьте его в PostgreSQL

### CORS ошибки в браузере

**Решение:**
- Убедитесь, что `CORS_ORIGIN` в `.env` соответствует адресу фронтенда
- Для разработки можно использовать `CORS_ORIGIN=*` (небезопасно для продакшена!)

## Структура базы данных

После инициализации будут созданы следующие таблицы:

- `author` - информация об авторе (одна запись)
- `books` - список книг
- `reviews` - отзывы читателей

Все таблицы имеют поля `created_at` и `updated_at` для отслеживания времени создания и обновления.

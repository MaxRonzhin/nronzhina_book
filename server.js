const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./db/database');
const authorRoutes = require('./routes/author');
const booksRoutes = require('./routes/books');
const reviewsRoutes = require('./routes/reviews');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статические файлы
app.use(express.static(path.join(__dirname)));

// API Routes
app.use('/api/author', authorRoutes);
app.use('/api/books', booksRoutes);
app.use('/api/reviews', reviewsRoutes);

// Health check
app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.json({ status: 'ok', database: 'connected' });
    } catch (error) {
        res.status(500).json({ status: 'error', database: 'disconnected', error: error.message });
    }
});

// Запуск сервера
app.listen(PORT, async () => {
    console.log(`🚀 Сервер запущен на порту ${PORT}`);
    console.log(`📚 API доступен по адресу http://localhost:${PORT}/api`);
    
    // Проверка подключения к БД
    try {
        await db.query('SELECT 1');
        console.log('✅ Подключение к PostgreSQL установлено');
    } catch (error) {
        console.error('❌ Ошибка подключения к PostgreSQL:', error.message);
        console.log('💡 Убедитесь, что PostgreSQL запущен и настройки в .env корректны');
    }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
    await db.end();
    process.exit(0);
});

process.on('SIGINT', async () => {
    await db.end();
    process.exit(0);
});

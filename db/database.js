const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'author_landing',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

// Обработка ошибок подключения
pool.on('error', (err) => {
    console.error('Неожиданная ошибка на неактивном клиенте PostgreSQL', err);
    process.exit(-1);
});

// Обертка для запросов
const query = async (text, params) => {
    const start = Date.now();
    try {
        const res = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log('Выполнен запрос', { text, duration, rows: res.rowCount });
        return res;
    } catch (error) {
        console.error('Ошибка выполнения запроса', { text, error: error.message });
        throw error;
    }
};

// Закрытие пула соединений
const end = async () => {
    await pool.end();
};

module.exports = {
    query,
    pool,
    end
};

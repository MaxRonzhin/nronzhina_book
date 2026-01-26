const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Получить все отзывы
router.get('/', async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM reviews ORDER BY created_at DESC'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения отзывов:', error);
        res.status(500).json({ error: 'Ошибка сервера при получении отзывов' });
    }
});

// Получить отзыв по ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query('SELECT * FROM reviews WHERE id = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Отзыв не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения отзыва:', error);
        res.status(500).json({ error: 'Ошибка сервера при получении отзыва' });
    }
});

// Создать новый отзыв
router.post('/', async (req, res) => {
    try {
        const { name, location, avatar, rating, text, book } = req.body;
        
        if (!name || !text || !rating) {
            return res.status(400).json({ error: 'Имя, текст и рейтинг обязательны' });
        }
        
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Рейтинг должен быть от 1 до 5' });
        }
        
        const result = await db.query(
            `INSERT INTO reviews (name, location, avatar, rating, text, book)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [name, location || '', avatar || '', rating, text, book || '']
        );
        
        res.status(201).json({ message: 'Отзыв создан', review: result.rows[0] });
    } catch (error) {
        console.error('Ошибка создания отзыва:', error);
        res.status(500).json({ error: 'Ошибка сервера при создании отзыва' });
    }
});

// Обновить отзыв
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, location, avatar, rating, text, book } = req.body;
        
        if (!name || !text || !rating) {
            return res.status(400).json({ error: 'Имя, текст и рейтинг обязательны' });
        }
        
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Рейтинг должен быть от 1 до 5' });
        }
        
        const result = await db.query(
            `UPDATE reviews SET
                name = $1, location = $2, avatar = $3, rating = $4, text = $5, book = $6
             WHERE id = $7
             RETURNING *`,
            [name, location || '', avatar || '', rating, text, book || '', id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Отзыв не найден' });
        }
        
        res.json({ message: 'Отзыв обновлен', review: result.rows[0] });
    } catch (error) {
        console.error('Ошибка обновления отзыва:', error);
        res.status(500).json({ error: 'Ошибка сервера при обновлении отзыва' });
    }
});

// Удалить отзыв
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query('DELETE FROM reviews WHERE id = $1 RETURNING *', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Отзыв не найден' });
        }
        
        res.json({ message: 'Отзыв удален', review: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления отзыва:', error);
        res.status(500).json({ error: 'Ошибка сервера при удалении отзыва' });
    }
});

module.exports = router;

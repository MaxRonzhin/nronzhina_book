const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Получить все книги
router.get('/', async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM books ORDER BY created_at DESC'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения книг:', error);
        res.status(500).json({ error: 'Ошибка сервера при получении книг' });
    }
});

// Получить книгу по ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query('SELECT * FROM books WHERE id = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Книга не найдена' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения книги:', error);
        res.status(500).json({ error: 'Ошибка сервера при получении книги' });
    }
});

// Создать новую книгу
router.post('/', async (req, res) => {
    try {
        const { title, genre, description, cover, rating } = req.body;
        
        if (!title) {
            return res.status(400).json({ error: 'Название книги обязательно' });
        }
        
        const result = await db.query(
            `INSERT INTO books (title, genre, description, cover, rating)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [title, genre || '', description || '', cover || '', rating || 0]
        );
        
        res.status(201).json({ message: 'Книга создана', book: result.rows[0] });
    } catch (error) {
        console.error('Ошибка создания книги:', error);
        res.status(500).json({ error: 'Ошибка сервера при создании книги' });
    }
});

// Обновить книгу
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, genre, description, cover, rating } = req.body;
        
        if (!title) {
            return res.status(400).json({ error: 'Название книги обязательно' });
        }
        
        const result = await db.query(
            `UPDATE books SET
                title = $1, genre = $2, description = $3, cover = $4, rating = $5
             WHERE id = $6
             RETURNING *`,
            [title, genre || '', description || '', cover || '', rating || 0, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Книга не найдена' });
        }
        
        res.json({ message: 'Книга обновлена', book: result.rows[0] });
    } catch (error) {
        console.error('Ошибка обновления книги:', error);
        res.status(500).json({ error: 'Ошибка сервера при обновлении книги' });
    }
});

// Удалить книгу
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query('DELETE FROM books WHERE id = $1 RETURNING *', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Книга не найдена' });
        }
        
        res.json({ message: 'Книга удалена', book: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления книги:', error);
        res.status(500).json({ error: 'Ошибка сервера при удалении книги' });
    }
});

module.exports = router;

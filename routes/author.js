const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Получить информацию об авторе
router.get('/', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM author LIMIT 1');
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Данные автора не найдены' });
        }
        
        const author = result.rows[0];
        
        // Форматируем достижения
        const achievements = [];
        if (author.achievement1_title) {
            achievements.push({
                title: author.achievement1_title,
                text: author.achievement1_text
            });
        }
        if (author.achievement2_title) {
            achievements.push({
                title: author.achievement2_title,
                text: author.achievement2_text
            });
        }
        if (author.achievement3_title) {
            achievements.push({
                title: author.achievement3_title,
                text: author.achievement3_text
            });
        }
        
        res.json({
            name: author.name,
            subtitle: author.subtitle,
            description: author.description,
            photo: author.photo,
            booksCount: author.books_count,
            readersCount: author.readers_count,
            rating: parseFloat(author.rating),
            bio: author.bio,
            achievements: achievements,
            email: author.email,
            phone: author.phone
        });
    } catch (error) {
        console.error('Ошибка получения данных автора:', error);
        res.status(500).json({ error: 'Ошибка сервера при получении данных автора' });
    }
});

// Создать или обновить информацию об авторе
router.post('/', async (req, res) => {
    try {
        const {
            name,
            subtitle,
            description,
            photo,
            booksCount,
            readersCount,
            rating,
            bio,
            achievements = [],
            email,
            phone
        } = req.body;
        
        // Проверяем, есть ли уже запись
        const checkResult = await db.query('SELECT id FROM author LIMIT 1');
        
        let achievement1_title = '', achievement1_text = '';
        let achievement2_title = '', achievement2_text = '';
        let achievement3_title = '', achievement3_text = '';
        
        if (achievements.length > 0) {
            achievement1_title = achievements[0]?.title || '';
            achievement1_text = achievements[0]?.text || '';
        }
        if (achievements.length > 1) {
            achievement2_title = achievements[1]?.title || '';
            achievement2_text = achievements[1]?.text || '';
        }
        if (achievements.length > 2) {
            achievement3_title = achievements[2]?.title || '';
            achievement3_text = achievements[2]?.text || '';
        }
        
        if (checkResult.rows.length === 0) {
            // Создаем новую запись
            const result = await db.query(
                `INSERT INTO author (
                    name, subtitle, description, photo, books_count, readers_count, 
                    rating, bio, achievement1_title, achievement1_text,
                    achievement2_title, achievement2_text,
                    achievement3_title, achievement3_text, email, phone
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
                RETURNING *`,
                [
                    name, subtitle, description, photo, booksCount || 0, readersCount || 0,
                    rating || 0, bio, achievement1_title, achievement1_text,
                    achievement2_title, achievement2_text,
                    achievement3_title, achievement3_text, email || '', phone || ''
                ]
            );
            
            res.status(201).json({ message: 'Данные автора созданы', author: result.rows[0] });
        } else {
            // Обновляем существующую запись
            const result = await db.query(
                `UPDATE author SET
                    name = $1, subtitle = $2, description = $3, photo = $4,
                    books_count = $5, readers_count = $6, rating = $7, bio = $8,
                    achievement1_title = $9, achievement1_text = $10,
                    achievement2_title = $11, achievement2_text = $12,
                    achievement3_title = $13, achievement3_text = $14,
                    email = $15, phone = $16
                WHERE id = (SELECT id FROM author LIMIT 1)
                RETURNING *`,
                [
                    name, subtitle, description, photo, booksCount || 0, readersCount || 0,
                    rating || 0, bio, achievement1_title, achievement1_text,
                    achievement2_title, achievement2_text,
                    achievement3_title, achievement3_text, email || '', phone || ''
                ]
            );
            
            res.json({ message: 'Данные автора обновлены', author: result.rows[0] });
        }
    } catch (error) {
        console.error('Ошибка сохранения данных автора:', error);
        res.status(500).json({ error: 'Ошибка сервера при сохранении данных автора' });
    }
});

module.exports = router;

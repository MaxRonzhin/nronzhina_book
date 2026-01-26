const fs = require('fs');
const path = require('path');
const db = require('../db/database');

async function initDatabase() {
    try {
        console.log('🔄 Инициализация базы данных...');
        
        // Читаем SQL схему
        const schemaPath = path.join(__dirname, '../db/schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        // Выполняем SQL команды по частям (разделяем по ;)
        const commands = schema
            .split(';')
            .map(cmd => cmd.trim())
            .filter(cmd => cmd.length > 0 && !cmd.startsWith('--'));
        
        for (const command of commands) {
            try {
                await db.query(command);
            } catch (error) {
                // Игнорируем ошибки "уже существует"
                if (!error.message.includes('already exists') && 
                    !error.message.includes('duplicate')) {
                    console.error('Ошибка выполнения команды:', error.message);
                }
            }
        }
        
        console.log('✅ База данных успешно инициализирована!');
        
        // Проверяем, есть ли данные автора
        const authorCheck = await db.query('SELECT COUNT(*) FROM author');
        if (authorCheck.rows[0].count === '0') {
            console.log('💡 База данных пуста. Добавьте данные через админ-панель.');
        }
        
    } catch (error) {
        console.error('❌ Ошибка инициализации базы данных:', error.message);
        process.exit(1);
    } finally {
        await db.end();
    }
}

initDatabase();

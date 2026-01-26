// Загрузка данных с сервера
async function loadData() {
    try {
        const [author, books, reviews] = await Promise.all([
            AuthorAPI.get().catch(() => null),
            BooksAPI.getAll().catch(() => []),
            ReviewsAPI.getAll().catch(() => [])
        ]);
        
        return { author, books, reviews };
    } catch (error) {
        console.error('Ошибка загрузки данных:', error);
        showNotification('Ошибка загрузки данных с сервера', 'error');
        return { author: null, books: [], reviews: [] };
    }
}

// Сохранение данных на сервер
async function saveData(type, data) {
    try {
        let result;
        switch(type) {
            case 'AUTHOR':
                result = await AuthorAPI.save(data);
                break;
            case 'BOOKS':
                if (data.id !== undefined) {
                    result = await BooksAPI.update(data.id, data);
                } else {
                    result = await BooksAPI.create(data);
                }
                break;
            case 'REVIEWS':
                if (data.id !== undefined) {
                    result = await ReviewsAPI.update(data.id, data);
                } else {
                    result = await ReviewsAPI.create(data);
                }
                break;
        }
        showNotification('Данные успешно сохранены!', 'success');
        return result;
    } catch (error) {
        console.error('Ошибка сохранения данных:', error);
        showNotification('Ошибка сохранения данных: ' + error.message, 'error');
        throw error;
    }
}

// Показать уведомление
function showNotification(message, type = 'success') {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    notification.classList.add('active');
    
    setTimeout(() => {
        notification.classList.remove('active');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Навигация между секциями
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const section = btn.dataset.section;
        
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
        document.getElementById(`${section}-section`).classList.add('active');
        
        if (section === 'books') {
            loadBooks();
        } else if (section === 'reviews') {
            loadReviews();
        }
    });
});

// Загрузка данных автора в форму
async function loadAuthorForm() {
    try {
        const data = await loadData();
        const author = data.author;
        
        if (!author) {
            showNotification('Данные автора не найдены. Заполните форму и сохраните.', 'error');
            return;
        }
        
        document.getElementById('author-name').value = author.name || '';
        document.getElementById('author-subtitle').value = author.subtitle || '';
        document.getElementById('author-description').value = author.description || '';
        document.getElementById('author-photo').value = author.photo || '';
        document.getElementById('author-books-count').value = author.booksCount || '';
        document.getElementById('author-readers-count').value = author.readersCount || '';
        document.getElementById('author-rating').value = author.rating || '';
        document.getElementById('author-bio').value = author.bio || '';
        document.getElementById('author-email').value = author.email || '';
        document.getElementById('author-phone').value = author.phone || '';
        
        if (author.achievements && author.achievements.length > 0) {
            author.achievements.forEach((achievement, index) => {
                const idx = index + 1;
                if (document.getElementById(`author-achievement-${idx}-title`)) {
                    document.getElementById(`author-achievement-${idx}-title`).value = achievement.title || '';
                    document.getElementById(`author-achievement-${idx}-text`).value = achievement.text || '';
                }
            });
        }
    } catch (error) {
        console.error('Ошибка загрузки формы автора:', error);
    }
}

// Сохранение данных автора
document.getElementById('author-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const author = {
        name: formData.get('name'),
        subtitle: formData.get('subtitle'),
        description: formData.get('description'),
        photo: formData.get('photo') || 'https://via.placeholder.com/400x500/8B7355/FFFFFF?text=Автор',
        booksCount: parseInt(formData.get('booksCount')) || 0,
        readersCount: parseInt(formData.get('readersCount')) || 0,
        rating: parseFloat(formData.get('rating')) || 0,
        bio: formData.get('bio'),
        email: formData.get('email') || '',
        phone: formData.get('phone') || '',
        achievements: [
            {
                title: formData.get('achievement1Title') || '',
                text: formData.get('achievement1Text') || ''
            },
            {
                title: formData.get('achievement2Title') || '',
                text: formData.get('achievement2Text') || ''
            },
            {
                title: formData.get('achievement3Title') || '',
                text: formData.get('achievement3Text') || ''
            }
        ]
    };
    
    try {
        await saveData('AUTHOR', author);
    } catch (error) {
        // Ошибка уже обработана в saveData
    }
});

// Сброс формы автора
document.getElementById('reset-author').addEventListener('click', () => {
    if (confirm('Вы уверены, что хотите сбросить форму?')) {
        loadAuthorForm();
    }
});

// Управление книгами
async function loadBooks() {
    try {
        const data = await loadData();
        const books = data.books || [];
        const container = document.getElementById('books-list');
        
        if (books.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>Нет книг</h3>
                    <p>Добавьте первую книгу, нажав кнопку "Добавить книгу"</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = books.map((book, index) => `
            <div class="item-card">
                <div class="item-content">
                    <h3>${book.title}</h3>
                    <p><strong>Жанр:</strong> ${book.genre}</p>
                    <p>${book.description}</p>
                    <div class="item-meta">
                        <span>⭐ Рейтинг: ${book.rating}</span>
                    </div>
                </div>
                <div class="item-actions">
                    <button class="btn btn-primary" onclick="editBook(${book.id})">Редактировать</button>
                    <button class="btn btn-danger" onclick="deleteBook(${book.id})">Удалить</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки книг:', error);
        showNotification('Ошибка загрузки книг', 'error');
    }
}

async function editBook(id) {
    try {
        const book = await BooksAPI.get(id);
        
        document.getElementById('book-id').value = book.id;
        document.getElementById('book-title').value = book.title;
        document.getElementById('book-genre').value = book.genre;
        document.getElementById('book-description').value = book.description;
        document.getElementById('book-cover').value = book.cover;
        document.getElementById('book-rating').value = book.rating;
        document.getElementById('book-modal-title').textContent = 'Редактировать книгу';
        
        document.getElementById('book-modal').classList.add('active');
    } catch (error) {
        showNotification('Ошибка загрузки книги', 'error');
    }
}

async function deleteBook(id) {
    if (!confirm('Вы уверены, что хотите удалить эту книгу?')) return;
    
    try {
        await BooksAPI.delete(id);
        showNotification('Книга успешно удалена', 'success');
        loadBooks();
    } catch (error) {
        showNotification('Ошибка удаления книги', 'error');
    }
}

// Добавление/редактирование книги
document.getElementById('add-book-btn').addEventListener('click', () => {
    document.getElementById('book-form').reset();
    document.getElementById('book-id').value = '';
    document.getElementById('book-modal-title').textContent = 'Добавить книгу';
    document.getElementById('book-modal').classList.add('active');
});

document.getElementById('book-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const book = {
        title: formData.get('title'),
        genre: formData.get('genre'),
        description: formData.get('description'),
        cover: formData.get('cover'),
        rating: parseFloat(formData.get('rating'))
    };
    
    const bookId = formData.get('id');
    
    try {
        if (bookId) {
            await BooksAPI.update(parseInt(bookId), book);
        } else {
            await BooksAPI.create(book);
        }
        showNotification('Книга успешно сохранена', 'success');
        closeModal('book-modal');
        loadBooks();
    } catch (error) {
        // Ошибка уже обработана
    }
});

// Управление отзывами
async function loadReviews() {
    try {
        const data = await loadData();
        const reviews = data.reviews || [];
        const container = document.getElementById('reviews-list');
        
        if (reviews.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>Нет отзывов</h3>
                    <p>Добавьте первый отзыв, нажав кнопку "Добавить отзыв"</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = reviews.map((review, index) => `
            <div class="item-card">
                <div class="item-content">
                    <h3>${review.name}</h3>
                    <p><strong>Город:</strong> ${review.location}</p>
                    <p>${review.text}</p>
                    <div class="item-meta">
                        <span>⭐ Рейтинг: ${review.rating}/5</span>
                        ${review.book ? `<span>📖 О книге: ${review.book}</span>` : ''}
                    </div>
                </div>
                <div class="item-actions">
                    <button class="btn btn-primary" onclick="editReview(${review.id})">Редактировать</button>
                    <button class="btn btn-danger" onclick="deleteReview(${review.id})">Удалить</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Ошибка загрузки отзывов:', error);
        showNotification('Ошибка загрузки отзывов', 'error');
    }
}

async function editReview(id) {
    try {
        const review = await ReviewsAPI.get(id);
        
        document.getElementById('review-id').value = review.id;
        document.getElementById('review-name').value = review.name;
        document.getElementById('review-location').value = review.location;
        document.getElementById('review-avatar').value = review.avatar || '';
        document.getElementById('review-rating').value = review.rating;
        document.getElementById('review-text').value = review.text;
        document.getElementById('review-book').value = review.book || '';
        document.getElementById('review-modal-title').textContent = 'Редактировать отзыв';
        
        document.getElementById('review-modal').classList.add('active');
    } catch (error) {
        showNotification('Ошибка загрузки отзыва', 'error');
    }
}

async function deleteReview(id) {
    if (!confirm('Вы уверены, что хотите удалить этот отзыв?')) return;
    
    try {
        await ReviewsAPI.delete(id);
        showNotification('Отзыв успешно удален', 'success');
        loadReviews();
    } catch (error) {
        showNotification('Ошибка удаления отзыва', 'error');
    }
}

// Добавление/редактирование отзыва
document.getElementById('add-review-btn').addEventListener('click', () => {
    document.getElementById('review-form').reset();
    document.getElementById('review-id').value = '';
    document.getElementById('review-modal-title').textContent = 'Добавить отзыв';
    document.getElementById('review-modal').classList.add('active');
});

document.getElementById('review-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const review = {
        name: formData.get('name'),
        location: formData.get('location'),
        avatar: formData.get('avatar') || `https://via.placeholder.com/60x60/8B7355/FFFFFF?text=${formData.get('name').charAt(0).toUpperCase()}`,
        rating: parseInt(formData.get('rating')),
        text: formData.get('text'),
        book: formData.get('book') || ''
    };
    
    const reviewId = formData.get('id');
    
    try {
        if (reviewId) {
            await ReviewsAPI.update(parseInt(reviewId), review);
        } else {
            await ReviewsAPI.create(review);
        }
        showNotification('Отзыв успешно сохранен', 'success');
        closeModal('review-modal');
        loadReviews();
    } catch (error) {
        // Ошибка уже обработана
    }
});

// Закрытие модальных окон
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal');
        if (modal) modal.classList.remove('active');
    });
});

document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// Экспорт данных (теперь из API)
document.getElementById('exportBtn').addEventListener('click', async () => {
    try {
        const data = await loadData();
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `site-data-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showNotification('Данные успешно экспортированы!', 'success');
    } catch (error) {
        showNotification('Ошибка экспорта данных', 'error');
    }
});

// Импорт данных (создание через API)
document.getElementById('importBtn').addEventListener('click', () => {
    document.getElementById('importFile').click();
});

document.getElementById('importFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
        try {
            const data = JSON.parse(event.target.result);
            
            // Импорт автора
            if (data.author) {
                await AuthorAPI.save(data.author);
            }
            
            // Импорт книг
            if (data.books && Array.isArray(data.books)) {
                for (const book of data.books) {
                    if (book.id) {
                        await BooksAPI.update(book.id, book);
                    } else {
                        await BooksAPI.create(book);
                    }
                }
            }
            
            // Импорт отзывов
            if (data.reviews && Array.isArray(data.reviews)) {
                for (const review of data.reviews) {
                    if (review.id) {
                        await ReviewsAPI.update(review.id, review);
                    } else {
                        await ReviewsAPI.create(review);
                    }
                }
            }
            
            showNotification('Данные успешно импортированы!', 'success');
            
            loadAuthorForm();
            loadBooks();
            loadReviews();
        } catch (error) {
            showNotification('Ошибка при импорте данных. Проверьте формат файла.', 'error');
        }
    };
    reader.readAsText(file);
    e.target.value = '';
});

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', async () => {
    // Проверка подключения к серверу
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        const health = await response.json();
        if (health.status === 'ok') {
            console.log('✅ Подключение к серверу установлено');
        } else {
            showNotification('Сервер недоступен. Убедитесь, что сервер запущен.', 'error');
        }
    } catch (error) {
        showNotification('Не удалось подключиться к серверу. Запустите сервер командой: npm start', 'error');
    }
    
    await loadAuthorForm();
    await loadBooks();
    await loadReviews();
});

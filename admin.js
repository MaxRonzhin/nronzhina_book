// Утилиты для работы с localStorage
const Storage = {
    get(key) {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },
    
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },
    
    remove(key) {
        localStorage.removeItem(key);
    }
};

// Ключи для хранения данных
const STORAGE_KEYS = {
    AUTHOR: 'author_data',
    BOOKS: 'books_data',
    REVIEWS: 'reviews_data'
};

// Инициализация данных по умолчанию
const DEFAULT_DATA = {
    author: {
        name: 'Имя Автора',
        subtitle: 'Писатель, автор бестселлеров',
        description: 'Добро пожаловать в мир моих произведений! Я создаю истории, которые трогают сердца и заставляют задуматься.',
        photo: 'https://via.placeholder.com/400x500/8B7355/FFFFFF?text=Автор',
        booksCount: 15,
        readersCount: 100000,
        rating: 4.8,
        bio: 'Меня зовут [Имя Автора], и я писатель с более чем [X] летним опытом создания литературных произведений.',
        achievements: [
            { title: 'Литературные награды', text: 'Лауреат премии "Лучший автор года"' },
            { title: 'Образование', text: 'Выпускник Литературного института' },
            { title: 'Опыт', text: 'Более 15 лет в литературе' }
        ],
        email: 'author@example.com',
        phone: '+7 (XXX) XXX-XX-XX'
    },
    books: [],
    reviews: []
};

// Загрузка данных
function loadData() {
    const author = Storage.get(STORAGE_KEYS.AUTHOR) || DEFAULT_DATA.author;
    const books = Storage.get(STORAGE_KEYS.BOOKS) || DEFAULT_DATA.books;
    const reviews = Storage.get(STORAGE_KEYS.REVIEWS) || DEFAULT_DATA.reviews;
    
    return { author, books, reviews };
}

// Сохранение данных
function saveData(type, data) {
    Storage.set(STORAGE_KEYS[type.toUpperCase()], data);
    showNotification('Данные успешно сохранены!', 'success');
}

// Показать уведомление
function showNotification(message, type = 'success') {
    // Удаляем существующие уведомления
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
        
        // Обновляем активные кнопки
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Обновляем активные секции
        document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
        document.getElementById(`${section}-section`).classList.add('active');
        
        // Загружаем данные для секции
        if (section === 'books') {
            loadBooks();
        } else if (section === 'reviews') {
            loadReviews();
        }
    });
});

// Загрузка данных автора в форму
function loadAuthorForm() {
    const data = loadData();
    const author = data.author;
    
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
    
    // Достижения
    if (author.achievements && author.achievements.length > 0) {
        author.achievements.forEach((achievement, index) => {
            const idx = index + 1;
            if (document.getElementById(`author-achievement-${idx}-title`)) {
                document.getElementById(`author-achievement-${idx}-title`).value = achievement.title || '';
                document.getElementById(`author-achievement-${idx}-text`).value = achievement.text || '';
            }
        });
    }
}

// Сохранение данных автора
document.getElementById('author-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const author = {
        name: formData.get('name'),
        subtitle: formData.get('subtitle'),
        description: formData.get('description'),
        photo: formData.get('photo') || DEFAULT_DATA.author.photo,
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
    
    saveData('AUTHOR', author);
});

// Сброс формы автора
document.getElementById('reset-author').addEventListener('click', () => {
    if (confirm('Вы уверены, что хотите сбросить форму?')) {
        loadAuthorForm();
    }
});

// Управление книгами
function loadBooks() {
    const data = loadData();
    const books = data.books;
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
                <button class="btn btn-primary" onclick="editBook(${index})">Редактировать</button>
                <button class="btn btn-danger" onclick="deleteBook(${index})">Удалить</button>
            </div>
        </div>
    `).join('');
}

function editBook(index) {
    const data = loadData();
    const book = data.books[index];
    
    document.getElementById('book-id').value = index;
    document.getElementById('book-title').value = book.title;
    document.getElementById('book-genre').value = book.genre;
    document.getElementById('book-description').value = book.description;
    document.getElementById('book-cover').value = book.cover;
    document.getElementById('book-rating').value = book.rating;
    document.getElementById('book-modal-title').textContent = 'Редактировать книгу';
    
    document.getElementById('book-modal').classList.add('active');
}

function deleteBook(index) {
    if (!confirm('Вы уверены, что хотите удалить эту книгу?')) return;
    
    const data = loadData();
    data.books.splice(index, 1);
    saveData('BOOKS', data.books);
    loadBooks();
}

// Добавление/редактирование книги
document.getElementById('add-book-btn').addEventListener('click', () => {
    document.getElementById('book-form').reset();
    document.getElementById('book-id').value = '';
    document.getElementById('book-modal-title').textContent = 'Добавить книгу';
    document.getElementById('book-modal').classList.add('active');
});

document.getElementById('book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const book = {
        title: formData.get('title'),
        genre: formData.get('genre'),
        description: formData.get('description'),
        cover: formData.get('cover'),
        rating: parseFloat(formData.get('rating'))
    };
    
    const data = loadData();
    const bookId = formData.get('id');
    
    if (bookId !== '') {
        // Редактирование
        data.books[parseInt(bookId)] = book;
    } else {
        // Добавление
        data.books.push(book);
    }
    
    saveData('BOOKS', data.books);
    closeModal('book-modal');
    loadBooks();
});

// Управление отзывами
function loadReviews() {
    const data = loadData();
    const reviews = data.reviews;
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
                <button class="btn btn-primary" onclick="editReview(${index})">Редактировать</button>
                <button class="btn btn-danger" onclick="deleteReview(${index})">Удалить</button>
            </div>
        </div>
    `).join('');
}

function editReview(index) {
    const data = loadData();
    const review = data.reviews[index];
    
    document.getElementById('review-id').value = index;
    document.getElementById('review-name').value = review.name;
    document.getElementById('review-location').value = review.location;
    document.getElementById('review-avatar').value = review.avatar || '';
    document.getElementById('review-rating').value = review.rating;
    document.getElementById('review-text').value = review.text;
    document.getElementById('review-book').value = review.book || '';
    document.getElementById('review-modal-title').textContent = 'Редактировать отзыв';
    
    document.getElementById('review-modal').classList.add('active');
}

function deleteReview(index) {
    if (!confirm('Вы уверены, что хотите удалить этот отзыв?')) return;
    
    const data = loadData();
    data.reviews.splice(index, 1);
    saveData('REVIEWS', data.reviews);
    loadReviews();
}

// Добавление/редактирование отзыва
document.getElementById('add-review-btn').addEventListener('click', () => {
    document.getElementById('review-form').reset();
    document.getElementById('review-id').value = '';
    document.getElementById('review-modal-title').textContent = 'Добавить отзыв';
    document.getElementById('review-modal').classList.add('active');
});

document.getElementById('review-form').addEventListener('submit', (e) => {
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
    
    const data = loadData();
    const reviewId = formData.get('id');
    
    if (reviewId !== '') {
        // Редактирование
        data.reviews[parseInt(reviewId)] = review;
    } else {
        // Добавление
        data.reviews.push(review);
    }
    
    saveData('REVIEWS', data.reviews);
    closeModal('review-modal');
    loadReviews();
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

// Закрытие по клику вне модального окна
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// Экспорт данных
document.getElementById('exportBtn').addEventListener('click', () => {
    const data = loadData();
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `site-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('Данные успешно экспортированы!', 'success');
});

// Импорт данных
document.getElementById('importBtn').addEventListener('click', () => {
    document.getElementById('importFile').click();
});

document.getElementById('importFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            
            if (data.author) Storage.set(STORAGE_KEYS.AUTHOR, data.author);
            if (data.books) Storage.set(STORAGE_KEYS.BOOKS, data.books);
            if (data.reviews) Storage.set(STORAGE_KEYS.REVIEWS, data.reviews);
            
            showNotification('Данные успешно импортированы!', 'success');
            
            // Перезагружаем формы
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
document.addEventListener('DOMContentLoaded', () => {
    loadAuthorForm();
    loadBooks();
    loadReviews();
});

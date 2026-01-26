// Конфигурация API
const API_BASE_URL = 'http://localhost:3000/api';

// Утилита для выполнения запросов
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        },
        ...options
    };
    
    if (config.body && typeof config.body === 'object') {
        config.body = JSON.stringify(config.body);
    }
    
    try {
        const response = await fetch(url, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || `HTTP error! status: ${response.status}`);
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// API для автора
const AuthorAPI = {
    async get() {
        return await apiRequest('/author');
    },
    
    async save(data) {
        return await apiRequest('/author', {
            method: 'POST',
            body: data
        });
    }
};

// API для книг
const BooksAPI = {
    async getAll() {
        return await apiRequest('/books');
    },
    
    async get(id) {
        return await apiRequest(`/books/${id}`);
    },
    
    async create(data) {
        return await apiRequest('/books', {
            method: 'POST',
            body: data
        });
    },
    
    async update(id, data) {
        return await apiRequest(`/books/${id}`, {
            method: 'PUT',
            body: data
        });
    },
    
    async delete(id) {
        return await apiRequest(`/books/${id}`, {
            method: 'DELETE'
        });
    }
};

// API для отзывов
const ReviewsAPI = {
    async getAll() {
        return await apiRequest('/reviews');
    },
    
    async get(id) {
        return await apiRequest(`/reviews/${id}`);
    },
    
    async create(data) {
        return await apiRequest('/reviews', {
            method: 'POST',
            body: data
        });
    },
    
    async update(id, data) {
        return await apiRequest(`/reviews/${id}`, {
            method: 'PUT',
            body: data
        });
    },
    
    async delete(id) {
        return await apiRequest(`/reviews/${id}`, {
            method: 'DELETE'
        });
    }
};

// Экспорт для использования в других файлах
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AuthorAPI, BooksAPI, ReviewsAPI, apiRequest };
}

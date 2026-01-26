// Мобильное меню
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
}

// Закрытие меню при клике на ссылку
const navLinks = document.querySelectorAll('.nav-menu a');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
    });
});

// Плавная прокрутка к секциям
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offsetTop = target.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// Карусель книг
class BooksCarousel {
    constructor() {
        this.track = document.querySelector('.books-track');
        this.cards = document.querySelectorAll('.book-card');
        this.prevBtn = document.querySelector('.carousel-btn-prev');
        this.nextBtn = document.querySelector('.carousel-btn-next');
        this.dotsContainer = document.querySelector('.carousel-dots');
        
        this.currentIndex = 0;
        this.cardsPerView = this.getCardsPerView();
        this.totalCards = this.cards.length;
        this.maxIndex = Math.max(0, this.totalCards - this.cardsPerView);
        
        this.init();
    }
    
    getCardsPerView() {
        const width = window.innerWidth;
        if (width <= 480) return 1;
        if (width <= 768) return 1;
        if (width <= 1024) return 2;
        return 3;
    }
    
    init() {
        this.createDots();
        this.updateCarousel();
        this.attachEventListeners();
        this.handleResize();
    }
    
    createDots() {
        if (!this.dotsContainer) return;
        
        const dotsCount = Math.ceil(this.totalCards / this.cardsPerView);
        this.dotsContainer.innerHTML = '';
        
        for (let i = 0; i < dotsCount; i++) {
            const dot = document.createElement('button');
            dot.className = 'carousel-dot';
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => this.goToSlide(i));
            this.dotsContainer.appendChild(dot);
        }
    }
    
    updateCarousel() {
        if (!this.track) return;
        
        const cardWidth = this.cards[0]?.offsetWidth || 0;
        const gap = 32; // 2rem в пикселях
        const translateX = -(this.currentIndex * (cardWidth + gap));
        
        this.track.style.transform = `translateX(${translateX}px)`;
        this.updateDots();
        this.updateButtons();
    }
    
    updateDots() {
        if (!this.dotsContainer) return;
        
        const dots = this.dotsContainer.querySelectorAll('.carousel-dot');
        const activeDotIndex = Math.floor(this.currentIndex / this.cardsPerView);
        
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === activeDotIndex);
        });
    }
    
    updateButtons() {
        if (this.prevBtn) {
            this.prevBtn.style.opacity = this.currentIndex === 0 ? '0.5' : '1';
            this.prevBtn.style.pointerEvents = this.currentIndex === 0 ? 'none' : 'auto';
        }
        
        if (this.nextBtn) {
            this.nextBtn.style.opacity = this.currentIndex >= this.maxIndex ? '0.5' : '1';
            this.nextBtn.style.pointerEvents = this.currentIndex >= this.maxIndex ? 'none' : 'auto';
        }
    }
    
    goToSlide(index) {
        this.currentIndex = Math.min(index * this.cardsPerView, this.maxIndex);
        this.updateCarousel();
    }
    
    next() {
        if (this.currentIndex < this.maxIndex) {
            this.currentIndex = Math.min(this.currentIndex + this.cardsPerView, this.maxIndex);
            this.updateCarousel();
        }
    }
    
    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex = Math.max(this.currentIndex - this.cardsPerView, 0);
            this.updateCarousel();
        }
    }
    
    attachEventListeners() {
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.next());
        }
        
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prev());
        }
        
        // Поддержка горизонтального скролла колесиком мыши
        const carouselWrapper = document.querySelector('.books-carousel-wrapper');
        const carousel = document.querySelector('.books-carousel');
        
        if (carouselWrapper && carousel) {
            let isScrolling = false;
            let scrollTimeout;
            
            // Обработчик для вертикального скролла (колесико мыши)
            carouselWrapper.addEventListener('wheel', (e) => {
                // Проверяем, находится ли курсор над каруселью
                const rect = carouselWrapper.getBoundingClientRect();
                const isOverCarousel = (
                    e.clientX >= rect.left &&
                    e.clientX <= rect.right &&
                    e.clientY >= rect.top &&
                    e.clientY <= rect.bottom
                );
                
                if (!isOverCarousel) return;
                
                // Если это горизонтальный скролл (Shift + колесо или трекпад)
                const isHorizontalScroll = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY);
                
                // Если горизонтальный скролл - используем его напрямую
                if (isHorizontalScroll) {
                    e.preventDefault();
                    
                    if (isScrolling) return;
                    isScrolling = true;
                    
                    const scrollDelta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
                    
                    if (scrollDelta > 0) {
                        this.next();
                    } else {
                        this.prev();
                    }
                    
                    clearTimeout(scrollTimeout);
                    scrollTimeout = setTimeout(() => {
                        isScrolling = false;
                    }, 500);
                } else {
                    // Вертикальный скролл - преобразуем в горизонтальный
                    e.preventDefault();
                    
                    if (isScrolling) return;
                    isScrolling = true;
                    
                    // Вертикальный скролл вниз = горизонтальный скролл вправо (следующая страница)
                    // Вертикальный скролл вверх = горизонтальный скролл влево (предыдущая страница)
                    if (e.deltaY > 0) {
                        this.next();
                    } else {
                        this.prev();
                    }
                    
                    clearTimeout(scrollTimeout);
                    scrollTimeout = setTimeout(() => {
                        isScrolling = false;
                    }, 500);
                }
            }, { passive: false });
        }
        
        // Поддержка свайпов на мобильных устройствах
        let startX = 0;
        let currentX = 0;
        let isDragging = false;
        
        if (this.track) {
            this.track.addEventListener('touchstart', (e) => {
                startX = e.touches[0].clientX;
                isDragging = true;
            });
            
            this.track.addEventListener('touchmove', (e) => {
                if (!isDragging) return;
                currentX = e.touches[0].clientX;
            });
            
            this.track.addEventListener('touchend', () => {
                if (!isDragging) return;
                isDragging = false;
                
                const diffX = startX - currentX;
                const threshold = 50;
                
                if (Math.abs(diffX) > threshold) {
                    if (diffX > 0) {
                        this.next();
                    } else {
                        this.prev();
                    }
                }
            });
        }
    }
    
    handleResize() {
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                this.cardsPerView = this.getCardsPerView();
                this.maxIndex = Math.max(0, this.totalCards - this.cardsPerView);
                this.currentIndex = Math.min(this.currentIndex, this.maxIndex);
                this.createDots();
                this.updateCarousel();
            }, 250);
        });
    }
}

// Инициализация карусели после загрузки DOM
document.addEventListener('DOMContentLoaded', async () => {
    // Сначала загружаем данные, потом инициализируем карусель
    await loadDataFromStorage();
    // Небольшая задержка для обновления DOM
    setTimeout(() => {
        window.booksCarouselInstance = new BooksCarousel();
    }, 200);
});

// Анимация появления элементов при прокрутке
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Применение анимации к секциям
document.addEventListener('DOMContentLoaded', () => {
    const sections = document.querySelectorAll('.books-section, .about-section, .reviews-section');
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
    
    // Анимация для карточек отзывов
    const reviewCards = document.querySelectorAll('.review-card');
    reviewCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
        observer.observe(card);
    });
});

// Форма подписки
const subscribeForm = document.querySelector('.subscribe-form');
if (subscribeForm) {
    subscribeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = subscribeForm.querySelector('input[type="email"]').value;
        
        // Здесь можно добавить отправку на сервер
        alert(`Спасибо за подписку! Мы отправим новости на ${email}`);
        subscribeForm.reset();
    });
}

// Изменение прозрачности навбара при прокрутке
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.background = 'rgba(255, 255, 255, 0.98)';
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.background = 'rgba(255, 255, 255, 0.95)';
        navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    }
    
    lastScroll = currentScroll;
});

// Загрузка данных с сервера
async function loadDataFromStorage() {
    try {
        // Загрузка данных автора
        const authorData = await AuthorAPI.get();
        if (authorData) {
            // Обновление hero секции
        const heroTitle = document.querySelector('.hero-title');
        const heroSubtitle = document.querySelector('.hero-subtitle');
        const heroDescription = document.querySelector('.hero-description');
        const authorPhoto = document.querySelector('.author-photo img');
        const statBooks = document.querySelector('.stat-number');
        const statReaders = document.querySelectorAll('.stat-number')[1];
        const statRating = document.querySelectorAll('.stat-number')[2];
        
        if (heroTitle && authorData.name) heroTitle.textContent = authorData.name;
        if (heroSubtitle && authorData.subtitle) heroSubtitle.textContent = authorData.subtitle;
        if (heroDescription && authorData.description) heroDescription.textContent = authorData.description;
        if (authorPhoto && authorData.photo) authorPhoto.src = authorData.photo;
        if (statBooks && authorData.booksCount !== undefined) {
            statBooks.textContent = authorData.booksCount + '+';
        }
        if (statReaders && authorData.readersCount !== undefined) {
            statReaders.textContent = authorData.readersCount.toLocaleString() + '+';
        }
        if (statRating && authorData.rating !== undefined) {
            statRating.textContent = authorData.rating;
        }
        
        // Обновление секции "Об авторе"
        const aboutImage = document.querySelector('.about-image img');
        const aboutDescription = document.querySelector('.about-description');
        const achievementItems = document.querySelectorAll('.achievement-item');
        
        if (aboutImage && authorData.photo) aboutImage.src = authorData.photo;
        if (aboutDescription && authorData.bio) {
            // Разбиваем текст на параграфы по переносам строк
            const paragraphs = authorData.bio.split('\n').filter(p => p.trim());
            aboutDescription.innerHTML = paragraphs.map(p => `<p>${p.trim()}</p>`).join('');
        }
        
        // Обновление достижений
        if (authorData.achievements && achievementItems.length > 0) {
            authorData.achievements.forEach((achievement, index) => {
                if (achievementItems[index]) {
                    const title = achievementItems[index].querySelector('h3');
                    const text = achievementItems[index].querySelector('p');
                    if (title && achievement.title) title.textContent = achievement.title;
                    if (text && achievement.text) text.textContent = achievement.text;
                }
            });
        }
        
        // Обновление контактов в футере
        const footerEmail = document.querySelector('.footer-section p');
        const footerPhone = document.querySelectorAll('.footer-section p')[1];
        if (footerEmail && authorData.email) {
            footerEmail.textContent = `Email: ${authorData.email}`;
        }
        if (footerPhone && authorData.phone) {
            footerPhone.textContent = `Телефон: ${authorData.phone}`;
        }
    }
    
        // Загрузка книг
        const booksData = await BooksAPI.getAll();
        if (booksData && booksData.length > 0) {
        const booksTrack = document.querySelector('.books-track');
        if (booksTrack) {
            booksTrack.innerHTML = booksData.map(book => `
                <div class="book-card">
                    <div class="book-cover">
                        <img src="${book.cover || 'https://via.placeholder.com/300x450'}" alt="${book.title}">
                    </div>
                    <div class="book-info">
                        <h3 class="book-title">${book.title}</h3>
                        <p class="book-genre">${book.genre}</p>
                        <p class="book-description">${book.description}</p>
                        <div class="book-rating">
                            <span class="stars">${'★'.repeat(Math.round(book.rating))}${'☆'.repeat(5 - Math.round(book.rating))}</span>
                            <span class="rating-text">${book.rating}</span>
                        </div>
                    </div>
                </div>
            `).join('');
            
            // Переинициализируем карусель после обновления книг
            setTimeout(() => {
                if (window.booksCarouselInstance) {
                    window.booksCarouselInstance.cards = document.querySelectorAll('.book-card');
                    window.booksCarouselInstance.totalCards = window.booksCarouselInstance.cards.length;
                    window.booksCarouselInstance.cardsPerView = window.booksCarouselInstance.getCardsPerView();
                    window.booksCarouselInstance.maxIndex = Math.max(0, window.booksCarouselInstance.totalCards - window.booksCarouselInstance.cardsPerView);
                    window.booksCarouselInstance.currentIndex = 0;
                    window.booksCarouselInstance.createDots();
                    window.booksCarouselInstance.updateCarousel();
                }
            }, 100);
        }
        
        // Загрузка отзывов
        const reviewsData = await ReviewsAPI.getAll();
        if (reviewsData && reviewsData.length > 0) {
            const reviewsGrid = document.querySelector('.reviews-grid');
            if (reviewsGrid) {
                reviewsGrid.innerHTML = reviewsData.map(review => `
                    <div class="review-card">
                        <div class="review-header">
                            <div class="reviewer-avatar">
                                <img src="${review.avatar || `https://via.placeholder.com/60x60/8B7355/FFFFFF?text=${review.name.charAt(0).toUpperCase()}`}" alt="${review.name}">
                            </div>
                            <div class="reviewer-info">
                                <h4 class="reviewer-name">${review.name}</h4>
                                <p class="reviewer-location">${review.location}</p>
                            </div>
                            <div class="review-rating">
                                <span class="stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
                            </div>
                        </div>
                        <p class="review-text">"${review.text}"</p>
                        ${review.book ? `<p class="review-book">— О книге "${review.book}"</p>` : ''}
                    </div>
                `).join('');
            }
        }
    } catch (error) {
        console.error('Ошибка загрузки данных с сервера:', error);
        // Продолжаем работу с данными по умолчанию из HTML
    }
}


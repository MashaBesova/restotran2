// Основной файл приложения

class RestaurantApp {
    constructor() {
        this.init();
    }
    
    init() {
        this.initMobileMenu();
        this.initSmoothScroll();
        this.initAnimations();
        this.updateFooterYear();
        this.initDeliveryInfo();
    }
    
    initMobileMenu() {
        const menuToggle = document.getElementById('menuToggle');
        const navMenu = document.querySelector('.nav-menu');
        
        if (menuToggle && navMenu) {
            menuToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
                menuToggle.innerHTML = navMenu.classList.contains('active') 
                    ? '<i class="fas fa-times"></i>' 
                    : '<i class="fas fa-bars"></i>';
                
                // Блокируем прокрутку при открытом меню
                document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
            });
            
            // Закрытие меню при клике на ссылку
            document.querySelectorAll('.nav-menu a').forEach(link => {
                link.addEventListener('click', () => {
                    navMenu.classList.remove('active');
                    menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
                    document.body.style.overflow = '';
                });
            });
        }
    }
    
    initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                
                // Пропускаем якорь "#"
                if (href === '#') return;
                
                const targetElement = document.querySelector(href);
                if (targetElement) {
                    e.preventDefault();
                    
                    // Закрываем мобильное меню если открыто
                    const navMenu = document.querySelector('.nav-menu');
                    const menuToggle = document.getElementById('menuToggle');
                    if (navMenu && navMenu.classList.contains('active')) {
                        navMenu.classList.remove('active');
                        if (menuToggle) {
                            menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
                        }
                        document.body.style.overflow = '';
                    }
                    
                    // Плавная прокрутка
                    const headerHeight = document.querySelector('.navbar')?.offsetHeight || 80;
                    const targetPosition = targetElement.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
    
    initAnimations() {
        // Анимация появления элементов при скролле
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                }
            });
        }, observerOptions);
        
        // Наблюдаем за секциями
        document.querySelectorAll('section').forEach(section => {
            observer.observe(section);
        });
    }
    
    updateFooterYear() {
        const yearElement = document.querySelector('.footer p');
        if (yearElement) {
            const currentYear = new Date().getFullYear();
            yearElement.innerHTML = yearElement.innerHTML.replace('2023', currentYear);
        }
    }
    
    initDeliveryInfo() {
        // Добавляем информацию о доставке в корзину
        const updateDeliveryInfo = () => {
            const deliveryPriceElement = document.getElementById('deliveryPrice');
            if (deliveryPriceElement && deliveryPriceElement.textContent === '0 ₽') {
                deliveryPriceElement.innerHTML = 'Бесплатно <span class="free-delivery-badge">✓</span>';
            }
        };
        
        // Обновляем при каждом изменении корзины
        document.addEventListener('cartUpdated', updateDeliveryInfo);
    }
    
    // Вспомогательные функции
    static formatPrice(price) {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            minimumFractionDigits: 0
        }).format(price);
    }
    
    static formatTime(minutes) {
        if (minutes < 60) {
            return `${minutes} мин`;
        } else {
            const hours = Math.floor(minutes / 60);
            const mins = minutes % 60;
            return mins > 0 ? `${hours} ч ${mins} мин` : `${hours} ч`;
        }
    }
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    window.restaurantApp = new RestaurantApp();
    
    // Добавляем дополнительные стили
    const additionalStyles = `
        /* Анимации */
        @keyframes fadeIn {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        @keyframes pulse {
            0% {
                transform: scale(1);
            }
            50% {
                transform: scale(1.1);
            }
            100% {
                transform: scale(1);
            }
        }
        
        /* Стили для иконок в корзине */
        .cart-item-img i {
            font-size: 1.5rem;
        }
        
        /* Стили для пустой корзины */
        .empty-cart-hint {
            font-size: 0.9rem;
            color: #999;
            margin-top: 10px;
        }
        
        /* Стили для бесплатной доставки */
        .free-delivery-badge {
            display: inline-block;
            background-color: #4CAF50;
            color: white;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            font-size: 0.8rem;
            line-height: 18px;
            text-align: center;
            margin-left: 5px;
            vertical-align: middle;
        }
        
        /* Стили для успешного добавления в корзину */
        .add-to-cart.success {
            animation: pulse 0.5s ease;
        }
        
        /* Адаптивность для мобильных устройств */
        @media (max-width: 768px) {
            .menu-grid {
                grid-template-columns: 1fr;
                gap: 20px;
            }
            
            .menu-card {
                margin: 0 10px;
            }
            
            .cart-sidebar {
                width: 100%;
                max-width: 100%;
            }
            
            .cart-item {
                flex-direction: row;
                align-items: center;
            }
            
            .cart-item-img {
                width: 60px;
                height: 60px;
                margin-right: 15px;
                flex-shrink: 0;
            }
            
            .cart-item-details {
                flex: 1;
            }
            
            .cart-item-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                margin-bottom: 5px;
            }
            
            .remove-item {
                background: none;
                border: none;
                color: #999;
                font-size: 1.2rem;
                cursor: pointer;
                padding: 0;
                margin-left: 10px;
            }
        }
        
        /* Стили для десктопов */
        @media (min-width: 769px) {
            .menu-grid {
                grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
                gap: 30px;
            }
            
            .cart-item {
                display: flex;
                align-items: center;
                margin-bottom: 20px;
            }
            
            .cart-item-img {
                width: 80px;
                height: 80px;
                margin-right: 15px;
                flex-shrink: 0;
            }
            
            .cart-item-details {
                flex: 1;
            }
            
            .cart-item-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 5px;
            }
            
            .remove-item {
                background: none;
                border: none;
                color: #999;
                font-size: 1rem;
                cursor: pointer;
                padding: 5px;
                transition: color 0.3s ease;
            }
            
            .remove-item:hover {
                color: #ff4444;
            }
        }
        
        /* Общие стили для корзины */
        .cart-item:last-child {
            margin-bottom: 0;
        }
        
        .quantity-controls {
            display: flex;
            align-items: center;
            border: 1px solid #ddd;
            border-radius: 5px;
            overflow: hidden;
            width: fit-content;
        }
        
        .quantity-btn {
            background: none;
            border: none;
            width: 36px;
            height: 36px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            font-size: 1rem;
            transition: background-color 0.3s ease;
        }
        
        .quantity-btn:hover {
            background-color: #f5f5f5;
        }
        
        .quantity-value {
            width: 40px;
            text-align: center;
            font-weight: 500;
            user-select: none;
        }
        
        .changing {
            animation: pulse 0.3s ease;
        }
        
        /* Стили для заголовков секций */
        .section-title {
            position: relative;
            padding-bottom: 15px;
            margin-bottom: 30px;
        }
        
        .section-title::after {
            content: '';
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 80px;
            height: 3px;
            background-color: var(--primary-color);
        }
        
        /* Улучшаем внешний вид кнопок */
        .btn {
            position: relative;
            overflow: hidden;
        }
        
        .btn::after {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 5px;
            height: 5px;
            background: rgba(255, 255, 255, 0.5);
            opacity: 0;
            border-radius: 100%;
            transform: scale(1, 1) translate(-50%);
            transform-origin: 50% 50%;
        }
        
        .btn:focus:not(:active)::after {
            animation: ripple 1s ease-out;
        }
        
        @keyframes ripple {
            0% {
                transform: scale(0, 0);
                opacity: 0.5;
            }
            20% {
                transform: scale(25, 25);
                opacity: 0.3;
            }
            100% {
                opacity: 0;
                transform: scale(40, 40);
            }
        }
    `;
    
    const styleSheet = document.createElement('style');
    styleSheet.textContent = additionalStyles;
    document.head.appendChild(styleSheet);
});
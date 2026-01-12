// Модуль для работы с корзиной

class CartManager {
    constructor() {
        this.cart = this.loadCart();
        this.init();
    }
    
    loadCart() {
        try {
            const savedCart = localStorage.getItem('restaurantCart');
            return savedCart ? JSON.parse(savedCart) : [];
        } catch (error) {
            console.error('Ошибка загрузки корзины:', error);
            return [];
        }
    }
    
    saveCart() {
        try {
            localStorage.setItem('restaurantCart', JSON.stringify(this.cart));
        } catch (error) {
            console.error('Ошибка сохранения корзины:', error);
        }
    }
    
    init() {
        this.updateCartDisplay();
        this.setupEventListeners();
        this.setupCartToggle();
        
        // Слушаем события добавления в корзину
        document.addEventListener('addToCart', (e) => {
            this.addItem(e.detail.item, e.detail.quantity);
        });
    }
    
    addItem(item, quantity = 1) {
        const existingItemIndex = this.cart.findIndex(cartItem => cartItem.id === item.id);
        
        if (existingItemIndex > -1) {
            // Увеличиваем количество существующего товара
            this.cart[existingItemIndex].quantity += quantity;
        } else {
            // Добавляем новый товар
            this.cart.push({
                ...item,
                quantity: quantity
            });
        }
        
        this.saveCart();
        this.updateCartDisplay();
        this.showNotification(`${item.name} добавлен в корзину`);
    }
    
    removeItem(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.saveCart();
        this.updateCartDisplay();
        
        if (this.cart.length === 0) {
            this.showNotification('Корзина очищена', 'info');
        }
    }
    
    updateQuantity(itemId, newQuantity) {
        if (newQuantity < 1) {
            this.removeItem(itemId);
            return;
        }
        
        const itemIndex = this.cart.findIndex(item => item.id === itemId);
        if (itemIndex > -1) {
            this.cart[itemIndex].quantity = newQuantity;
            this.saveCart();
            this.updateCartDisplay();
        }
    }
    
    clearCart() {
        this.cart = [];
        this.saveCart();
        this.updateCartDisplay();
    }
    
    calculateItemsPrice() {
        return this.cart.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);
    }
    
    calculateDeliveryPrice() {
        // Бесплатная доставка от 1000 рублей
        const subtotal = this.calculateItemsPrice();
        return subtotal >= 1000 ? 0 : 200;
    }
    
    calculateTotalPrice() {
        return this.calculateItemsPrice() + this.calculateDeliveryPrice();
    }
    
    calculateTotalCookingTime() {
        if (this.cart.length === 0) return 0;
        
        const maxCookingTime = Math.max(...this.cart.map(item => item.cookingTime));
        const preparationTime = 10;
        
        return maxCookingTime + preparationTime;
    }
    
    updateCartDisplay() {
        this.updateCartItems();
        this.updateCartSummary();
        this.updateCartCount();
    }
    
    updateCartItems() {
        const cartItemsContainer = document.getElementById('cartItems');
        const emptyCartMessage = document.getElementById('emptyCart');
        
        if (!cartItemsContainer) return;
        
        // Очищаем контейнер
        Array.from(cartItemsContainer.children).forEach(child => {
            if (child.id !== 'emptyCart') {
                child.remove();
            }
        });
        
        if (this.cart.length === 0) {
            // Показываем сообщение о пустой корзине
            if (emptyCartMessage) {
                emptyCartMessage.style.display = 'flex';
            }
            return;
        }
        
        // Скрываем сообщение о пустой корзине
        if (emptyCartMessage) {
            emptyCartMessage.style.display = 'none';
        }
        
        // Добавляем товары
        this.cart.forEach(item => {
            const cartItemElement = this.createCartItemElement(item);
            cartItemsContainer.appendChild(cartItemElement);
        });
    }
    
    createCartItemElement(item) {
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item';
        itemElement.dataset.id = item.id;
        
        const totalPrice = item.price * item.quantity;
        const defaultImage = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&h=100&fit=crop';
        
        itemElement.innerHTML = `
            <div class="cart-item-img">
                ${item.image ? 
                    `<img src="${defaultImage}" 
                          data-src="${item.image}" 
                          alt="${item.name}"
                          class="lazy-img"
                          loading="lazy">` : 
                    `<i class="fas fa-utensils"></i>`
                }
            </div>
            <div class="cart-item-details">
                <div class="cart-item-header">
                    <h4 class="cart-item-title">${item.name}</h4>
                    <button class="remove-item" data-id="${item.id}" aria-label="Удалить товар">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="cart-item-price">${item.price} ₽ × ${item.quantity} = ${totalPrice} ₽</div>
                <div class="cart-item-controls">
                    <div class="quantity-controls">
                        <button class="quantity-btn minus" data-id="${item.id}" aria-label="Уменьшить количество">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity-value">${item.quantity}</span>
                        <button class="quantity-btn plus" data-id="${item.id}" aria-label="Увеличить количество">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        return itemElement;
    }
    
    updateCartSummary() {
        const itemsPrice = this.calculateItemsPrice();
        const deliveryPrice = this.calculateDeliveryPrice();
        const totalPrice = this.calculateTotalPrice();
        const cookingTime = this.calculateTotalCookingTime();
        
        // Обновляем элементы в DOM
        const itemsPriceElement = document.getElementById('itemsPrice');
        const deliveryPriceElement = document.getElementById('deliveryPrice');
        const totalPriceElement = document.getElementById('totalPrice');
        const cookingTimeElement = document.getElementById('cookingTime');
        const checkoutBtn = document.getElementById('checkoutBtn');
        
        if (itemsPriceElement) {
            itemsPriceElement.textContent = `${itemsPrice} ₽`;
        }
        
        if (deliveryPriceElement) {
            if (deliveryPrice === 0) {
                deliveryPriceElement.innerHTML = 'Бесплатно <span class="free-delivery-badge">✓</span>';
                deliveryPriceElement.style.color = '#4CAF50';
            } else {
                deliveryPriceElement.textContent = `${deliveryPrice} ₽`;
                deliveryPriceElement.style.color = '';
            }
        }
        
        if (totalPriceElement) {
            totalPriceElement.textContent = `${totalPrice} ₽`;
        }
        
        if (cookingTimeElement) {
            cookingTimeElement.textContent = `${cookingTime} мин`;
        }
        
        if (checkoutBtn) {
            checkoutBtn.disabled = this.cart.length === 0;
        }
    }
    
    updateCartCount() {
        const totalItems = this.cart.reduce((total, item) => total + item.quantity, 0);
        const cartCountElement = document.getElementById('cartCount');
        
        if (cartCountElement) {
            cartCountElement.textContent = totalItems;
            
            // Анимация при изменении
            if (totalItems > 0) {
                cartCountElement.classList.add('has-items');
                setTimeout(() => {
                    cartCountElement.classList.remove('has-items');
                }, 500);
            }
        }
    }
    
    setupCartToggle() {
        const cartToggle = document.getElementById('cartToggle');
        const closeCart = document.getElementById('closeCart');
        const cartOverlay = document.getElementById('cartOverlay');
        const cartSidebar = document.getElementById('cartSidebar');
        
        if (cartToggle && cartSidebar) {
            cartToggle.addEventListener('click', () => {
                cartSidebar.classList.add('active');
                if (cartOverlay) cartOverlay.classList.add('active');
                document.body.style.overflow = 'hidden';
            });
        }
        
        if (closeCart && cartSidebar) {
            closeCart.addEventListener('click', () => {
                cartSidebar.classList.remove('active');
                if (cartOverlay) cartOverlay.classList.remove('active');
                document.body.style.overflow = '';
            });
        }
        
        if (cartOverlay) {
            cartOverlay.addEventListener('click', () => {
                cartSidebar.classList.remove('active');
                cartOverlay.classList.remove('active');
                document.body.style.overflow = '';
            });
        }
    }
    
    setupEventListeners() {
        // Делегирование событий для элементов корзины
        document.addEventListener('click', (e) => {
            const target = e.target;
            const cartItem = target.closest('.cart-item');
            
            if (!cartItem) return;
            
            const itemId = parseInt(cartItem.dataset.id);
            
            // Удаление товара
            if (target.closest('.remove-item')) {
                this.removeItem(itemId);
                return;
            }
            
            // Изменение количества
            if (target.closest('.quantity-btn')) {
                const isPlus = target.closest('.plus');
                const isMinus = target.closest('.minus');
                
                const item = this.cart.find(item => item.id === itemId);
                if (!item) return;
                
                const newQuantity = isPlus ? item.quantity + 1 : item.quantity - 1;
                this.updateQuantity(itemId, newQuantity);
            }
        });
        
        // Кнопка оформления заказа
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                if (this.cart.length > 0) {
                    this.checkout();
                }
            });
        }
        
        // Закрытие по ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const cartSidebar = document.getElementById('cartSidebar');
                if (cartSidebar && cartSidebar.classList.contains('active')) {
                    cartSidebar.classList.remove('active');
                    const cartOverlay = document.getElementById('cartOverlay');
                    if (cartOverlay) cartOverlay.classList.remove('active');
                    document.body.style.overflow = '';
                }
            }
        });
        
        // Загрузка ленивых изображений в корзине
        this.initCartLazyLoading();
    }
    
    initCartLazyLoading() {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        const src = img.getAttribute('data-src');
                        if (src) {
                            img.src = src;
                            img.classList.add('loaded');
                            observer.unobserve(img);
                        }
                    }
                });
            }, {
                rootMargin: '50px',
                threshold: 0.1
            });
            
            // Наблюдаем за изображениями в корзине
            document.addEventListener('DOMContentLoaded', () => {
                document.querySelectorAll('.cart-item-img .lazy-img').forEach(img => {
                    observer.observe(img);
                });
            });
        }
    }
    
    checkout() {
        // Здесь будет открытие модального окна оформления заказа
        console.log('Оформление заказа:', this.cart);
        
        // Временно показываем сообщение
        this.showNotification('Переход к оформлению заказа...', 'info');
        
        // Через 1 секунду показываем демо-сообщение
        setTimeout(() => {
            alert('Функция оформления заказа будет реализована в полной версии приложения.\n\nВаш заказ:\n' + 
                  this.cart.map(item => `${item.name} × ${item.quantity} = ${item.price * item.quantity} ₽`).join('\n') +
                  `\n\nИтого: ${this.calculateTotalPrice()} ₽`);
        }, 1000);
    }
    
    showNotification(message, type = 'success') {
        // Удаляем старые уведомления
        const oldNotifications = document.querySelectorAll('.notification');
        oldNotifications.forEach(notification => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        });
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Стили для уведомления
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: ${type === 'success' ? '#4CAF50' : type === 'warning' ? '#ff9800' : type === 'info' ? '#2196F3' : '#f44336'};
            color: white;
            padding: 15px 25px;
            border-radius: 5px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 2000;
            transform: translateX(150%);
            transition: transform 0.3s ease;
            max-width: 300px;
            font-weight: 500;
        `;
        
        document.body.appendChild(notification);
        
        // Анимация появления
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);
        
        // Автоматическое скрытие
        setTimeout(() => {
            notification.style.transform = 'translateX(150%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.cartManager = new CartManager();
    console.log('Корзина инициализирована с изображениями');
});
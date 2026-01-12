// Модуль для работы с меню

class MenuManager {
    constructor(menuItems) {
        this.menuItems = menuItems;
        this.filteredItems = [...menuItems];
        this.currentCategory = 'all';
        this.quantities = {};
        
        this.initializeQuantities();
        this.init();
    }
    
    initializeQuantities() {
        this.menuItems.forEach(item => {
            this.quantities[item.id] = 1;
        });
    }
    
    init() {
        this.renderMenu();
        this.setupCategoryFilters();
        this.setupSearch();
        this.setupEventListeners();
    }
    
    renderMenu() {
        const menuContainer = document.getElementById('menuContainer');
        if (!menuContainer) {
            console.error('Контейнер меню не найден!');
            return;
        }
        
        menuContainer.innerHTML = '';
        
        if (this.filteredItems.length === 0) {
            menuContainer.innerHTML = `
                <div class="no-results" style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                    <i class="fas fa-search" style="font-size: 4rem; color: #e0e0e0; margin-bottom: 20px;"></i>
                    <h3 style="color: var(--text-light); margin-bottom: 15px; font-size: 1.5rem;">Блюда не найдены</h3>
                    <p style="color: var(--text-light); max-width: 300px; margin: 0 auto;">
                        Попробуйте изменить параметры поиска или выберите другую категорию
                    </p>
                </div>
            `;
            return;
        }
        
        this.filteredItems.forEach(item => {
            const menuCard = this.createMenuCard(item);
            menuContainer.appendChild(menuCard);
        });
        
        // Анимация появления карточек
        setTimeout(() => {
            const cards = menuContainer.querySelectorAll('.menu-card');
            cards.forEach((card, index) => {
                card.style.animation = `fadeIn 0.5s ease ${index * 0.05}s forwards`;
                card.style.opacity = '0';
            });
        }, 100);
    }
    
    createMenuCard(item) {
        const card = document.createElement('div');
        card.className = 'menu-card';
        card.dataset.id = item.id;
        card.dataset.category = item.category;
        
        const categoryNames = {
            pizza: 'Пицца',
            pasta: 'Паста',
            salad: 'Салат',
            dessert: 'Десерт',
            drink: 'Напиток'
        };
        
        let badges = '';
        if (item.popular) {
            badges += '<span class="popular-badge">Популярное</span>';
        }
        if (item.new) {
            badges += '<span class="new-badge">Новинка</span>';
        }
        
        const quantity = this.quantities[item.id] || 1;
        
        card.innerHTML = `
            <div class="menu-card-image">
                <div class="menu-card-img">
                    <img src="images/default-dish.jpg" 
                         data-src="${item.image}" 
                         alt="${item.name}"
                         class="lazy-img"
                         loading="lazy"
                         onerror="this.onerror=null; this.src='images/default-dish.jpg'">
                </div>
                ${badges ? `<div class="card-badges">${badges}</div>` : ''}
            </div>
            <div class="menu-card-content">
                <div class="menu-card-header">
                    <h4 class="menu-card-title">${item.name}</h4>
                    <span class="menu-card-price">${item.price} ₽</span>
                </div>
                <p class="menu-card-description">${item.description}</p>
                <div class="menu-card-meta">
                    <span class="menu-card-category">${categoryNames[item.category] || item.category}</span>
                    <span class="menu-card-time">
                        <i class="far fa-clock"></i> ${item.cookingTime} мин
                    </span>
                </div>
                <div class="menu-card-controls">
                    <div class="quantity-controls">
                        <button type="button" class="quantity-btn minus" data-id="${item.id}" aria-label="Уменьшить количество">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity-value" id="quantity-${item.id}">${quantity}</span>
                        <button type="button" class="quantity-btn plus" data-id="${item.id}" aria-label="Увеличить количество">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <button type="button" class="add-to-cart" data-id="${item.id}">
                        <i class="fas fa-cart-plus"></i>
                        <span class="btn-text">В корзину</span>
                    </button>
                </div>
            </div>
        `;
        
        return card;
    }
    
    setupCategoryFilters() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const category = btn.dataset.category;
                this.filterByCategory(category);
            });
        });
    }
    
    filterByCategory(category) {
        this.currentCategory = category;
        
        if (category === 'all') {
            this.filteredItems = [...this.menuItems];
        } else {
            this.filteredItems = this.menuItems.filter(item => item.category === category);
        }
        
        this.updateActiveFilterButton(category);
        this.renderMenu();
        
        // Прокручиваем к меню на мобильных устройствах
        if (window.innerWidth < 768) {
            const menuSection = document.getElementById('menu');
            if (menuSection) {
                setTimeout(() => {
                    menuSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 300);
            }
        }
    }
    
    updateActiveFilterButton(category) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            if (btn.dataset.category === category) {
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
            } else {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            }
        });
    }
    
    setupSearch() {
        const searchInput = document.getElementById('menuSearch');
        const clearButton = document.getElementById('clearSearch');
        
        if (!searchInput) return;
        
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase().trim();
            
            if (clearButton) {
                clearButton.style.display = searchTerm ? 'block' : 'none';
            }
            
            if (searchTerm.length >= 2) {
                this.searchItems(searchTerm);
            } else if (searchTerm.length === 0) {
                this.filterByCategory(this.currentCategory);
            }
        });
        
        if (clearButton) {
            clearButton.addEventListener('click', () => {
                searchInput.value = '';
                clearButton.style.display = 'none';
                this.filterByCategory(this.currentCategory);
                searchInput.focus();
            });
        }
    }
    
    searchItems(searchTerm) {
        const filtered = this.menuItems.filter(item => {
            const nameMatch = item.name.toLowerCase().includes(searchTerm);
            const descMatch = item.description.toLowerCase().includes(searchTerm);
            const categoryMatch = item.category.toLowerCase().includes(searchTerm);
            return nameMatch || descMatch || categoryMatch;
        });
        
        this.filteredItems = filtered;
        this.renderMenu();
    }
    
    changeQuantity(itemId, change) {
        const currentValue = this.quantities[itemId];
        const newValue = currentValue + change;
        
        if (newValue >= 1 && newValue <= 10) {
            this.quantities[itemId] = newValue;
            const quantityElement = document.getElementById(`quantity-${itemId}`);
            if (quantityElement) {
                quantityElement.textContent = newValue;
                
                // Анимация изменения
                quantityElement.classList.add('changing');
                setTimeout(() => {
                    quantityElement.classList.remove('changing');
                }, 300);
            }
        }
    }
    
    getQuantity(itemId) {
        return this.quantities[itemId] || 1;
    }
    
    resetQuantity(itemId) {
        this.quantities[itemId] = 1;
        const quantityElement = document.getElementById(`quantity-${itemId}`);
        if (quantityElement) {
            quantityElement.textContent = 1;
        }
    }
    
    setupEventListeners() {
        // Делегирование событий для кнопок в карточках
        document.addEventListener('click', (e) => {
            const target = e.target;
            const card = target.closest('.menu-card');
            
            if (!card) return;
            
            const itemId = parseInt(card.dataset.id);
            
            // Кнопки изменения количества
            if (target.closest('.quantity-btn')) {
                const isPlus = target.closest('.plus');
                const isMinus = target.closest('.minus');
                
                if (isPlus) {
                    this.changeQuantity(itemId, 1);
                } else if (isMinus) {
                    this.changeQuantity(itemId, -1);
                }
            }
            
            // Кнопка добавления в корзину
            if (target.closest('.add-to-cart')) {
                this.addToCart(itemId);
            }
        });
        
        // Обработка клавиш для управления количеством
        document.addEventListener('keydown', (e) => {
            if (e.target.classList.contains('quantity-value')) {
                const itemId = parseInt(e.target.id.replace('quantity-', ''));
                
                if (e.key === 'ArrowUp' || e.key === '+') {
                    e.preventDefault();
                    this.changeQuantity(itemId, 1);
                } else if (e.key === 'ArrowDown' || e.key === '-') {
                    e.preventDefault();
                    this.changeQuantity(itemId, -1);
                }
            }
        });
    }
    
    addToCart(itemId) {
        const item = this.menuItems.find(item => item.id === itemId);
        const quantity = this.getQuantity(itemId);
        
        if (item && quantity > 0) {
            // Создаем событие для добавления в корзину
            const event = new CustomEvent('addToCart', {
                detail: { 
                    item: { 
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        cookingTime: item.cookingTime,
                        image: item.image
                    }, 
                    quantity 
                },
                bubbles: true
            });
            
            document.dispatchEvent(event);
            
            // Визуальная обратная связь
            this.showAddToCartFeedback(itemId);
            
            // Сброс количества
            this.resetQuantity(itemId);
        }
    }
    
    showAddToCartFeedback(itemId) {
        const card = document.querySelector(`.menu-card[data-id="${itemId}"]`);
        const addButton = card?.querySelector('.add-to-cart');
        
        if (!addButton) return;
        
        const originalHTML = addButton.innerHTML;
        const originalBg = addButton.style.backgroundColor;
        
        // Меняем текст и цвет кнопки
        addButton.innerHTML = '<i class="fas fa-check"></i> <span class="btn-text">Добавлено!</span>';
        addButton.style.backgroundColor = '#4CAF50';
        addButton.disabled = true;
        
        // Анимация
        addButton.classList.add('success');
        
        // Возвращаем исходное состояние через 1.5 секунды
        setTimeout(() => {
            addButton.innerHTML = originalHTML;
            addButton.style.backgroundColor = originalBg;
            addButton.disabled = false;
            addButton.classList.remove('success');
        }, 1500);
        
        // Создаем анимацию "летящего" товара
        this.createFlyingItemAnimation(itemId, card);
    }
    
    createFlyingItemAnimation(itemId, card) {
        const cartButton = document.getElementById('cartToggle');
        if (!cartButton) return;
        
        const cardRect = card.getBoundingClientRect();
        const cartRect = cartButton.getBoundingClientRect();
        
        // Создаем элемент для анимации
        const flyingItem = document.createElement('div');
        flyingItem.className = 'flying-item-animation';
        flyingItem.innerHTML = '<i class="fas fa-utensils"></i>';
        
        // Начальная позиция (центр карточки)
        const startX = cardRect.left + cardRect.width / 2;
        const startY = cardRect.top + cardRect.height / 2;
        
        // Конечная позиция (центр кнопки корзины)
        const endX = cartRect.left + cartRect.width / 2;
        const endY = cartRect.top + cartRect.height / 2;
        
        // Стили для анимации
        flyingItem.style.cssText = `
            position: fixed;
            left: ${startX}px;
            top: ${startY}px;
            width: 30px;
            height: 30px;
            background-color: var(--primary-color);
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            pointer-events: none;
            transform: translate(-50%, -50%);
            transition: all 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            opacity: 0.9;
        `;
        
        document.body.appendChild(flyingItem);
        
        // Запускаем анимацию
        requestAnimationFrame(() => {
            flyingItem.style.left = `${endX}px`;
            flyingItem.style.top = `${endY}px`;
            flyingItem.style.transform = 'translate(-50%, -50%) scale(0.3)';
            flyingItem.style.opacity = '0.3';
        });
        
        // Удаляем элемент после анимации
        setTimeout(() => {
            if (flyingItem.parentNode) {
                document.body.removeChild(flyingItem);
            }
        }, 800);
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    if (typeof menuItems !== 'undefined' && menuItems.length > 0) {
        window.menuManager = new MenuManager(menuItems);
        console.log('Меню загружено:', menuItems.length, 'позиций');
        
        // Загружаем изображения сразу
        setTimeout(() => {
            document.querySelectorAll('.lazy-img').forEach(img => {
                const src = img.getAttribute('data-src');
                if (src) {
                    img.src = src;
                }
            });
        }, 100);
    } else {
        console.error('Данные меню не загружены или пусты');
    }
});
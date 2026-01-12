// Демо-версия модуля оформления заказа

class OrderManager {
    constructor(cartManager) {
        this.cartManager = cartManager;
        this.setupCheckoutButton();
    }
    
    setupCheckoutButton() {
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                this.showOrderModal();
            });
        }
    }
    
    showOrderModal() {
        if (this.cartManager.cart.length === 0) {
            alert('Корзина пуста. Добавьте товары перед оформлением заказа.');
            return;
        }
        
        const orderItems = this.cartManager.cart.map(item => 
            `${item.name} × ${item.quantity} = ${item.price * item.quantity} ₽`
        ).join('\n');
        
        const totalPrice = this.cartManager.calculateTotalPrice();
        const cookingTime = this.cartManager.calculateTotalCookingTime();
        
        const modalHTML = `
            <div class="order-modal-overlay">
                <div class="order-modal">
                    <div class="order-modal-header">
                        <h3>Оформление заказа</h3>
                        <button class="close-order-modal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="order-modal-body">
                        <div class="order-summary">
                            <h4>Ваш заказ:</h4>
                            <div class="order-items-list">
                                ${this.cartManager.cart.map(item => `
                                    <div class="order-item-row">
                                        <span>${item.name} × ${item.quantity}</span>
                                        <span>${item.price * item.quantity} ₽</span>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="order-total-row">
                                <span>Итого:</span>
                                <span>${totalPrice} ₽</span>
                            </div>
                            <div class="order-time">
                                <i class="far fa-clock"></i>
                                Время приготовления: ${cookingTime} мин
                            </div>
                        </div>
                        
                        <form class="order-form">
                            <div class="form-group">
                                <label for="customerName">Имя *</label>
                                <input type="text" id="customerName" required placeholder="Ваше имя">
                            </div>
                            <div class="form-group">
                                <label for="customerPhone">Телефон *</label>
                                <input type="tel" id="customerPhone" required placeholder="+7 (XXX) XXX-XX-XX">
                            </div>
                            <div class="form-group">
                                <label for="deliveryAddress">Адрес доставки *</label>
                                <input type="text" id="deliveryAddress" required placeholder="Улица, дом, квартира">
                            </div>
                            <div class="form-group">
                                <label for="orderComment">Комментарий к заказу</label>
                                <textarea id="orderComment" rows="3" placeholder="Особые пожелания, аллергии и т.д."></textarea>
                            </div>
                        </form>
                    </div>
                    <div class="order-modal-footer">
                        <button class="btn btn-secondary cancel-order">Отмена</button>
                        <button class="btn btn-primary submit-order">Подтвердить заказ</button>
                    </div>
                </div>
            </div>
        `;
        
        // Добавляем модальное окно в DOM
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        // Настраиваем обработчики событий
        this.setupOrderModalHandlers();
    }
    
    setupOrderModalHandlers() {
        const modalOverlay = document.querySelector('.order-modal-overlay');
        const closeBtn = document.querySelector('.close-order-modal');
        const cancelBtn = document.querySelector('.cancel-order');
        const submitBtn = document.querySelector('.submit-order');
        const orderForm = document.querySelector('.order-form');
        
        // Закрытие модального окна
        const closeModal = () => {
            if (modalOverlay && modalOverlay.parentNode) {
                modalOverlay.parentNode.removeChild(modalOverlay);
            }
        };
        
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
        
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    closeModal();
                }
            });
        }
        
        // Обработка отправки формы
        if (submitBtn && orderForm) {
            submitBtn.addEventListener('click', (e) => {
                e.preventDefault();
                
                const name = document.getElementById('customerName').value.trim();
                const phone = document.getElementById('customerPhone').value.trim();
                const address = document.getElementById('deliveryAddress').value.trim();
                
                if (!name || !phone || !address) {
                    alert('Пожалуйста, заполните все обязательные поля (отмечены *)');
                    return;
                }
                
                // Имитация отправки заказа
                this.processOrder(name, phone, address);
                closeModal();
            });
        }
        
        // Закрытие по ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalOverlay) {
                closeModal();
            }
        });
    }
    
    processOrder(name, phone, address) {
        const orderData = {
            customer: { name, phone, address },
            items: [...this.cartManager.cart],
            total: this.cartManager.calculateTotalPrice(),
            time: this.cartManager.calculateTotalCookingTime(),
            date: new Date().toLocaleString('ru-RU'),
            id: 'ORD-' + Date.now().toString().slice(-6)
        };
        
        // Сохраняем заказ в localStorage
        this.saveOrder(orderData);
        
        // Очищаем корзину
        this.cartManager.clearCart();
        
        // Показываем подтверждение
        this.showConfirmation(orderData);
    }
    
    saveOrder(order) {
        try {
            const orders = JSON.parse(localStorage.getItem('restaurantOrders') || '[]');
            orders.push(order);
            localStorage.setItem('restaurantOrders', JSON.stringify(orders));
        } catch (error) {
            console.error('Ошибка сохранения заказа:', error);
        }
    }
    
    showConfirmation(order) {
        const confirmationHTML = `
            <div class="confirmation-overlay">
                <div class="confirmation-modal">
                    <div class="confirmation-icon">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <h3>Заказ оформлен!</h3>
                    <p>Номер вашего заказа: <strong>${order.id}</strong></p>
                    <p>Сумма заказа: <strong>${order.total} ₽</strong></p>
                    <p>Время приготовления: <strong>${order.time} мин</strong></p>
                    <p>Доставка по адресу: ${order.customer.address}</p>
                    <p>Мы свяжемся с вами в ближайшее время для подтверждения.</p>
                    <button class="btn btn-primary close-confirmation">Понятно</button>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', confirmationHTML);
        
        const closeBtn = document.querySelector('.close-confirmation');
        const overlay = document.querySelector('.confirmation-overlay');
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                if (overlay && overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
            });
        }
        
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay && overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
            });
        }
        
        // Автоматическое закрытие через 10 секунд
        setTimeout(() => {
            if (overlay && overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
        }, 10000);
    }
}

// Инициализация после загрузки страницы
document.addEventListener('DOMContentLoaded', () => {
    // Ждем инициализации корзины
    setTimeout(() => {
        if (window.cartManager) {
            window.orderManager = new OrderManager(window.cartManager);
        }
    }, 1000);
});
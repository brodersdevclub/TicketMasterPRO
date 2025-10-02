/* =============================================
   MÓDULO DE CARRITO - TICKETMASTER PRO
   ============================================= */

class CartModule {
    constructor() {
        this.items = [];
        this.cartModal = null;
        this.init();
    }

    // Inicializar módulo
    init() {
        this.loadCartItems();
        this.createCartModal();
        this.attachEventListeners();
        this.updateCartUI();
    }

    // Cargar items del carrito
    loadCartItems() {
        this.items = cartStorage.getItems();
    }

    // Guardar items del carrito
    saveCartItems() {
        cartStorage.save(this.items);
    }

    // Crear modal del carrito
    createCartModal() {
        const modalHTML = `
            <div id="cartModal" class="modal">
                <div class="modal-content large">
                    <div class="modal-header">
                        <h2 class="modal-title">
                            <i class="fas fa-shopping-cart"></i>
                            Carrito de Compras
                        </h2>
                        <button class="modal-close" data-modal="cartModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div id="cartItems" class="cart-items">
                            <!-- Items del carrito se cargarán aquí -->
                        </div>
                        <div id="cartSummary" class="cart-summary" style="display: none;">
                            <div class="summary-row">
                                <span>Subtotal:</span>
                                <span id="cartSubtotal">$0.00</span>
                            </div>
                            <div class="summary-row">
                                <span>Comisión de servicio (10%):</span>
                                <span id="cartFee">$0.00</span>
                            </div>
                            <div class="summary-row total">
                                <span><strong>Total:</strong></span>
                                <span id="cartTotal"><strong>$0.00</strong></span>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer" id="cartFooter">
                        <button id="clearCartBtn" class="btn btn-danger">
                            <i class="fas fa-trash"></i>
                            Vaciar Carrito
                        </button>
                        <button id="checkoutBtn" class="btn btn-primary">
                            <i class="fas fa-credit-card"></i>
                            Proceder al Pago
                        </button>
                    </div>
                </div>
            </div>
        `;

        const modalContainer = document.getElementById('modalContainer');
        modalContainer.insertAdjacentHTML('beforeend', modalHTML);
        this.cartModal = document.getElementById('cartModal');
    }

    // Adjuntar event listeners
    attachEventListeners() {
        // Botón del carrito en header
        const cartBtn = document.getElementById('cartBtn');
        if (cartBtn) {
            cartBtn.addEventListener('click', () => this.showCartModal());
        }

        // Botón vaciar carrito
        const clearCartBtn = document.getElementById('clearCartBtn');
        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', () => this.clearCart());
        }

        // Botón proceder al pago
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.proceedToCheckout());
        }

        // Escuchar eventos de actualización del carrito
        document.addEventListener(CUSTOM_EVENTS.CART_UPDATE, () => {
            this.loadCartItems();
            this.updateCartUI();
        });
    }

    // Mostrar modal del carrito
    showCartModal() {
        this.updateCartItems();
        this.cartModal.style.display = 'block';
    }

    // Actualizar UI del carrito
    updateCartUI() {
        const cartCount = document.getElementById('cartCount');
        const totalQuantity = this.getTotalQuantity();
        
        if (cartCount) {
            cartCount.textContent = totalQuantity;
            
            // Animación cuando se actualiza el contador
            if (totalQuantity > 0) {
                cartCount.classList.add('bounce');
                setTimeout(() => {
                    cartCount.classList.remove('bounce');
                }, 500);
            }
        }

        // Actualizar badge del carrito
        const cartBtn = document.getElementById('cartBtn');
        if (cartBtn) {
            if (totalQuantity > 0) {
                cartBtn.classList.add('has-items');
            } else {
                cartBtn.classList.remove('has-items');
            }
        }
    }

    // Actualizar items del carrito en el modal
    updateCartItems() {
        const cartItemsContainer = document.getElementById('cartItems');
        const cartSummary = document.getElementById('cartSummary');
        const cartFooter = document.getElementById('cartFooter');

        if (this.items.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>Tu carrito está vacío</h3>
                    <p>Agrega algunos eventos para comenzar tu compra</p>
                    <button class="btn btn-primary" data-modal="cartModal">
                        <i class="fas fa-calendar-alt"></i>
                        Ver Eventos
                    </button>
                </div>
            `;
            cartSummary.style.display = 'none';
            cartFooter.style.display = 'none';
            return;
        }

        // Mostrar items
        cartItemsContainer.innerHTML = this.items.map(item => `
            <div class="cart-item" data-cart-id="${item.id}">
                <div class="cart-item-image">
                    <img src="${item.eventImage}" alt="${item.eventName}" 
                         style="width: 60px; height: 40px; object-fit: cover; border-radius: 4px;">
                </div>
                <div class="cart-item-info">
                    <h4 class="cart-item-title">${Utils.escapeHtml(item.eventName)}</h4>
                    <div class="cart-item-details">
                        <p><strong>${Utils.escapeHtml(item.eventArtist)}</strong></p>
                        <p><i class="fas fa-calendar"></i> ${Utils.formatDate(item.eventDate)} - ${Utils.formatTime(item.eventTime)}</p>
                        <p><i class="fas fa-map-marker-alt"></i> ${Utils.escapeHtml(item.eventVenue)}, ${Utils.escapeHtml(item.eventCity)}</p>
                        <p><i class="fas fa-ticket-alt"></i> ${Utils.escapeHtml(item.zoneName)}</p>
                    </div>
                </div>
                <div class="cart-item-quantity">
                    <div class="quantity-controls">
                        <button class="btn btn-secondary btn-icon quantity-btn" data-action="decrease" data-item-id="${item.id}">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity-display">${item.quantity}</span>
                        <button class="btn btn-secondary btn-icon quantity-btn" data-action="increase" data-item-id="${item.id}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="item-price">
                        ${Utils.formatCurrency(item.price)} c/u
                    </div>
                </div>
                <div class="cart-item-total">
                    <div class="item-total-price">
                        ${Utils.formatCurrency(item.total)}
                    </div>
                    <button class="btn btn-danger btn-icon remove-item-btn" data-item-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        // Calcular totales
        const subtotal = this.getSubtotal();
        const fee = this.getServiceFee();
        const total = this.getTotal();

        // Actualizar resumen
        document.getElementById('cartSubtotal').textContent = Utils.formatCurrency(subtotal);
        document.getElementById('cartFee').textContent = Utils.formatCurrency(fee);
        document.getElementById('cartTotal').textContent = Utils.formatCurrency(total);

        cartSummary.style.display = 'block';
        cartFooter.style.display = 'flex';

        // Adjuntar listeners a los botones de items
        this.attachItemListeners();
    }

    // Adjuntar listeners a botones de items
    attachItemListeners() {
        // Botones de cantidad
        document.querySelectorAll('.quantity-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const itemId = e.target.closest('.quantity-btn').dataset.itemId;
                const action = e.target.closest('.quantity-btn').dataset.action;
                
                if (action === 'increase') {
                    this.increaseQuantity(itemId);
                } else if (action === 'decrease') {
                    this.decreaseQuantity(itemId);
                }
            });
        });

        // Botones de eliminar
        document.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const itemId = e.target.closest('.remove-item-btn').dataset.itemId;
                this.removeItem(itemId);
            });
        });
    }

    // Agregar item al carrito
    addItem(item) {
        // Verificar si ya existe un item similar
        const existingItem = this.items.find(cartItem => 
            cartItem.eventId === item.eventId && 
            cartItem.zoneIndex === item.zoneIndex
        );

        if (existingItem) {
            // Actualizar cantidad del item existente
            existingItem.quantity += item.quantity;
            existingItem.total = existingItem.price * existingItem.quantity;
        } else {
            // Agregar nuevo item
            this.items.push(item);
        }

        this.saveCartItems();
        this.updateCartUI();
        
        // Emitir evento
        document.dispatchEvent(new CustomEvent(CUSTOM_EVENTS.CART_UPDATE, {
            detail: { action: 'add', item }
        }));
    }

    // Remover item del carrito
    removeItem(itemId) {
        const itemIndex = this.items.findIndex(item => item.id === itemId);
        if (itemIndex === -1) return;

        const item = this.items[itemIndex];

        // Confirmar eliminación
        notifications.confirm(
            `¿Eliminar "${item.eventName} - ${item.zoneName}" del carrito?`,
            { title: 'Confirmar Eliminación' }
        ).then((confirmed) => {
            if (confirmed) {
                // Restaurar stock del evento
                this.restoreEventStock(item);

                // Eliminar del carrito
                this.items.splice(itemIndex, 1);
                this.saveCartItems();
                this.updateCartItems();
                this.updateCartUI();

                notifications.success(MESSAGES.SUCCESS.CART_REMOVED);

                // Emitir evento
                document.dispatchEvent(new CustomEvent(CUSTOM_EVENTS.CART_UPDATE, {
                    detail: { action: 'remove', item }
                }));

                // Re-renderizar eventos para actualizar stock
                if (window.eventsModule) {
                    window.eventsModule.renderEvents();
                }
            }
        });
    }

    // Aumentar cantidad de item
    increaseQuantity(itemId) {
        const item = this.items.find(item => item.id === itemId);
        if (!item) return;

        // Verificar stock disponible
        const event = eventsModule.getEventById(item.eventId);
        if (!event) return;

        const zone = event.zones[item.zoneIndex];
        if (zone.stock > 0) {
            item.quantity += 1;
            item.total = item.price * item.quantity;
            
            // Reducir stock
            zone.stock -= 1;
            eventsModule.saveEvents();

            this.saveCartItems();
            this.updateCartItems();
            this.updateCartUI();

            // Emitir evento
            document.dispatchEvent(new CustomEvent(CUSTOM_EVENTS.CART_UPDATE, {
                detail: { action: 'increase', item }
            }));
        } else {
            notifications.warning('No hay más stock disponible para esta zona');
        }
    }

    // Disminuir cantidad de item
    decreaseQuantity(itemId) {
        const item = this.items.find(item => item.id === itemId);
        if (!item) return;

        if (item.quantity > 1) {
            item.quantity -= 1;
            item.total = item.price * item.quantity;

            // Restaurar stock
            const event = eventsModule.getEventById(item.eventId);
            if (event) {
                event.zones[item.zoneIndex].stock += 1;
                eventsModule.saveEvents();
            }

            this.saveCartItems();
            this.updateCartItems();
            this.updateCartUI();

            // Emitir evento
            document.dispatchEvent(new CustomEvent(CUSTOM_EVENTS.CART_UPDATE, {
                detail: { action: 'decrease', item }
            }));
        } else {
            // Si la cantidad es 1, eliminar el item
            this.removeItem(itemId);
        }
    }

    // Restaurar stock del evento
    restoreEventStock(item) {
        const event = eventsModule.getEventById(item.eventId);
        if (event && event.zones[item.zoneIndex]) {
            event.zones[item.zoneIndex].stock += item.quantity;
            eventsModule.saveEvents();
        }
    }

    // Vaciar carrito
    clearCart() {
        if (this.items.length === 0) return;

        notifications.confirm(
            '¿Está seguro de vaciar todo el carrito?',
            { title: 'Confirmar Vaciado' }
        ).then((confirmed) => {
            if (confirmed) {
                // Restaurar stock de todos los items
                this.items.forEach(item => {
                    this.restoreEventStock(item);
                });

                // Limpiar carrito
                this.items = [];
                this.saveCartItems();
                this.updateCartItems();
                this.updateCartUI();

                notifications.success('Carrito vaciado correctamente');

                // Emitir evento
                document.dispatchEvent(new CustomEvent(CUSTOM_EVENTS.CART_UPDATE, {
                    detail: { action: 'clear' }
                }));

                // Re-renderizar eventos
                if (window.eventsModule) {
                    window.eventsModule.renderEvents();
                }
            }
        });
    }

    // Proceder al checkout
    proceedToCheckout() {
        if (this.items.length === 0) {
            notifications.warning('El carrito está vacío');
            return;
        }

        // Cerrar modal del carrito
        this.cartModal.style.display = 'none';

        // Abrir modal de pago
        if (window.paymentModule) {
            window.paymentModule.showPaymentModal();
        } else {
            notifications.error('Módulo de pago no disponible');
        }
    }

    // Obtener subtotal
    getSubtotal() {
        return this.items.reduce((total, item) => total + item.total, 0);
    }

    // Obtener comisión de servicio
    getServiceFee() {
        return this.getSubtotal() * APP_CONFIG.payment.serviceFeePercentage;
    }

    // Obtener total
    getTotal() {
        return this.getSubtotal() + this.getServiceFee();
    }

    // Obtener cantidad total de items
    getTotalQuantity() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    // Verificar si el carrito está vacío
    isEmpty() {
        return this.items.length === 0;
    }

    // Obtener items del carrito
    getItems() {
        return [...this.items]; // Retornar copia para evitar mutaciones
    }

    // Obtener item por ID
    getItemById(itemId) {
        return this.items.find(item => item.id === itemId);
    }

    // Validar items del carrito (verificar stock disponible)
    validateItems() {
        const invalidItems = [];

        this.items.forEach(item => {
            const event = eventsModule.getEventById(item.eventId);
            if (!event) {
                invalidItems.push({
                    item,
                    reason: 'Evento no encontrado'
                });
                return;
            }

            const zone = event.zones[item.zoneIndex];
            if (!zone) {
                invalidItems.push({
                    item,
                    reason: 'Zona no encontrada'
                });
                return;
            }

            if (zone.stock < item.quantity) {
                invalidItems.push({
                    item,
                    reason: `Stock insuficiente (disponible: ${zone.stock})`
                });
            }
        });

        return {
            isValid: invalidItems.length === 0,
            invalidItems
        };
    }

    // Limpiar items inválidos
    cleanInvalidItems() {
        const validation = this.validateItems();
        
        if (!validation.isValid) {
            validation.invalidItems.forEach(({ item, reason }) => {
                notifications.warning(`Eliminando "${item.eventName} - ${item.zoneName}": ${reason}`);
                this.items = this.items.filter(cartItem => cartItem.id !== item.id);
            });

            this.saveCartItems();
            this.updateCartItems();
            this.updateCartUI();

            return validation.invalidItems.length;
        }

        return 0;
    }

    // Obtener resumen del carrito
    getSummary() {
        return {
            items: this.getItems(),
            subtotal: this.getSubtotal(),
            serviceFee: this.getServiceFee(),
            total: this.getTotal(),
            totalQuantity: this.getTotalQuantity(),
            isEmpty: this.isEmpty()
        };
    }

    // Cerrar modal
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }
}

// Crear instancia global
const cartModule = new CartModule();

// Exportar para uso global
window.cartModule = cartModule;

// Agregar estilos CSS específicos para el carrito
const cartStyles = `
    .cart-items {
        max-height: 400px;
        overflow-y: auto;
        margin-bottom: 2rem;
    }

    .cart-item {
        display: grid;
        grid-template-columns: auto 1fr auto auto;
        gap: 1rem;
        align-items: center;
        padding: 1rem;
        border-bottom: 1px solid var(--border-color);
        transition: background-color 0.2s;
    }

    .cart-item:hover {
        background-color: var(--light-color);
    }

    .cart-item:last-child {
        border-bottom: none;
    }

    .cart-item-info h4 {
        margin: 0 0 0.5rem 0;
        color: var(--dark-color);
        font-size: 1rem;
    }

    .cart-item-details {
        font-size: 0.8rem;
        color: #666;
    }

    .cart-item-details p {
        margin: 0.2rem 0;
    }

    .cart-item-quantity {
        text-align: center;
    }

    .quantity-controls {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
    }

    .quantity-display {
        font-weight: 600;
        min-width: 30px;
        text-align: center;
    }

    .item-price {
        font-size: 0.8rem;
        color: #666;
    }

    .cart-item-total {
        text-align: right;
    }

    .item-total-price {
        font-weight: 700;
        color: var(--primary-color);
        font-size: 1.1rem;
        margin-bottom: 0.5rem;
    }

    .cart-summary {
        border-top: 2px solid var(--border-color);
        padding-top: 1rem;
        background: var(--light-color);
        border-radius: var(--border-radius-small);
        padding: 1rem;
    }

    .summary-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 0.5rem;
        font-size: 0.9rem;
    }

    .summary-row.total {
        font-size: 1.2rem;
        color: var(--primary-color);
        border-top: 1px solid var(--border-color);
        padding-top: 0.5rem;
        margin-top: 1rem;
    }

    .cart-btn.has-items {
        animation: pulse 2s infinite;
    }

    @media (max-width: 768px) {
        .cart-item {
            grid-template-columns: 1fr;
            gap: 0.5rem;
            text-align: center;
        }

        .cart-item-info {
            order: 1;
        }

        .cart-item-quantity {
            order: 2;
        }

        .cart-item-total {
            order: 3;
            text-align: center;
        }
    }
`;

// Agregar estilos al documento
const styleSheet = document.createElement('style');
styleSheet.textContent = cartStyles;
document.head.appendChild(styleSheet);

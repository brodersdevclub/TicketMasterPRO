// =============================================
// TICKETMASTER PRO - SISTEMA COMPLETO
// =============================================

// Variables globales
let currentUser = null;
let events = [];
let cart = [];
let currentEvent = null;

// Elementos del DOM
const elements = {
    // Modales
    loginModal: document.getElementById('loginModal'),
    eventModal: document.getElementById('eventModal'),
    buyModal: document.getElementById('buyModal'),
    cartModal: document.getElementById('cartModal'),
    paymentModal: document.getElementById('paymentModal'),
    processingModal: document.getElementById('processingModal'),
    confirmationModal: document.getElementById('confirmationModal'),
    
    // Navegación
    loginBtn: document.getElementById('loginBtn'),
    logoutBtn: document.getElementById('logoutBtn'),
    cartBtn: document.getElementById('cartBtn'),
    cartCount: document.getElementById('cartCount'),
    userInfo: document.getElementById('userInfo'),
    userName: document.getElementById('userName'),
    
    // Admin
    adminPanel: document.getElementById('adminPanel'),
    addEventBtn: document.getElementById('addEventBtn'),
    
    // Eventos
    eventsGrid: document.getElementById('eventsGrid'),
    searchEvents: document.getElementById('searchEvents'),
    filterCategory: document.getElementById('filterCategory'),
    
    // Formularios
    loginForm: document.getElementById('loginForm'),
    eventForm: document.getElementById('eventForm'),
    
    // Carrito
    cartItems: document.getElementById('cartItems'),
    cartSummary: document.getElementById('cartSummary'),
    cartSubtotal: document.getElementById('cartSubtotal'),
    cartFee: document.getElementById('cartFee'),
    cartTotal: document.getElementById('cartTotal'),
    
    // Pago
    paymentTotal: document.getElementById('paymentTotal'),
    processPaymentBtn: document.getElementById('processPaymentBtn'),
    cardNumber: document.getElementById('cardNumber'),
    cardType: document.getElementById('cardType'),
    cardExpiry: document.getElementById('cardExpiry'),
    cardCVV: document.getElementById('cardCVV'),
    
    // Confirmación
    confirmationDetails: document.getElementById('confirmationDetails'),
    downloadTicketBtn: document.getElementById('downloadTicketBtn')
};

// =============================================
// SISTEMA DE AUTENTICACIÓN
// =============================================

class AuthSystem {
    static login(username, password) {
        // Credenciales de administrador
        if (username === 'admin' && password === 'admin123') {
            currentUser = {
                username: 'admin',
                role: 'admin',
                name: 'Administrador'
            };
            this.updateUI();
            this.closeModal('loginModal');
            this.showNotification('¡Bienvenido Administrador!', 'success');
            return true;
        }
        return false;
    }
    
    static logout() {
        currentUser = null;
        this.updateUI();
        this.showNotification('Sesión cerrada correctamente', 'info');
    }
    
    static updateUI() {
        if (currentUser && currentUser.role === 'admin') {
            elements.loginBtn.style.display = 'none';
            elements.userInfo.style.display = 'flex';
            elements.userName.textContent = currentUser.name;
            elements.adminPanel.style.display = 'block';
        } else {
            elements.loginBtn.style.display = 'block';
            elements.userInfo.style.display = 'none';
            elements.adminPanel.style.display = 'none';
        }
    }
    
    static showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            ${message}
        `;
        
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3',
            color: 'white',
            padding: '1rem 1.5rem',
            borderRadius: '8px',
            zIndex: '10000',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
            animation: 'slideInRight 0.3s ease-out'
        });
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease-in';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
    
    static closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }
}

// =============================================
// GESTIÓN DE EVENTOS (CRUD)
// =============================================

class EventManager {
    static loadEvents() {
        const stored = localStorage.getItem('ticketmaster_events');
        events = stored ? JSON.parse(stored) : this.getDefaultEvents();
        this.saveEvents();
        this.renderEvents();
    }
    
    static saveEvents() {
        localStorage.setItem('ticketmaster_events', JSON.stringify(events));
    }
    
    static getDefaultEvents() {
        return [
            {
                id: 'event1',
                name: 'Rock en el Estadio',
                artist: 'Los Rockeros',
                date: '2024-12-15',
                time: '20:00',
                venue: 'Estadio Nacional',
                city: 'Lima',
                image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400',
                description: 'El concierto de rock más esperado del año',
                category: 'concierto',
                zones: [
                    { name: 'General', price: 80, stock: 500 },
                    { name: 'VIP', price: 150, stock: 100 },
                    { name: 'Palco', price: 250, stock: 50 }
                ]
            },
            {
                id: 'event2',
                name: 'Noche de Jazz',
                artist: 'Jazz Ensemble',
                date: '2024-11-20',
                time: '19:30',
                venue: 'Teatro Municipal',
                city: 'Lima',
                image: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=400',
                description: 'Una velada íntima con los mejores del jazz',
                category: 'concierto',
                zones: [
                    { name: 'Platea', price: 120, stock: 200 },
                    { name: 'Balcón', price: 90, stock: 150 }
                ]
            }
        ];
    }
    
    static renderEvents() {
        const grid = elements.eventsGrid;
        const searchTerm = elements.searchEvents.value.toLowerCase();
        const categoryFilter = elements.filterCategory.value;
        
        let filteredEvents = events.filter(event => {
            const matchesSearch = event.name.toLowerCase().includes(searchTerm) ||
                                event.artist.toLowerCase().includes(searchTerm) ||
                                event.city.toLowerCase().includes(searchTerm);
            const matchesCategory = !categoryFilter || event.category === categoryFilter;
            return matchesSearch && matchesCategory;
        });
        
        if (filteredEvents.length === 0) {
            grid.innerHTML = `
                <div class="no-events">
                    <i class="fas fa-calendar-times"></i>
                    <p>No hay eventos disponibles</p>
                </div>
            `;
            return;
        }
        
        grid.innerHTML = filteredEvents.map(event => {
            const minPrice = Math.min(...event.zones.map(z => z.price));
            const totalStock = event.zones.reduce((sum, z) => sum + z.stock, 0);
            
            return `
                <div class="event-card fade-in" data-event-id="${event.id}">
                    <img src="${event.image}" alt="${event.name}" class="event-image" 
                         onerror="this.src='https://via.placeholder.com/400x200?text=Evento'">
                    <div class="event-content">
                        <h3 class="event-title">${event.name}</h3>
                        <p class="event-artist">${event.artist}</p>
                        <div class="event-details">
                            <div class="event-detail">
                                <i class="fas fa-calendar"></i>
                                <span>${this.formatDate(event.date)} - ${event.time}</span>
                            </div>
                            <div class="event-detail">
                                <i class="fas fa-map-marker-alt"></i>
                                <span>${event.venue}, ${event.city}</span>
                            </div>
                            <div class="event-detail">
                                <i class="fas fa-ticket-alt"></i>
                                <span>${totalStock > 0 ? `${totalStock} entradas disponibles` : 'Agotado'}</span>
                            </div>
                        </div>
                        <div class="event-price">Desde $${minPrice}</div>
                        <div class="event-actions">
                            <button class="primary-btn buy-event-btn" data-event-id="${event.id}" ${totalStock === 0 ? 'disabled' : ''}>
                                <i class="fas fa-ticket-alt"></i> 
                                ${totalStock > 0 ? 'Comprar' : 'Agotado'}
                            </button>
                            ${currentUser && currentUser.role === 'admin' ? `
                                <button class="secondary-btn edit-event-btn" data-event-id="${event.id}">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="secondary-btn delete-event-btn" data-event-id="${event.id}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        this.attachEventListeners();
    }
    
    static attachEventListeners() {
        document.querySelectorAll('.buy-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const eventId = e.target.closest('[data-event-id]').dataset.eventId;
                BuySystem.openBuyModal(eventId);
            });
        });
        
        document.querySelectorAll('.edit-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const eventId = e.target.closest('[data-event-id]').dataset.eventId;
                this.editEvent(eventId);
            });
        });
        
        document.querySelectorAll('.delete-event-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const eventId = e.target.closest('[data-event-id]').dataset.eventId;
                this.deleteEvent(eventId);
            });
        });
    }
    
    static formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
    
    static addEvent(eventData) {
        const newEvent = {
            id: 'event_' + Date.now(),
            ...eventData,
            zones: eventData.zones.map(zone => ({
                ...zone,
                price: parseFloat(zone.price),
                stock: parseInt(zone.stock)
            }))
        };
        
        events.push(newEvent);
        this.saveEvents();
        this.renderEvents();
        AuthSystem.showNotification('Evento agregado correctamente', 'success');
    }
    
    static editEvent(eventId) {
        const event = events.find(e => e.id === eventId);
        if (!event) return;
        
        document.getElementById('eventId').value = event.id;
        document.getElementById('eventName').value = event.name;
        document.getElementById('eventArtist').value = event.artist;
        document.getElementById('eventDate').value = event.date;
        document.getElementById('eventTime').value = event.time;
        document.getElementById('eventVenue').value = event.venue;
        document.getElementById('eventCity').value = event.city;
        document.getElementById('eventImage').value = event.image;
        document.getElementById('eventDescription').value = event.description || '';
        
        const zonesContainer = document.getElementById('zonesContainer');
        zonesContainer.innerHTML = '';
        event.zones.forEach(zone => {
            this.addZoneInput(zone.name, zone.price, zone.stock);
        });
        
        document.getElementById('modalTitle').innerHTML = '<i class="fas fa-edit"></i> Editar Evento';
        elements.eventModal.style.display = 'block';
    }
    
    static deleteEvent(eventId) {
        const event = events.find(e => e.id === eventId);
        if (!event) return;
        
        if (confirm(`¿Estás seguro de eliminar el evento "${event.name}"?`)) {
            events = events.filter(e => e.id !== eventId);
            this.saveEvents();
            this.renderEvents();
            AuthSystem.showNotification('Evento eliminado correctamente', 'success');
        }
    }
    
    static addZoneInput(name = '', price = '', stock = '') {
        const zonesContainer = document.getElementById('zonesContainer');
        const zoneDiv = document.createElement('div');
        zoneDiv.className = 'zone-item';
        zoneDiv.innerHTML = `
            <input type="text" placeholder="Nombre de la zona" value="${name}" class="zone-name" required>
            <input type="number" placeholder="Precio" value="${price}" min="1" step="0.01" class="zone-price" required>
            <input type="number" placeholder="Stock" value="${stock}" min="1" class="zone-stock" required>
            <button type="button" class="remove-zone-btn">
                <i class="fas fa-trash"></i>
            </button>
        `;
        
        zoneDiv.querySelector('.remove-zone-btn').addEventListener('click', () => {
            zoneDiv.remove();
        });
        
        zonesContainer.appendChild(zoneDiv);
    }
}

// =============================================
// SISTEMA DE COMPRAS Y CARRITO
// =============================================

class BuySystem {
    static openBuyModal(eventId) {
        currentEvent = events.find(e => e.id === eventId);
        if (!currentEvent) return;
        
        document.getElementById('buyEventInfo').innerHTML = `
            <div class="buy-event-header">
                <img src="${currentEvent.image}" alt="${currentEvent.name}" style="width: 100px; height: 60px; object-fit: cover; border-radius: 8px;">
                <div>
                    <h3>${currentEvent.name}</h3>
                    <p><strong>${currentEvent.artist}</strong></p>
                    <p><i class="fas fa-calendar"></i> ${EventManager.formatDate(currentEvent.date)} - ${currentEvent.time}</p>
                    <p><i class="fas fa-map-marker-alt"></i> ${currentEvent.venue}, ${currentEvent.city}</p>
                </div>
            </div>
        `;
        
        const buyZones = document.getElementById('buyZones');
        buyZones.innerHTML = currentEvent.zones.map((zone, index) => `
            <div class="zone-selector" data-zone-index="${index}">
                <div class="zone-info">
                    <h4>${zone.name}</h4>
                    <div class="zone-price">$${zone.price}</div>
                    <div class="zone-stock">${zone.stock > 0 ? `${zone.stock} disponibles` : 'Agotado'}</div>
                </div>
                <div class="quantity-selector">
                    <button type="button" class="quantity-btn minus" ${zone.stock === 0 ? 'disabled' : ''}>
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" class="quantity-input" value="0" min="0" max="${zone.stock}" ${zone.stock === 0 ? 'disabled' : ''}>
                    <button type="button" class="quantity-btn plus" ${zone.stock === 0 ? 'disabled' : ''}>
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
        this.attachBuyListeners();
        elements.buyModal.style.display = 'block';
    }
    
    static attachBuyListeners() {
        document.querySelectorAll('.quantity-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const zoneSelector = e.target.closest('.zone-selector');
                const input = zoneSelector.querySelector('.quantity-input');
                const isPlus = e.target.closest('.plus');
                const isMinus = e.target.closest('.minus');
                
                let value = parseInt(input.value) || 0;
                const max = parseInt(input.max);
                
                if (isPlus && value < max) {
                    input.value = value + 1;
                } else if (isMinus && value > 0) {
                    input.value = value - 1;
                }
                
                this.updateAddToCartButton();
            });
        });
        
        document.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('change', () => {
                this.updateAddToCartButton();
            });
        });
        
        document.getElementById('addToCartBtn').addEventListener('click', () => {
            this.addToCart();
        });
    }
    
    static updateAddToCartButton() {
        const quantities = document.querySelectorAll('.quantity-input');
        let hasSelection = false;
        
        quantities.forEach(input => {
            if (parseInt(input.value) > 0) {
                hasSelection = true;
            }
        });
        
        document.getElementById('addToCartBtn').disabled = !hasSelection;
    }
    
    static addToCart() {
        const quantities = document.querySelectorAll('.quantity-input');
        let addedItems = [];
        
        quantities.forEach((input, index) => {
            const quantity = parseInt(input.value);
            if (quantity > 0) {
                const zone = currentEvent.zones[index];
                const cartItem = {
                    id: `cart_${Date.now()}_${index}`,
                    eventId: currentEvent.id,
                    eventName: currentEvent.name,
                    eventArtist: currentEvent.artist,
                    eventDate: currentEvent.date,
                    eventTime: currentEvent.time,
                    eventVenue: currentEvent.venue,
                    eventCity: currentEvent.city,
                    eventImage: currentEvent.image,
                    zoneName: zone.name,
                    zoneIndex: index,
                    price: zone.price,
                    quantity: quantity,
                    total: zone.price * quantity
                };
                
                cart.push(cartItem);
                addedItems.push(`${quantity}x ${zone.name}`);
                
                currentEvent.zones[index].stock -= quantity;
            }
        });
        
        if (addedItems.length > 0) {
            CartSystem.updateCartUI();
            AuthSystem.closeModal('buyModal');
            AuthSystem.showNotification(`Agregado al carrito: ${addedItems.join(', ')}`, 'success');
            EventManager.renderEvents();
        }
    }
}

// =============================================
// SISTEMA DE CARRITO
// =============================================

class CartSystem {
    static updateCartUI() {
        const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        elements.cartCount.textContent = cartCount;
        
        if (cart.length === 0) {
            elements.cartItems.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Tu carrito está vacío</p>
                </div>
            `;
            elements.cartSummary.style.display = 'none';
            return;
        }
        
        elements.cartItems.innerHTML = cart.map(item => `
            <div class="cart-item" data-cart-id="${item.id}">
                <div class="cart-item-info">
                    <h4>${item.eventName}</h4>
                    <div class="cart-item-details">
                        <p><strong>${item.eventArtist}</strong></p>
                        <p>${item.zoneName} - ${item.quantity}x $${item.price}</p>
                        <p><i class="fas fa-calendar"></i> ${EventManager.formatDate(item.eventDate)} - ${item.eventTime}</p>
                    </div>
                </div>
                <div class="cart-item-actions">
                    <div class="cart-item-price">$${item.total.toFixed(2)}</div>
                    <button class="secondary-btn remove-cart-item" data-cart-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
        const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
        const fee = subtotal * 0.1;
        const total = subtotal + fee;
        
        elements.cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
        elements.cartFee.textContent = `$${fee.toFixed(2)}`;
        elements.cartTotal.textContent = `$${total.toFixed(2)}`;
        
        elements.cartSummary.style.display = 'block';
        
        document.querySelectorAll('.remove-cart-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cartId = e.target.dataset.cartId;
                this.removeFromCart(cartId);
            });
        });
    }
    
    static removeFromCart(cartId) {
        const itemIndex = cart.findIndex(item => item.id === cartId);
        if (itemIndex === -1) return;
        
        const item = cart[itemIndex];
        
        const event = events.find(e => e.id === item.eventId);
        if (event) {
            event.zones[item.zoneIndex].stock += item.quantity;
        }
        
        cart.splice(itemIndex, 1);
        this.updateCartUI();
        EventManager.renderEvents();
        AuthSystem.showNotification('Item eliminado del carrito', 'info');
    }
    
    static clearCart() {
        cart.forEach(item => {
            const event = events.find(e => e.id === item.eventId);
            if (event) {
                event.zones[item.zoneIndex].stock += item.quantity;
            }
        });
        
        cart = [];
        this.updateCartUI();
        EventManager.renderEvents();
    }
}

// =============================================
// SISTEMA DE PAGOS
// =============================================

class PaymentSystem {
    static openPaymentModal() {
        if (cart.length === 0) return;
        
        const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
        const fee = subtotal * 0.1;
        const total = subtotal + fee;
        
        elements.paymentTotal.textContent = `$${total.toFixed(2)}`;
        elements.paymentModal.style.display = 'block';
        
        this.attachPaymentListeners();
    }
    
    static attachPaymentListeners() {
        document.querySelectorAll('.payment-method').forEach(method => {
            method.addEventListener('click', (e) => {
                document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
                e.currentTarget.classList.add('active');
                
                const methodType = e.currentTarget.dataset.method;
                document.getElementById('cardForm').style.display = methodType === 'card' ? 'block' : 'none';
                document.getElementById('cashForm').style.display = methodType === 'cash' ? 'block' : 'none';
            });
        });
        
        elements.cardNumber.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '').replace(/\D/g, '');
            value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
            e.target.value = value;
            
            this.detectCardType(value.replace(/\s/g, ''));
        });
        
        elements.cardExpiry.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            e.target.value = value;
        });
        
        elements.cardCVV.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
        
        elements.processPaymentBtn.addEventListener('click', () => {
            this.processPayment();
        });
    }
    
    static detectCardType(number) {
        const cardType = elements.cardType;
        
        if (number.startsWith('4')) {
            cardType.innerHTML = '<i class="fab fa-cc-visa" style="color: #1a1f71;"></i>';
        } else if (number.startsWith('5') || number.startsWith('2')) {
            cardType.innerHTML = '<i class="fab fa-cc-mastercard" style="color: #eb001b;"></i>';
        } else if (number.startsWith('3')) {
            cardType.innerHTML = '<i class="fab fa-cc-amex" style="color: #006fcf;"></i>';
        } else {
            cardType.innerHTML = '';
        }
    }
    
    static validateCard() {
        const cardNumber = elements.cardNumber.value.replace(/\s/g, '');
        const cardName = document.getElementById('cardName').value.trim();
        const cardExpiry = elements.cardExpiry.value;
        const cardCVV = elements.cardCVV.value;
        
        if (cardNumber.length < 13 || cardNumber.length > 19) {
            throw new Error('Número de tarjeta inválido');
        }
        
        if (!cardName) {
            throw new Error('Nombre del titular requerido');
        }
        
        if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
            throw new Error('Fecha de vencimiento inválida (MM/AA)');
        }
        
        if (cardCVV.length < 3 || cardCVV.length > 4) {
            throw new Error('CVV inválido');
        }
        
        const [month, year] = cardExpiry.split('/').map(Number);
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;
        
        if (year < currentYear || (year === currentYear && month < currentMonth)) {
            throw new Error('Tarjeta vencida');
        }
        
        if (month < 1 || month > 12) {
            throw new Error('Mes inválido');
        }
        
        return true;
    }
    
    static processPayment() {
        try {
            const activeMethod = document.querySelector('.payment-method.active').dataset.method;
            
            if (activeMethod === 'card') {
                this.validateCard();
            } else if (activeMethod === 'cash') {
                const customerName = document.getElementById('customerName').value.trim();
                const customerEmail = document.getElementById('customerEmail').value.trim();
                const customerPhone = document.getElementById('customerPhone').value.trim();
                
                if (!customerName || !customerEmail || !customerPhone) {
                    throw new Error('Todos los campos son requeridos para pago en efectivo');
                }
                
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
                    throw new Error('Email inválido');
                }
            }
            
            AuthSystem.closeModal('paymentModal');
            elements.processingModal.style.display = 'block';
            
            setTimeout(() => {
                this.completePayment(activeMethod);
            }, 30000);
            
        } catch (error) {
            AuthSystem.showNotification(error.message, 'error');
        }
    }
    
    static completePayment(paymentMethod) {
        EventManager.saveEvents();
        
        const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
        const fee = subtotal * 0.1;
        const total = subtotal + fee;
        
        const confirmationData = {
            orderId: 'ORD' + Date.now(),
            paymentMethod: paymentMethod === 'card' ? 'Tarjeta de Crédito' : 'Pago en Efectivo',
            items: [...cart],
            subtotal,
            fee,
            total,
            date: new Date().toISOString()
        };
        
        elements.confirmationDetails.innerHTML = `
            <div class="order-summary">
                <h4>Resumen de la Orden</h4>
                <p><strong>Número de Orden:</strong> ${confirmationData.orderId}</p>
                <p><strong>Método de Pago:</strong> ${confirmationData.paymentMethod}</p>
                <p><strong>Total Pagado:</strong> $${total.toFixed(2)}</p>
                <hr>
                <h5>Entradas Compradas:</h5>
                ${cart.map(item => `
                    <div class="ticket-item">
                        <p><strong>${item.eventName}</strong></p>
                        <p>${item.eventArtist} - ${item.zoneName}</p>
                        <p>${item.quantity}x $${item.price} = $${item.total.toFixed(2)}</p>
                    </div>
                `).join('')}
            </div>
        `;
        
        elements.downloadTicketBtn.onclick = () => {
            this.generatePDF(confirmationData);
        };
        
        AuthSystem.closeModal('processingModal');
        elements.confirmationModal.style.display = 'block';
        
        cart = [];
        CartSystem.updateCartUI();
        
        AuthSystem.showNotification('¡Pago procesado exitosamente!', 'success');
    }
    
    static generatePDF(orderData) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        doc.setFont('helvetica');
        
        doc.setFontSize(20);
        doc.setTextColor(255, 51, 68);
        doc.text('TicketMaster Pro', 20, 20);
        
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text('Entrada Digital', 20, 35);
        
        doc.setFontSize(12);
        doc.text(`Orden: ${orderData.orderId}`, 20, 50);
        doc.text(`Fecha: ${new Date(orderData.date).toLocaleDateString('es-ES')}`, 20, 60);
        doc.text(`Método de Pago: ${orderData.paymentMethod}`, 20, 70);
        
        let yPosition = 90;
        
        orderData.items.forEach((item, index) => {
            if (yPosition > 250) {
                doc.addPage();
                yPosition = 20;
            }
            
            doc.setFontSize(14);
            doc.setTextColor(255, 51, 68);
            doc.text(item.eventName, 20, yPosition);
            
            doc.setFontSize(12);
            doc.setTextColor(0, 0, 0);
            doc.text(`Artista: ${item.eventArtist}`, 20, yPosition + 10);
            doc.text(`Fecha: ${EventManager.formatDate(item.eventDate)} - ${item.eventTime}`, 20, yPosition + 20);
            doc.text(`Lugar: ${item.eventVenue}, ${item.eventCity}`, 20, yPosition + 30);
            doc.text(`Zona: ${item.zoneName}`, 20, yPosition + 40);
            doc.text(`Cantidad: ${item.quantity}`, 20, yPosition + 50);
            doc.text(`Precio: $${item.total.toFixed(2)}`, 20, yPosition + 60);
            
            const qrData = JSON.stringify({
                orderId: orderData.orderId,
                eventId: item.eventId,
                eventName: item.eventName,
                zone: item.zoneName,
                quantity: item.quantity,
                price: item.total,
                date: item.eventDate,
                venue: item.eventVenue
            });
            
            const canvas = document.createElement('canvas');
            QRCode.toCanvas(canvas, qrData, { width: 100 }, (error) => {
                if (!error) {
                    const qrImage = canvas.toDataURL();
                    doc.addImage(qrImage, 'PNG', 150, yPosition, 40, 40);
                }
            });
            
            doc.line(20, yPosition + 75, 190, yPosition + 75);
            yPosition += 90;
        });
        
        doc.setFontSize(14);
        doc.setTextColor(255, 51, 68);
        doc.text(`Total Pagado: $${orderData.total.toFixed(2)}`, 20, yPosition + 10);
        
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Esta es tu entrada digital. Presenta este código QR en el evento.', 20, yPosition + 25);
        doc.text('TicketMaster Pro - Sistema de Venta de Entradas', 20, yPosition + 35);
        
        doc.save(`Entrada_${orderData.orderId}.pdf`);
        
        AuthSystem.showNotification('Entrada descargada correctamente', 'success');
    }
}

// =============================================
// INICIALIZACIÓN Y EVENT LISTENERS
// =============================================

document.addEventListener('DOMContentLoaded', function() {
    EventManager.loadEvents();
    AuthSystem.updateUI();
    
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modalId = e.target.dataset.modal;
            if (modalId) {
                AuthSystem.closeModal(modalId);
            } else {
                e.target.closest('.modal').style.display = 'none';
            }
        });
    });
    
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    elements.loginBtn.addEventListener('click', () => {
        elements.loginModal.style.display = 'block';
    });
    
    elements.loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        if (AuthSystem.login(username, password)) {
            elements.loginForm.reset();
        } else {
            AuthSystem.showNotification('Credenciales incorrectas', 'error');
        }
    });
    
    elements.logoutBtn.addEventListener('click', () => {
        AuthSystem.logout();
    });
    
    elements.addEventBtn.addEventListener('click', () => {
        document.getElementById('modalTitle').innerHTML = '<i class="fas fa-calendar-plus"></i> Agregar Evento';
        elements.eventForm.reset();
        document.getElementById('eventId').value = '';
        document.getElementById('zonesContainer').innerHTML = '';
        EventManager.addZoneInput('General', '50', '100');
        EventManager.addZoneInput('VIP', '120', '50');
        elements.eventModal.style.display = 'block';
    });
    
    document.getElementById('addZoneBtn').addEventListener('click', () => {
        EventManager.addZoneInput();
    });
    
    elements.eventForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const eventId = document.getElementById('eventId').value;
        const zones = [];
        
        document.querySelectorAll('.zone-item').forEach(zoneItem => {
            const name = zoneItem.querySelector('.zone-name').value.trim();
            const price = parseFloat(zoneItem.querySelector('.zone-price').value);
            const stock = parseInt(zoneItem.querySelector('.zone-stock').value);
            
            if (name && price > 0 && stock > 0) {
                zones.push({ name, price, stock });
            }
        });
        
        if (zones.length === 0) {
            AuthSystem.showNotification('Debe agregar al menos una zona', 'error');
            return;
        }
        
        const eventData = {
            name: document.getElementById('eventName').value.trim(),
            artist: document.getElementById('eventArtist').value.trim(),
            date: document.getElementById('eventDate').value,
            time: document.getElementById('eventTime').value,
            venue: document.getElementById('eventVenue').value.trim(),
            city: document.getElementById('eventCity').value.trim(),
            image: document.getElementById('eventImage').value.trim(),
            description: document.getElementById('eventDescription').value.trim(),
            category: 'concierto',
            zones: zones
        };
        
        if (eventId) {
            const eventIndex = events.findIndex(e => e.id === eventId);
            if (eventIndex !== -1) {
                events[eventIndex] = { ...events[eventIndex], ...eventData };
                EventManager.saveEvents();
                EventManager.renderEvents();
                AuthSystem.showNotification('Evento actualizado correctamente', 'success');
            }
        } else {
            EventManager.addEvent(eventData);
        }
        
        AuthSystem.closeModal('eventModal');
    });
    
    elements.cartBtn.addEventListener('click', () => {
        CartSystem.updateCartUI();
        elements.cartModal.style.display = 'block';
    });
    
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        AuthSystem.closeModal('cartModal');
        PaymentSystem.openPaymentModal();
    });
    
    elements.searchEvents.addEventListener('input', () => {
        EventManager.renderEvents();
    });
    
    elements.filterCategory.addEventListener('change', () => {
        EventManager.renderEvents();
    });
    
    CartSystem.updateCartUI();
});

// Agregar estilos CSS para las animaciones
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); }
        to { transform: translateX(0); }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); }
        to { transform: translateX(100%); }
    }
    
    .buy-event-header {
        display: flex;
        gap: 1rem;
        align-items: center;
        margin-bottom: 1rem;
    }
    
    .order-summary {
        text-align: left;
    }
    
    .ticket-item {
        background: #f8f9fa;
        padding: 0.5rem;
        margin: 0.5rem 0;
        border-radius: 4px;
        border-left: 3px solid var(--primary-color);
    }
    
    .ticket-item p {
        margin: 0.2rem 0;
    }
`;
document.head.appendChild(style);

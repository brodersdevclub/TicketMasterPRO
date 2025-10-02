/* =============================================
   BRODERS DEV CLUB - VERSIÓN SIMPLIFICADA
   ============================================= */

// =============================================
// CONSTANTES Y CONFIGURACIÓN
// =============================================

const APP_CONFIG = {
    name: 'Broders Dev Club',
    version: '1.0.0',
    payment: {
        serviceFeePercentage: 0.10,
        processingTime: 30000
    }
};

const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

const MESSAGES = {
    SUCCESS: {
        LOGIN: '¡Bienvenido Administrador!',
        LOGOUT: 'Sesión cerrada correctamente',
        EVENT_ADDED: 'Evento agregado correctamente',
        EVENT_UPDATED: 'Evento actualizado correctamente',
        EVENT_DELETED: 'Evento eliminado correctamente',
        CART_ADDED: 'Agregado al carrito exitosamente',
        PAYMENT_SUCCESS: '¡Pago procesado exitosamente!'
    },
    ERROR: {
        LOGIN_FAILED: 'Credenciales incorrectas',
        REQUIRED_FIELDS: 'Todos los campos son requeridos',
        NO_ZONES: 'Debe agregar al menos una zona'
    }
};

// =============================================
// UTILIDADES
// =============================================

const Utils = {
    generateId: (prefix = '') => {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return prefix ? `${prefix}_${timestamp}_${random}` : `${timestamp}_${random}`;
    },

    formatCurrency: (amount) => {
        return `$${parseFloat(amount).toFixed(2)}`;
    },

    formatDate: (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    formatTime: (timeString) => {
        const [hours, minutes] = timeString.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes));
        return date.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    escapeHtml: (text) => {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, (m) => map[m]);
    },

    validateEmail: (email) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    validateCardNumber: (cardNumber) => {
        const cleaned = cardNumber.replace(/\s/g, '');
        return cleaned.length >= 13 && cleaned.length <= 19 && /^\d+$/.test(cleaned);
    },

    validateCVV: (cvv) => {
        return cvv.length >= 3 && cvv.length <= 4 && /^\d+$/.test(cvv);
    },

    validateExpiry: (expiry) => {
        if (!/^\d{2}\/\d{2}$/.test(expiry)) return false;
        
        const [month, year] = expiry.split('/').map(Number);
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;
        
        if (month < 1 || month > 12) return false;
        if (year < currentYear || (year === currentYear && month < currentMonth)) return false;
        
        return true;
    },

    formatCardNumber: (cardNumber) => {
        const cleaned = cardNumber.replace(/\s/g, '').replace(/\D/g, '');
        return cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
    },

    formatExpiry: (expiry) => {
        let value = expiry.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        return value;
    },

    detectCardType: (cardNumber) => {
        const cleaned = cardNumber.replace(/\s/g, '');
        
        if (cleaned.startsWith('4')) {
            return { type: 'visa', icon: 'fab fa-cc-visa', color: '#1a1f71' };
        } else if (cleaned.startsWith('5') || cleaned.startsWith('2')) {
            return { type: 'mastercard', icon: 'fab fa-cc-mastercard', color: '#eb001b' };
        } else if (cleaned.startsWith('3')) {
            return { type: 'amex', icon: 'fab fa-cc-amex', color: '#006fcf' };
        }
        
        return null;
    }
};

// =============================================
// SISTEMA DE NOTIFICACIONES
// =============================================

class NotificationSystem {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        this.createContainer();
    }

    createContainer() {
        this.container = document.createElement('div');
        this.container.id = 'notificationContainer';
        this.container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            pointer-events: none;
        `;
        document.body.appendChild(this.container);
    }

    show(message, type = 'info', options = {}) {
        const config = {
            title: '',
            duration: 3000,
            ...options
        };

        const notification = document.createElement('div');
        notification.style.cssText = `
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            margin-bottom: 10px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            pointer-events: auto;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            min-width: 300px;
        `;

        const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
        notification.innerHTML = `${icon} ${message}`;

        this.container.appendChild(notification);

        // Mostrar con animación
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 10);

        // Auto-cerrar
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, config.duration);
    }

    success(message, options = {}) {
        this.show(message, 'success', options);
    }

    error(message, options = {}) {
        this.show(message, 'error', options);
    }

    info(message, options = {}) {
        this.show(message, 'info', options);
    }

    confirm(message, options = {}) {
        return new Promise((resolve) => {
            const result = confirm(message);
            resolve(result);
        });
    }
}

// =============================================
// SISTEMA DE ALMACENAMIENTO
// =============================================

class SimpleStorage {
    constructor() {
        this.prefix = 'broders_dev_club_';
    }

    set(key, value) {
        try {
            localStorage.setItem(this.prefix + key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error al guardar:', error);
            return false;
        }
    }

    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(this.prefix + key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error al leer:', error);
            return defaultValue;
        }
    }

    remove(key) {
        try {
            localStorage.removeItem(this.prefix + key);
            return true;
        } catch (error) {
            console.error('Error al eliminar:', error);
            return false;
        }
    }

    clear() {
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (error) {
            console.error('Error al limpiar:', error);
            return false;
        }
    }
}

// =============================================
// APLICACIÓN PRINCIPAL
// =============================================

class BrodersDevClubApp {
    constructor() {
        this.storage = new SimpleStorage();
        this.notifications = new NotificationSystem();
        this.currentUser = null;
        this.events = [];
        this.cart = [];
        this.currentEvent = null;
        
        this.init();
    }

    init() {
        console.log('🚀 Iniciando Broders Dev Club...');
        
        // Cargar datos
        this.loadData();
        
        // Configurar eventos
        this.setupEventListeners();
        
        // Inicializar UI
        this.updateUI();
        
        // Ocultar loader
        setTimeout(() => {
            const loader = document.getElementById('pageLoader');
            if (loader) {
                loader.classList.add('hidden');
                setTimeout(() => {
                    if (loader.parentNode) {
                        loader.parentNode.removeChild(loader);
                    }
                }, 500);
            }
        }, 1500);
        
        console.log('✅ Broders Dev Club inicializado correctamente');
        
        // Mostrar bienvenida
        setTimeout(() => {
            this.notifications.success('¡Bienvenido a Broders Dev Club!');
        }, 2000);
    }

    loadData() {
        // Cargar usuario
        this.currentUser = this.storage.get('user');
        
        // Cargar eventos
        this.events = this.storage.get('events', this.getDefaultEvents());
        if (this.events.length === 0) {
            this.events = this.getDefaultEvents();
            this.storage.set('events', this.events);
        }
        
        // Cargar carrito
        this.cart = this.storage.get('cart', []);
    }

    getDefaultEvents() {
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
            },
            {
                id: 'event3',
                name: 'Festival de Verano',
                artist: 'Varios Artistas',
                date: '2024-12-31',
                time: '18:00',
                venue: 'Parque de la Exposición',
                city: 'Lima',
                image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400',
                description: 'Celebra el año nuevo con los mejores artistas',
                category: 'festival',
                zones: [
                    { name: 'Campo', price: 60, stock: 1000 },
                    { name: 'Tribuna', price: 100, stock: 300 },
                    { name: 'VIP', price: 200, stock: 100 }
                ]
            }
        ];
    }

    setupEventListeners() {
        // Login
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.showLoginModal());
        }

        // Logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }

        // Carrito
        const cartBtn = document.getElementById('cartBtn');
        if (cartBtn) {
            cartBtn.addEventListener('click', () => this.showCartModal());
        }

        // Admin panel
        const addEventBtn = document.getElementById('addEventBtn');
        if (addEventBtn) {
            addEventBtn.addEventListener('click', () => this.showAddEventModal());
        }

        // Cerrar modales
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
            if (e.target.matches('[data-modal]')) {
                const modalId = e.target.dataset.modal;
                const modal = document.getElementById(modalId);
                if (modal) modal.style.display = 'none';
            }
        });

        // Navegación
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.closest('.nav-link').dataset.page;
                this.navigateTo(page);
            });
        });
    }

    // =============================================
    // AUTENTICACIÓN
    // =============================================

    showLoginModal() {
        const modal = this.createLoginModal();
        document.body.appendChild(modal);
        modal.style.display = 'block';
    }

    createLoginModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2><i class="fas fa-lock"></i> Login Administrador</h2>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="loginForm">
                        <div class="form-group">
                            <label>Usuario:</label>
                            <input type="text" id="username" required placeholder="admin">
                        </div>
                        <div class="form-group">
                            <label>Contraseña:</label>
                            <input type="password" id="password" required placeholder="admin123">
                        </div>
                        <div class="alert alert-info">
                            <strong>Credenciales:</strong> admin / admin123
                        </div>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-sign-in-alt"></i> Iniciar Sesión
                        </button>
                    </form>
                </div>
            </div>
        `;

        modal.querySelector('#loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin(e, modal);
        });

        return modal;
    }

    handleLogin(event, modal) {
        const username = modal.querySelector('#username').value.trim();
        const password = modal.querySelector('#password').value;

        if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
            this.currentUser = {
                username: 'admin',
                role: 'admin',
                name: 'Administrador'
            };
            
            this.storage.set('user', this.currentUser);
            this.updateUI();
            modal.remove();
            this.notifications.success(MESSAGES.SUCCESS.LOGIN);
        } else {
            this.notifications.error(MESSAGES.ERROR.LOGIN_FAILED);
        }
    }

    logout() {
        this.notifications.confirm('¿Cerrar sesión?').then((confirmed) => {
            if (confirmed) {
                this.currentUser = null;
                this.storage.remove('user');
                this.updateUI();
                this.notifications.success(MESSAGES.SUCCESS.LOGOUT);
                this.navigateTo('home');
            }
        });
    }

    // =============================================
    // NAVEGACIÓN
    // =============================================

    navigateTo(page) {
        // Actualizar navegación activa
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === page) {
                link.classList.add('active');
            }
        });

        // Cargar contenido
        const mainContent = document.getElementById('mainContent');
        if (mainContent) {
            if (page === 'home') {
                mainContent.innerHTML = this.createHomePage();
                this.initHomePage();
            } else if (page === 'events') {
                mainContent.innerHTML = this.createEventsPage();
                this.renderEvents();
            }
        }

        // Actualizar título
        document.title = `${page === 'home' ? 'Inicio' : 'Eventos'} - Broders Dev Club`;
    }

    createHomePage() {
        return `
            <div class="home-page">
                <section class="hero-section">
                    <div class="hero-content">
                        <h1>Bienvenido a Broders Dev Club</h1>
                        <p class="hero-subtitle">La plataforma líder en venta de entradas para eventos</p>
                        <div class="hero-stats">
                            <div class="stat-item">
                                <div class="stat-number">${this.events.length}</div>
                                <div class="stat-label">Eventos Disponibles</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-number">2,847</div>
                                <div class="stat-label">Entradas Vendidas</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-number">1,250+</div>
                                <div class="stat-label">Clientes Satisfechos</div>
                            </div>
                        </div>
                        <div class="hero-actions">
                            <button class="btn btn-primary btn-large" onclick="app.navigateTo('events')">
                                <i class="fas fa-calendar-alt"></i> Ver Eventos
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        `;
    }

    createEventsPage() {
        return `
            <div class="events-page">
                <section class="events-section">
                    <div class="section-header">
                        <h2><i class="fas fa-calendar-alt"></i> Todos los Eventos</h2>
                        <div class="filters">
                            <input type="text" id="searchEvents" placeholder="Buscar eventos...">
                        </div>
                    </div>
                    <div id="eventsGrid" class="events-grid">
                        <!-- Los eventos se cargarán aquí -->
                    </div>
                </section>
            </div>
        `;
    }

    initHomePage() {
        // Página de inicio inicializada
    }

    // =============================================
    // GESTIÓN DE EVENTOS
    // =============================================

    renderEvents() {
        const grid = document.getElementById('eventsGrid');
        if (!grid) return;

        if (this.events.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times"></i>
                    <h3>No hay eventos disponibles</h3>
                </div>
            `;
            return;
        }

        grid.innerHTML = this.events.map(event => {
            const minPrice = Math.min(...event.zones.map(z => z.price));
            const totalStock = event.zones.reduce((sum, z) => sum + z.stock, 0);

            return `
                <div class="event-card" data-event-id="${event.id}">
                    <img src="${event.image}" alt="${event.name}" class="event-image" 
                         onerror="this.src='https://via.placeholder.com/400x200?text=Evento'">
                    <div class="event-content">
                        <h3 class="event-title">${Utils.escapeHtml(event.name)}</h3>
                        <p class="event-artist">${Utils.escapeHtml(event.artist)}</p>
                        <div class="event-details">
                            <div class="event-detail">
                                <i class="fas fa-calendar"></i>
                                <span>${Utils.formatDate(event.date)} - ${Utils.formatTime(event.time)}</span>
                            </div>
                            <div class="event-detail">
                                <i class="fas fa-map-marker-alt"></i>
                                <span>${Utils.escapeHtml(event.venue)}, ${Utils.escapeHtml(event.city)}</span>
                            </div>
                            <div class="event-detail">
                                <i class="fas fa-ticket-alt"></i>
                                <span>${totalStock > 0 ? `${totalStock} disponibles` : 'Agotado'}</span>
                            </div>
                        </div>
                        <div class="event-price">Desde ${Utils.formatCurrency(minPrice)}</div>
                        <div class="event-actions">
                            <button class="btn btn-primary" onclick="app.showBuyModal('${event.id}')" ${totalStock === 0 ? 'disabled' : ''}>
                                <i class="fas fa-ticket-alt"></i> ${totalStock > 0 ? 'Comprar' : 'Agotado'}
                            </button>
                            ${this.currentUser && this.currentUser.role === 'admin' ? `
                                <button class="btn btn-secondary btn-small" onclick="app.editEvent('${event.id}')">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn btn-danger btn-small" onclick="app.deleteEvent('${event.id}')">
                                    <i class="fas fa-trash"></i>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    showAddEventModal() {
        if (!this.isAdmin()) {
            this.notifications.error('Debe ser administrador');
            return;
        }

        const modal = this.createEventModal();
        document.body.appendChild(modal);
        modal.style.display = 'block';
    }

    createEventModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <h2><i class="fas fa-calendar-plus"></i> Agregar Evento</h2>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="eventForm">
                        <div class="form-row">
                            <div class="form-group">
                                <label>Nombre del Evento:</label>
                                <input type="text" id="eventName" required placeholder="Concierto de Rock">
                            </div>
                            <div class="form-group">
                                <label>Artista:</label>
                                <input type="text" id="eventArtist" required placeholder="Banda Épica">
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Fecha:</label>
                                <input type="date" id="eventDate" required>
                            </div>
                            <div class="form-group">
                                <label>Hora:</label>
                                <input type="time" id="eventTime" required>
                            </div>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Lugar:</label>
                                <input type="text" id="eventVenue" required placeholder="Estadio Nacional">
                            </div>
                            <div class="form-group">
                                <label>Ciudad:</label>
                                <input type="text" id="eventCity" required placeholder="Lima">
                            </div>
                        </div>
                        <div class="form-group">
                            <label>URL de la Imagen:</label>
                            <input type="url" id="eventImage" required placeholder="https://ejemplo.com/imagen.jpg">
                        </div>
                        <div class="form-group">
                            <label>Descripción:</label>
                            <textarea id="eventDescription" rows="3" placeholder="Descripción del evento..."></textarea>
                        </div>
                        <h3>Zonas y Precios</h3>
                        <div id="zonesContainer">
                            <div class="zone-item">
                                <input type="text" placeholder="Nombre zona" class="zone-name" value="General" required>
                                <input type="number" placeholder="Precio" class="zone-price" value="50" required>
                                <input type="number" placeholder="Stock" class="zone-stock" value="100" required>
                                <button type="button" class="btn btn-danger btn-small" onclick="this.parentElement.remove()">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                        <button type="button" class="btn btn-secondary" onclick="app.addZone()">
                            <i class="fas fa-plus"></i> Agregar Zona
                        </button>
                        <div class="form-actions">
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-save"></i> Guardar Evento
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        modal.querySelector('#eventForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleEventSubmit(e, modal);
        });

        return modal;
    }

    addZone() {
        const container = document.getElementById('zonesContainer');
        const zoneDiv = document.createElement('div');
        zoneDiv.className = 'zone-item';
        zoneDiv.innerHTML = `
            <input type="text" placeholder="Nombre zona" class="zone-name" required>
            <input type="number" placeholder="Precio" class="zone-price" required>
            <input type="number" placeholder="Stock" class="zone-stock" required>
            <button type="button" class="btn btn-danger btn-small" onclick="this.parentElement.remove()">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(zoneDiv);
    }

    handleEventSubmit(event, modal) {
        const zones = [];
        modal.querySelectorAll('.zone-item').forEach(zoneItem => {
            const name = zoneItem.querySelector('.zone-name').value.trim();
            const price = parseFloat(zoneItem.querySelector('.zone-price').value);
            const stock = parseInt(zoneItem.querySelector('.zone-stock').value);

            if (name && price > 0 && stock > 0) {
                zones.push({ name, price, stock });
            }
        });

        if (zones.length === 0) {
            this.notifications.error(MESSAGES.ERROR.NO_ZONES);
            return;
        }

        const newEvent = {
            id: Utils.generateId('event'),
            name: modal.querySelector('#eventName').value.trim(),
            artist: modal.querySelector('#eventArtist').value.trim(),
            date: modal.querySelector('#eventDate').value,
            time: modal.querySelector('#eventTime').value,
            venue: modal.querySelector('#eventVenue').value.trim(),
            city: modal.querySelector('#eventCity').value.trim(),
            image: modal.querySelector('#eventImage').value.trim(),
            description: modal.querySelector('#eventDescription').value.trim(),
            category: 'concierto',
            zones: zones
        };

        this.events.push(newEvent);
        this.storage.set('events', this.events);
        this.renderEvents();
        modal.remove();
        this.notifications.success(MESSAGES.SUCCESS.EVENT_ADDED);
    }

    editEvent(eventId) {
        this.notifications.info('Función de edición en desarrollo');
    }

    deleteEvent(eventId) {
        this.notifications.confirm('¿Eliminar este evento?').then((confirmed) => {
            if (confirmed) {
                this.events = this.events.filter(e => e.id !== eventId);
                this.storage.set('events', this.events);
                this.renderEvents();
                this.notifications.success(MESSAGES.SUCCESS.EVENT_DELETED);
            }
        });
    }

    // =============================================
    // CARRITO Y COMPRAS
    // =============================================

    showBuyModal(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        this.currentEvent = event;
        const modal = this.createBuyModal(event);
        document.body.appendChild(modal);
        modal.style.display = 'block';
    }

    createBuyModal(event) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <h2><i class="fas fa-ticket-alt"></i> Comprar Entradas</h2>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="buy-event-info">
                        <h3>${Utils.escapeHtml(event.name)}</h3>
                        <p><strong>${Utils.escapeHtml(event.artist)}</strong></p>
                        <p><i class="fas fa-calendar"></i> ${Utils.formatDate(event.date)} - ${Utils.formatTime(event.time)}</p>
                        <p><i class="fas fa-map-marker-alt"></i> ${Utils.escapeHtml(event.venue)}, ${Utils.escapeHtml(event.city)}</p>
                    </div>
                    <div class="buy-zones">
                        ${event.zones.map((zone, index) => `
                            <div class="zone-selector">
                                <div class="zone-info">
                                    <h4>${Utils.escapeHtml(zone.name)}</h4>
                                    <div class="zone-price">${Utils.formatCurrency(zone.price)}</div>
                                    <div class="zone-stock">${zone.stock > 0 ? `${zone.stock} disponibles` : 'Agotado'}</div>
                                </div>
                                <div class="quantity-selector">
                                    <button type="button" class="btn btn-secondary btn-small" onclick="app.changeQuantity(${index}, -1)" ${zone.stock === 0 ? 'disabled' : ''}>-</button>
                                    <input type="number" class="quantity-input" data-zone="${index}" value="0" min="0" max="${zone.stock}" ${zone.stock === 0 ? 'disabled' : ''}>
                                    <button type="button" class="btn btn-secondary btn-small" onclick="app.changeQuantity(${index}, 1)" ${zone.stock === 0 ? 'disabled' : ''}>+</button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="app.addToCart()" disabled id="addToCartBtn">
                        <i class="fas fa-cart-plus"></i> Agregar al Carrito
                    </button>
                </div>
            </div>
        `;

        // Agregar listeners para actualizar botón
        modal.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('change', () => this.updateAddToCartButton());
        });

        return modal;
    }

    changeQuantity(zoneIndex, change) {
        const input = document.querySelector(`input[data-zone="${zoneIndex}"]`);
        if (!input) return;

        let value = parseInt(input.value) || 0;
        const max = parseInt(input.max);

        value += change;
        if (value < 0) value = 0;
        if (value > max) value = max;

        input.value = value;
        this.updateAddToCartButton();
    }

    updateAddToCartButton() {
        const button = document.getElementById('addToCartBtn');
        const inputs = document.querySelectorAll('.quantity-input');
        let hasSelection = false;

        inputs.forEach(input => {
            if (parseInt(input.value) > 0) {
                hasSelection = true;
            }
        });

        button.disabled = !hasSelection;
    }

    addToCart() {
        console.log('🛒 Iniciando addToCart...');
        console.log('Current event:', this.currentEvent);
        
        const inputs = document.querySelectorAll('.quantity-input');
        console.log('Inputs encontrados:', inputs.length);
        
        let addedItems = [];

        inputs.forEach((input, index) => {
            const quantity = parseInt(input.value) || 0;
            console.log(`Input ${index}: quantity = ${quantity}`);
            
            if (quantity > 0) {
                const zone = this.currentEvent.zones[index];
                console.log(`Zona ${index}:`, zone);
                
                const cartItem = {
                    id: Utils.generateId('cart'),
                    eventId: this.currentEvent.id,
                    eventName: this.currentEvent.name,
                    eventArtist: this.currentEvent.artist,
                    eventDate: this.currentEvent.date,
                    eventTime: this.currentEvent.time,
                    eventVenue: this.currentEvent.venue,
                    eventCity: this.currentEvent.city,
                    zoneName: zone.name,
                    zoneIndex: index,
                    price: zone.price,
                    quantity: quantity,
                    total: zone.price * quantity
                };

                console.log('Cart item creado:', cartItem);
                this.cart.push(cartItem);
                addedItems.push(`${quantity}x ${zone.name}`);

                // Reducir stock
                this.currentEvent.zones[index].stock -= quantity;
                
                // Actualizar evento en la lista
                const eventIndex = this.events.findIndex(e => e.id === this.currentEvent.id);
                if (eventIndex !== -1) {
                    this.events[eventIndex] = this.currentEvent;
                }
            }
        });

        console.log('Items agregados:', addedItems);
        console.log('Carrito actual:', this.cart);

        if (addedItems.length > 0) {
            // Guardar en storage
            const cartSaved = this.storage.set('cart', this.cart);
            const eventsSaved = this.storage.set('events', this.events);
            
            console.log('Carrito guardado:', cartSaved);
            console.log('Eventos guardados:', eventsSaved);
            
            // Actualizar UI
            this.updateCartUI();
            
            // Cerrar modal
            const modal = document.querySelector('.modal');
            if (modal) {
                modal.remove();
            }
            
            // Mostrar notificación
            this.notifications.success(`Agregado al carrito: ${addedItems.join(', ')}`);
            
            // Re-renderizar eventos
            this.renderEvents();
            
            console.log('✅ addToCart completado exitosamente');
        } else {
            console.log('❌ No se agregaron items al carrito');
            this.notifications.error('Selecciona al menos una entrada');
        }
    }

    showCartModal() {
        const modal = this.createCartModal();
        document.body.appendChild(modal);
        modal.style.display = 'block';
    }

    createCartModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        
        if (this.cart.length === 0) {
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h2><i class="fas fa-shopping-cart"></i> Carrito</h2>
                        <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="empty-state">
                            <i class="fas fa-shopping-cart"></i>
                            <h3>Tu carrito está vacío</h3>
                        </div>
                    </div>
                </div>
            `;
            return modal;
        }

        const subtotal = this.cart.reduce((sum, item) => sum + item.total, 0);
        const fee = subtotal * APP_CONFIG.payment.serviceFeePercentage;
        const total = subtotal + fee;

        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <h2><i class="fas fa-shopping-cart"></i> Carrito de Compras</h2>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="cart-items">
                        ${this.cart.map(item => `
                            <div class="cart-item">
                                <div class="cart-item-info">
                                    <h4>${Utils.escapeHtml(item.eventName)}</h4>
                                    <p><strong>${Utils.escapeHtml(item.eventArtist)}</strong></p>
                                    <p>${Utils.escapeHtml(item.zoneName)} - ${item.quantity}x ${Utils.formatCurrency(item.price)}</p>
                                </div>
                                <div class="cart-item-total">
                                    ${Utils.formatCurrency(item.total)}
                                    <button class="btn btn-danger btn-small" onclick="app.removeFromCart('${item.id}')">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="cart-summary">
                        <div class="summary-row">
                            <span>Subtotal:</span>
                            <span>${Utils.formatCurrency(subtotal)}</span>
                        </div>
                        <div class="summary-row">
                            <span>Comisión (10%):</span>
                            <span>${Utils.formatCurrency(fee)}</span>
                        </div>
                        <div class="summary-row total">
                            <span><strong>Total:</strong></span>
                            <span><strong>${Utils.formatCurrency(total)}</strong></span>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-danger" onclick="app.clearCart()">
                        <i class="fas fa-trash"></i> Vaciar Carrito
                    </button>
                    <button class="btn btn-primary" onclick="app.showPaymentModal()">
                        <i class="fas fa-credit-card"></i> Proceder al Pago
                    </button>
                </div>
            </div>
        `;

        return modal;
    }

    removeFromCart(itemId) {
        const itemIndex = this.cart.findIndex(item => item.id === itemId);
        if (itemIndex === -1) return;

        const item = this.cart[itemIndex];
        
        // Restaurar stock
        const event = this.events.find(e => e.id === item.eventId);
        if (event) {
            event.zones[item.zoneIndex].stock += item.quantity;
        }

        this.cart.splice(itemIndex, 1);
        this.storage.set('cart', this.cart);
        this.storage.set('events', this.events);
        this.updateCartUI();
        
        // Actualizar modal
        document.querySelector('.modal').remove();
        this.showCartModal();
        
        this.notifications.success('Item eliminado del carrito');
        this.renderEvents();
    }

    clearCart() {
        this.notifications.confirm('¿Vaciar todo el carrito?').then((confirmed) => {
            if (confirmed) {
                // Restaurar stock
                this.cart.forEach(item => {
                    const event = this.events.find(e => e.id === item.eventId);
                    if (event) {
                        event.zones[item.zoneIndex].stock += item.quantity;
                    }
                });

                this.cart = [];
                this.storage.set('cart', this.cart);
                this.storage.set('events', this.events);
                this.updateCartUI();
                document.querySelector('.modal').remove();
                this.notifications.success('Carrito vaciado');
                this.renderEvents();
            }
        });
    }

    // =============================================
    // PAGOS
    // =============================================

    showPaymentModal() {
        document.querySelector('.modal').remove();
        
        const subtotal = this.cart.reduce((sum, item) => sum + item.total, 0);
        const fee = subtotal * APP_CONFIG.payment.serviceFeePercentage;
        const total = subtotal + fee;

        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <h2><i class="fas fa-credit-card"></i> Método de Pago</h2>
                    <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="payment-summary">
                        <h3>Resumen de Compra</h3>
                        <div class="summary-row total">
                            <span><strong>Total a Pagar:</strong></span>
                            <span><strong>${Utils.formatCurrency(total)}</strong></span>
                        </div>
                    </div>
                    
                    <div class="payment-methods">
                        <div class="payment-method active" data-method="card">
                            <i class="fas fa-credit-card"></i>
                            <span>Tarjeta de Crédito/Débito</span>
                        </div>
                        <div class="payment-method" data-method="cash">
                            <i class="fas fa-money-bill-wave"></i>
                            <span>Pago en Efectivo</span>
                        </div>
                    </div>

                    <div id="cardForm" class="payment-form">
                        <div class="form-group">
                            <label>Número de Tarjeta:</label>
                            <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19">
                        </div>
                        <div class="form-group">
                            <label>Nombre del Titular:</label>
                            <input type="text" id="cardName" placeholder="Juan Pérez">
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label>Vencimiento:</label>
                                <input type="text" id="cardExpiry" placeholder="MM/AA" maxlength="5">
                            </div>
                            <div class="form-group">
                                <label>CVV:</label>
                                <input type="text" id="cardCVV" placeholder="123" maxlength="4">
                            </div>
                        </div>
                    </div>

                    <div id="cashForm" class="payment-form" style="display: none;">
                        <div class="alert alert-info">
                            <strong>Pago en Efectivo:</strong> Recibirás un código para pagar en puntos autorizados.
                        </div>
                        <div class="form-group">
                            <label>Nombre Completo:</label>
                            <input type="text" id="customerName" placeholder="Nombre completo">
                        </div>
                        <div class="form-group">
                            <label>Email:</label>
                            <input type="email" id="customerEmail" placeholder="email@ejemplo.com">
                        </div>
                        <div class="form-group">
                            <label>Teléfono:</label>
                            <input type="tel" id="customerPhone" placeholder="+51 999 999 999">
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="app.processPayment()">
                        <i class="fas fa-lock"></i> Procesar Pago
                    </button>
                </div>
            </div>
        `;

        // Configurar métodos de pago
        modal.querySelectorAll('.payment-method').forEach(method => {
            method.addEventListener('click', (e) => {
                modal.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
                e.currentTarget.classList.add('active');
                
                const methodType = e.currentTarget.dataset.method;
                modal.querySelector('#cardForm').style.display = methodType === 'card' ? 'block' : 'none';
                modal.querySelector('#cashForm').style.display = methodType === 'cash' ? 'block' : 'none';
            });
        });

        // Formatear número de tarjeta
        const cardNumberInput = modal.querySelector('#cardNumber');
        cardNumberInput.addEventListener('input', (e) => {
            e.target.value = Utils.formatCardNumber(e.target.value);
        });

        // Formatear fecha de vencimiento
        const cardExpiryInput = modal.querySelector('#cardExpiry');
        cardExpiryInput.addEventListener('input', (e) => {
            e.target.value = Utils.formatExpiry(e.target.value);
        });

        // Formatear CVV
        const cardCVVInput = modal.querySelector('#cardCVV');
        cardCVVInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '');
        });

        document.body.appendChild(modal);
        modal.style.display = 'block';
    }

    processPayment() {
        const modal = document.querySelector('.modal');
        const activeMethod = modal.querySelector('.payment-method.active').dataset.method;

        try {
            if (activeMethod === 'card') {
                this.validateCardForm(modal);
            } else if (activeMethod === 'cash') {
                this.validateCashForm(modal);
            }

            // Mostrar procesamiento
            this.showProcessingModal();

            // Simular procesamiento
            setTimeout(() => {
                this.completePayment();
            }, APP_CONFIG.payment.processingTime);

        } catch (error) {
            this.notifications.error(error.message);
        }
    }

    validateCardForm(modal) {
        const cardNumber = modal.querySelector('#cardNumber').value.replace(/\s/g, '');
        const cardName = modal.querySelector('#cardName').value.trim();
        const cardExpiry = modal.querySelector('#cardExpiry').value;
        const cardCVV = modal.querySelector('#cardCVV').value;

        if (!Utils.validateCardNumber(cardNumber)) {
            throw new Error('Número de tarjeta inválido');
        }
        if (!cardName) {
            throw new Error('Nombre del titular requerido');
        }
        if (!Utils.validateExpiry(cardExpiry)) {
            throw new Error('Fecha de vencimiento inválida');
        }
        if (!Utils.validateCVV(cardCVV)) {
            throw new Error('CVV inválido');
        }
    }

    validateCashForm(modal) {
        const customerName = modal.querySelector('#customerName').value.trim();
        const customerEmail = modal.querySelector('#customerEmail').value.trim();
        const customerPhone = modal.querySelector('#customerPhone').value.trim();

        if (!customerName || !customerEmail || !customerPhone) {
            throw new Error(MESSAGES.ERROR.REQUIRED_FIELDS);
        }
        if (!Utils.validateEmail(customerEmail)) {
            throw new Error('Email inválido');
        }
    }

    showProcessingModal() {
        document.querySelector('.modal').remove();
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content small">
                <div class="modal-body">
                    <div class="processing-content">
                        <div class="spinner-large"></div>
                        <h3>Procesando Pago...</h3>
                        <p>Por favor espere mientras procesamos su transacción</p>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        modal.style.display = 'block';
    }

    completePayment() {
        const subtotal = this.cart.reduce((sum, item) => sum + item.total, 0);
        const fee = subtotal * APP_CONFIG.payment.serviceFeePercentage;
        const total = subtotal + fee;

        const orderData = {
            orderId: Utils.generateId('ORD'),
            items: [...this.cart],
            subtotal,
            fee,
            total,
            date: new Date().toISOString()
        };

        // Guardar orden en localStorage
        this.storage.set(`order_${orderData.orderId}`, orderData);

        // Limpiar carrito
        this.cart = [];
        this.storage.set('cart', this.cart);
        this.updateCartUI();

        // Mostrar confirmación
        this.showConfirmationModal(orderData);
        this.notifications.success(MESSAGES.SUCCESS.PAYMENT_SUCCESS);
    }

    showConfirmationModal(orderData) {
        document.querySelector('.modal').remove();
        
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-body">
                    <div class="confirmation-content">
                        <div class="success-icon">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <h2>¡Pago Exitoso!</h2>
                        <p>Tu compra se ha procesado correctamente</p>
                        <div class="confirmation-details">
                            <h4>Detalles de la Orden</h4>
                            <p><strong>Número de Orden:</strong> ${orderData.orderId}</p>
                            <p><strong>Total Pagado:</strong> ${Utils.formatCurrency(orderData.total)}</p>
                            <h5>Entradas Compradas:</h5>
                            ${orderData.items.map(item => `
                                <div class="ticket-item">
                                    <p><strong>${item.eventName}</strong></p>
                                    <p>${item.eventArtist} - ${item.zoneName}</p>
                                    <p>${item.quantity}x ${Utils.formatCurrency(item.price)}</p>
                                </div>
                            `).join('')}
                        </div>
                        <div class="confirmation-actions">
                            <button class="btn btn-primary" onclick="app.downloadTicket('${orderData.orderId}')">
                                <i class="fas fa-download"></i> Descargar Entrada
                            </button>
                            <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">
                                <i class="fas fa-times"></i> Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        modal.style.display = 'block';
    }

    async downloadTicket(orderId) {
        try {
            // Verificar que las librerías estén disponibles
            if (!window.jspdf || !window.QRCode) {
                this.notifications.error('Librerías de PDF no disponibles');
                return;
            }

            const { jsPDF } = window.jspdf;
            
            // Obtener datos de la orden desde localStorage
            const orderData = this.storage.get(`order_${orderId}`);
            if (!orderData) {
                // Crear datos de ejemplo si no existen
                const sampleOrder = {
                    orderId: orderId,
                    items: this.cart.length > 0 ? this.cart : [{
                        eventName: 'Evento de Prueba',
                        eventArtist: 'Artista de Prueba',
                        zoneName: 'General',
                        price: 50,
                        quantity: 1
                    }],
                    total: 55,
                    date: new Date().toISOString()
                };
                this.storage.set(`order_${orderId}`, sampleOrder);
            }

            const order = this.storage.get(`order_${orderId}`);
            
            // Crear PDF
            const doc = new jsPDF();
            
            // Configurar fuente
            doc.setFont('helvetica');
            
            // Título principal
            doc.setFontSize(20);
            doc.setTextColor(255, 51, 68);
            doc.text('Broders Dev Club', 20, 20);
            
            doc.setFontSize(16);
            doc.setTextColor(0, 0, 0);
            doc.text('Entrada Digital', 20, 35);
            
            // Información de la orden
            doc.setFontSize(12);
            doc.text(`Orden: ${order.orderId}`, 20, 55);
            doc.text(`Fecha: ${new Date(order.date).toLocaleDateString('es-ES')}`, 20, 65);
            
            let yPosition = 85;
            
            // Detalles de las entradas
            order.items.forEach((item, index) => {
                doc.setFontSize(14);
                doc.setTextColor(255, 51, 68);
                doc.text(item.eventName, 20, yPosition);
                
                doc.setFontSize(12);
                doc.setTextColor(0, 0, 0);
                doc.text(`Artista: ${item.eventArtist}`, 20, yPosition + 10);
                doc.text(`Zona: ${item.zoneName}`, 20, yPosition + 20);
                doc.text(`Cantidad: ${item.quantity}`, 20, yPosition + 30);
                doc.text(`Precio: ${Utils.formatCurrency(item.price * item.quantity)}`, 20, yPosition + 40);
                
                yPosition += 60;
            });
            
            // Total
            doc.setFontSize(14);
            doc.setTextColor(255, 51, 68);
            doc.text(`Total Pagado: ${Utils.formatCurrency(order.total)}`, 20, yPosition);
            
            // Generar código QR
            const qrData = `BRODERS-${order.orderId}-${order.total}`;
            
            // Crear canvas para QR
            const canvas = document.createElement('canvas');
            const qr = new QRCode(canvas, {
                text: qrData,
                width: 100,
                height: 100,
                colorDark: '#000000',
                colorLight: '#ffffff'
            });
            
            // Esperar a que se genere el QR
            setTimeout(() => {
                try {
                    const qrDataURL = canvas.toDataURL('image/png');
                    doc.addImage(qrDataURL, 'PNG', 150, yPosition - 30, 40, 40);
                    
                    // Información adicional
                    doc.setFontSize(10);
                    doc.setTextColor(128, 128, 128);
                    doc.text('Presenta este código QR en el evento', 20, yPosition + 25);
                    doc.text('Broders Dev Club - Sistema de Venta de Entradas', 20, yPosition + 35);
                    doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, 20, yPosition + 45);
                    
                    // Descargar PDF
                    doc.save(`Entrada_${order.orderId}.pdf`);
                    this.notifications.success('¡Entrada descargada exitosamente!');
                    
                } catch (error) {
                    console.error('Error generando QR:', error);
                    // Generar PDF sin QR
                    doc.setFontSize(10);
                    doc.setTextColor(128, 128, 128);
                    doc.text('Código QR: ' + qrData, 20, yPosition + 15);
                    doc.text('Presenta este código en el evento', 20, yPosition + 25);
                    doc.text('Broders Dev Club - Sistema de Venta de Entradas', 20, yPosition + 35);
                    doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, 20, yPosition + 45);
                    
                    doc.save(`Entrada_${order.orderId}.pdf`);
                    this.notifications.success('¡Entrada descargada exitosamente!');
                }
            }, 500);
            
        } catch (error) {
            console.error('Error generando PDF:', error);
            this.notifications.error('Error al generar la entrada: ' + error.message);
        }
    }

    // =============================================
    // UTILIDADES
    // =============================================

    updateUI() {
        const loginBtn = document.getElementById('loginBtn');
        const userInfo = document.getElementById('userInfo');
        const userName = document.getElementById('userName');
        const adminPanel = document.getElementById('adminPanel');

        if (this.currentUser && this.currentUser.role === 'admin') {
            if (loginBtn) loginBtn.style.display = 'none';
            if (userInfo) userInfo.style.display = 'flex';
            if (userName) userName.textContent = this.currentUser.name;
            if (adminPanel) adminPanel.style.display = 'block';
        } else {
            if (loginBtn) loginBtn.style.display = 'block';
            if (userInfo) userInfo.style.display = 'none';
            if (adminPanel) adminPanel.style.display = 'none';
        }

        this.updateCartUI();
    }

    updateCartUI() {
        console.log('🔄 Actualizando UI del carrito...');
        console.log('Carrito actual:', this.cart);
        
        const cartCount = document.getElementById('cartCount');
        const totalQuantity = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        
        console.log('Total quantity:', totalQuantity);
        
        if (cartCount) {
            cartCount.textContent = totalQuantity;
            console.log('✅ Cart count actualizado:', totalQuantity);
            
            // Animar el contador si hay items
            if (totalQuantity > 0) {
                cartCount.style.animation = 'bounce 0.5s ease';
                setTimeout(() => {
                    cartCount.style.animation = '';
                }, 500);
            }
        } else {
            console.log('❌ Elemento cartCount no encontrado');
        }
        
        // También actualizar el botón del carrito si existe
        const cartBtn = document.getElementById('cartBtn');
        if (cartBtn) {
            if (totalQuantity > 0) {
                cartBtn.style.background = '#28a745';
            } else {
                cartBtn.style.background = '#4CAF50';
            }
        }
    }

    isAdmin() {
        return this.currentUser && this.currentUser.role === 'admin';
    }
}

// =============================================
// INICIALIZACIÓN
// =============================================

let app;

function initializeApp() {
    if (window.app) return; // Evitar inicialización múltiple
    
    console.log('🚀 Iniciando Broders Dev Club...');
    app = new BrodersDevClubApp();
    window.app = app;
    
    // Navegar a la página inicial
    setTimeout(() => {
        if (app && app.navigateTo) {
            app.navigateTo('home');
        }
    }, 100);
}

document.addEventListener('DOMContentLoaded', initializeApp);

// También inicializar si el DOM ya está listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

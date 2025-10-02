/* =============================================
   MÓDULO DE GESTIÓN DE EVENTOS - TICKETMASTER PRO
   ============================================= */

class EventsModule {
    constructor() {
        this.events = [];
        this.currentEvent = null;
        this.eventModal = null;
        this.buyModal = null;
        this.filters = {
            search: '',
            category: '',
            status: ''
        };
        this.init();
    }

    // Inicializar módulo
    init() {
        this.loadEvents();
        this.createModals();
        this.attachEventListeners();
        this.renderEvents();
    }

    // Cargar eventos desde almacenamiento
    loadEvents() {
        this.events = eventStorage.getAll();
    }

    // Guardar eventos
    saveEvents() {
        eventStorage.save(this.events);
    }

    // Crear modales necesarios
    createModals() {
        this.createEventModal();
        this.createBuyModal();
    }

    // Crear modal de gestión de eventos
    createEventModal() {
        const modalHTML = `
            <div id="eventModal" class="modal">
                <div class="modal-content large">
                    <div class="modal-header">
                        <h2 id="eventModalTitle" class="modal-title">
                            <i class="fas fa-calendar-plus"></i>
                            Agregar Evento
                        </h2>
                        <button class="modal-close" data-modal="eventModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <form id="eventForm">
                            <input type="hidden" id="eventId">
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label" for="eventName">Nombre del Evento:</label>
                                    <input type="text" id="eventName" class="form-control" required 
                                           placeholder="Ej: Concierto de Rock">
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="eventArtist">Artista:</label>
                                    <input type="text" id="eventArtist" class="form-control" required 
                                           placeholder="Ej: Banda Épica">
                                </div>
                            </div>

                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label" for="eventDate">Fecha:</label>
                                    <input type="date" id="eventDate" class="form-control" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="eventTime">Hora:</label>
                                    <input type="time" id="eventTime" class="form-control" required>
                                </div>
                            </div>

                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label" for="eventVenue">Lugar:</label>
                                    <input type="text" id="eventVenue" class="form-control" required 
                                           placeholder="Ej: Estadio Nacional">
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="eventCity">Ciudad:</label>
                                    <input type="text" id="eventCity" class="form-control" required 
                                           placeholder="Ej: Lima">
                                </div>
                            </div>

                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label" for="eventCategory">Categoría:</label>
                                    <select id="eventCategory" class="form-control form-select" required>
                                        <option value="">Seleccionar categoría</option>
                                        <option value="${EVENT_CATEGORIES.CONCIERTO}">Concierto</option>
                                        <option value="${EVENT_CATEGORIES.TEATRO}">Teatro</option>
                                        <option value="${EVENT_CATEGORIES.DEPORTE}">Deporte</option>
                                        <option value="${EVENT_CATEGORIES.CONFERENCIA}">Conferencia</option>
                                        <option value="${EVENT_CATEGORIES.FESTIVAL}">Festival</option>
                                        <option value="${EVENT_CATEGORIES.COMEDIA}">Comedia</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="eventImage">URL de la Imagen:</label>
                                    <input type="url" id="eventImage" class="form-control" required 
                                           placeholder="https://ejemplo.com/imagen.jpg">
                                </div>
                            </div>

                            <div class="form-group">
                                <label class="form-label" for="eventDescription">Descripción:</label>
                                <textarea id="eventDescription" class="form-control form-textarea" rows="3" 
                                          placeholder="Descripción del evento..."></textarea>
                            </div>

                            <div class="form-group">
                                <label class="form-label">
                                    <i class="fas fa-ticket-alt"></i>
                                    Zonas y Precios
                                </label>
                                <div id="zonesContainer" class="zones-container">
                                    <!-- Las zonas se agregarán dinámicamente -->
                                </div>
                                <button type="button" id="addZoneBtn" class="btn btn-secondary btn-small">
                                    <i class="fas fa-plus"></i>
                                    Agregar Zona
                                </button>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="submit" form="eventForm" class="btn btn-primary">
                            <i class="fas fa-save"></i>
                            Guardar Evento
                        </button>
                        <button type="button" class="btn btn-secondary" data-modal="eventModal">
                            <i class="fas fa-times"></i>
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>
        `;

        const modalContainer = document.getElementById('modalContainer');
        modalContainer.insertAdjacentHTML('beforeend', modalHTML);
        this.eventModal = document.getElementById('eventModal');
    }

    // Crear modal de compra
    createBuyModal() {
        const modalHTML = `
            <div id="buyModal" class="modal">
                <div class="modal-content large">
                    <div class="modal-header">
                        <h2 class="modal-title">
                            <i class="fas fa-ticket-alt"></i>
                            Seleccionar Entradas
                        </h2>
                        <button class="modal-close" data-modal="buyModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div id="buyEventInfo" class="buy-event-info">
                            <!-- Información del evento -->
                        </div>
                        <div id="buyZones" class="buy-zones">
                            <!-- Zonas disponibles -->
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button id="addToCartBtn" class="btn btn-primary" disabled>
                            <i class="fas fa-cart-plus"></i>
                            Agregar al Carrito
                        </button>
                        <button type="button" class="btn btn-secondary" data-modal="buyModal">
                            <i class="fas fa-times"></i>
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>
        `;

        const modalContainer = document.getElementById('modalContainer');
        modalContainer.insertAdjacentHTML('beforeend', modalHTML);
        this.buyModal = document.getElementById('buyModal');
    }

    // Adjuntar event listeners
    attachEventListeners() {
        // Botón agregar evento (admin)
        const addEventBtn = document.getElementById('addEventBtn');
        if (addEventBtn) {
            addEventBtn.addEventListener('click', () => {
                auth.requireAdmin(() => this.showAddEventModal());
            });
        }

        // Formulario de evento
        const eventForm = document.getElementById('eventForm');
        if (eventForm) {
            eventForm.addEventListener('submit', (e) => this.handleEventSubmit(e));
        }

        // Botón agregar zona
        const addZoneBtn = document.getElementById('addZoneBtn');
        if (addZoneBtn) {
            addZoneBtn.addEventListener('click', () => this.addZoneInput());
        }

        // Botón agregar al carrito
        const addToCartBtn = document.getElementById('addToCartBtn');
        if (addToCartBtn) {
            addToCartBtn.addEventListener('click', () => this.addToCart());
        }

        // Filtros de búsqueda
        const searchInput = document.getElementById('searchEvents');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.filters.search = e.target.value;
                this.renderEvents();
            }, 300));
        }

        const categoryFilter = document.getElementById('filterCategory');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.filters.category = e.target.value;
                this.renderEvents();
            });
        }

        // Eventos personalizados
        document.addEventListener(CUSTOM_EVENTS.USER_LOGIN, () => {
            this.renderEvents(); // Re-renderizar para mostrar botones de admin
        });

        document.addEventListener(CUSTOM_EVENTS.USER_LOGOUT, () => {
            this.renderEvents(); // Re-renderizar para ocultar botones de admin
        });
    }

    // Mostrar modal para agregar evento
    showAddEventModal() {
        document.getElementById('eventModalTitle').innerHTML = 
            '<i class="fas fa-calendar-plus"></i> Agregar Evento';
        
        // Limpiar formulario
        document.getElementById('eventForm').reset();
        document.getElementById('eventId').value = '';
        
        // Limpiar zonas y agregar zonas por defecto
        const zonesContainer = document.getElementById('zonesContainer');
        zonesContainer.innerHTML = '';
        this.addZoneInput('General', '50', '100');
        this.addZoneInput('VIP', '120', '50');
        
        this.eventModal.style.display = 'block';
    }

    // Mostrar modal para editar evento
    showEditEventModal(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        document.getElementById('eventModalTitle').innerHTML = 
            '<i class="fas fa-edit"></i> Editar Evento';

        // Llenar formulario con datos del evento
        document.getElementById('eventId').value = event.id;
        document.getElementById('eventName').value = event.name;
        document.getElementById('eventArtist').value = event.artist;
        document.getElementById('eventDate').value = event.date;
        document.getElementById('eventTime').value = event.time;
        document.getElementById('eventVenue').value = event.venue;
        document.getElementById('eventCity').value = event.city;
        document.getElementById('eventCategory').value = event.category;
        document.getElementById('eventImage').value = event.image;
        document.getElementById('eventDescription').value = event.description || '';

        // Llenar zonas
        const zonesContainer = document.getElementById('zonesContainer');
        zonesContainer.innerHTML = '';
        event.zones.forEach(zone => {
            this.addZoneInput(zone.name, zone.price, zone.stock);
        });

        this.eventModal.style.display = 'block';
    }

    // Agregar input de zona
    addZoneInput(name = '', price = '', stock = '') {
        const zonesContainer = document.getElementById('zonesContainer');
        const zoneDiv = DOMUtils.createElement('div', {
            className: 'zone-item'
        });

        zoneDiv.innerHTML = `
            <input type="text" placeholder="Nombre de la zona" value="${name}" 
                   class="form-control zone-name" required>
            <input type="number" placeholder="Precio" value="${price}" 
                   min="1" step="0.01" class="form-control zone-price" required>
            <input type="number" placeholder="Stock" value="${stock}" 
                   min="1" class="form-control zone-stock" required>
            <button type="button" class="btn btn-danger btn-icon remove-zone-btn">
                <i class="fas fa-trash"></i>
            </button>
        `;

        // Agregar listener para eliminar zona
        const removeBtn = zoneDiv.querySelector('.remove-zone-btn');
        removeBtn.addEventListener('click', () => {
            zoneDiv.remove();
        });

        zonesContainer.appendChild(zoneDiv);
    }

    // Manejar envío del formulario de evento
    async handleEventSubmit(event) {
        event.preventDefault();

        const eventId = document.getElementById('eventId').value;
        const zones = [];

        // Recopilar zonas
        document.querySelectorAll('.zone-item').forEach(zoneItem => {
            const name = zoneItem.querySelector('.zone-name').value.trim();
            const price = parseFloat(zoneItem.querySelector('.zone-price').value);
            const stock = parseInt(zoneItem.querySelector('.zone-stock').value);

            if (name && price > 0 && stock > 0) {
                zones.push({ name, price, stock });
            }
        });

        if (zones.length === 0) {
            notifications.error(MESSAGES.ERROR.NO_ZONES);
            return;
        }

        const eventData = {
            name: document.getElementById('eventName').value.trim(),
            artist: document.getElementById('eventArtist').value.trim(),
            date: document.getElementById('eventDate').value,
            time: document.getElementById('eventTime').value,
            venue: document.getElementById('eventVenue').value.trim(),
            city: document.getElementById('eventCity').value.trim(),
            category: document.getElementById('eventCategory').value,
            image: document.getElementById('eventImage').value.trim(),
            description: document.getElementById('eventDescription').value.trim(),
            zones: zones,
            status: EVENT_STATUS.ACTIVE
        };

        // Mostrar loading
        const submitBtn = event.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
        submitBtn.disabled = true;

        try {
            if (eventId) {
                // Actualizar evento existente
                await this.updateEvent(eventId, eventData);
                notifications.success(MESSAGES.SUCCESS.EVENT_UPDATED);
            } else {
                // Crear nuevo evento
                await this.addEvent(eventData);
                notifications.success(MESSAGES.SUCCESS.EVENT_ADDED);
            }

            this.closeModal('eventModal');
            this.renderEvents();

        } catch (error) {
            console.error('Error al guardar evento:', error);
            notifications.error('Error al guardar el evento');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    // Agregar nuevo evento
    async addEvent(eventData) {
        const newEvent = {
            id: Utils.generateId('event'),
            ...eventData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.events.push(newEvent);
        this.saveEvents();

        // Emitir evento
        document.dispatchEvent(new CustomEvent(CUSTOM_EVENTS.EVENT_ADD, {
            detail: newEvent
        }));

        return newEvent;
    }

    // Actualizar evento existente
    async updateEvent(eventId, eventData) {
        const index = this.events.findIndex(e => e.id === eventId);
        if (index === -1) throw new Error('Evento no encontrado');

        this.events[index] = {
            ...this.events[index],
            ...eventData,
            updatedAt: new Date().toISOString()
        };

        this.saveEvents();

        // Emitir evento
        document.dispatchEvent(new CustomEvent(CUSTOM_EVENTS.EVENT_UPDATE, {
            detail: this.events[index]
        }));

        return this.events[index];
    }

    // Eliminar evento
    async deleteEvent(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        const confirmed = await notifications.confirm(
            `¿Está seguro de eliminar el evento "${event.name}"?`,
            { title: 'Confirmar Eliminación' }
        );

        if (confirmed) {
            this.events = this.events.filter(e => e.id !== eventId);
            this.saveEvents();
            this.renderEvents();
            
            notifications.success(MESSAGES.SUCCESS.EVENT_DELETED);

            // Emitir evento
            document.dispatchEvent(new CustomEvent(CUSTOM_EVENTS.EVENT_DELETE, {
                detail: { id: eventId, event }
            }));
        }
    }

    // Renderizar eventos
    renderEvents() {
        const container = document.getElementById('eventsGrid');
        if (!container) return;

        // Filtrar eventos
        let filteredEvents = this.events.filter(event => {
            const matchesSearch = !this.filters.search || 
                event.name.toLowerCase().includes(this.filters.search.toLowerCase()) ||
                event.artist.toLowerCase().includes(this.filters.search.toLowerCase()) ||
                event.city.toLowerCase().includes(this.filters.search.toLowerCase());

            const matchesCategory = !this.filters.category || 
                event.category === this.filters.category;

            return matchesSearch && matchesCategory;
        });

        if (filteredEvents.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times"></i>
                    <h3>No hay eventos disponibles</h3>
                    <p>No se encontraron eventos que coincidan con los filtros seleccionados.</p>
                    ${auth.isAdmin() ? `
                        <button class="btn btn-primary" onclick="eventsModule.showAddEventModal()">
                            <i class="fas fa-plus"></i>
                            Agregar Primer Evento
                        </button>
                    ` : ''}
                </div>
            `;
            return;
        }

        // Renderizar eventos
        container.innerHTML = filteredEvents.map(event => {
            const minPrice = Math.min(...event.zones.map(z => z.price));
            const totalStock = event.zones.reduce((sum, z) => sum + z.stock, 0);
            const isAvailable = totalStock > 0;

            return `
                <div class="event-card fade-in" data-event-id="${event.id}">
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
                                <i class="fas fa-tag"></i>
                                <span>${Utils.capitalize(event.category)}</span>
                            </div>
                            <div class="event-detail">
                                <i class="fas fa-ticket-alt"></i>
                                <span class="${isAvailable ? 'text-success' : 'text-danger'}">
                                    ${isAvailable ? `${totalStock} disponibles` : 'Agotado'}
                                </span>
                            </div>
                        </div>
                        <div class="event-price">Desde ${Utils.formatCurrency(minPrice)}</div>
                        <div class="event-actions">
                            <button class="btn btn-primary ${!isAvailable ? 'btn-disabled' : ''}" 
                                    onclick="eventsModule.showBuyModal('${event.id}')" 
                                    ${!isAvailable ? 'disabled' : ''}>
                                <i class="fas fa-ticket-alt"></i>
                                ${isAvailable ? 'Comprar' : 'Agotado'}
                            </button>
                            ${auth.isAdmin() ? `
                                <button class="btn btn-secondary btn-small" 
                                        onclick="eventsModule.showEditEventModal('${event.id}')">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn btn-danger btn-small" 
                                        onclick="eventsModule.deleteEvent('${event.id}')">
                                    <i class="fas fa-trash"></i>
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Mostrar modal de compra
    showBuyModal(eventId) {
        this.currentEvent = this.events.find(e => e.id === eventId);
        if (!this.currentEvent) return;

        // Mostrar información del evento
        document.getElementById('buyEventInfo').innerHTML = `
            <div class="buy-event-header" style="display: flex; gap: 1rem; align-items: center; margin-bottom: 2rem;">
                <img src="${this.currentEvent.image}" alt="${this.currentEvent.name}" 
                     style="width: 100px; height: 60px; object-fit: cover; border-radius: 8px;">
                <div>
                    <h3>${Utils.escapeHtml(this.currentEvent.name)}</h3>
                    <p><strong>${Utils.escapeHtml(this.currentEvent.artist)}</strong></p>
                    <p><i class="fas fa-calendar"></i> ${Utils.formatDate(this.currentEvent.date)} - ${Utils.formatTime(this.currentEvent.time)}</p>
                    <p><i class="fas fa-map-marker-alt"></i> ${Utils.escapeHtml(this.currentEvent.venue)}, ${Utils.escapeHtml(this.currentEvent.city)}</p>
                </div>
            </div>
        `;

        // Mostrar zonas disponibles
        const buyZones = document.getElementById('buyZones');
        buyZones.innerHTML = this.currentEvent.zones.map((zone, index) => `
            <div class="zone-selector" data-zone-index="${index}" style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; border: 2px solid #e0e0e0; border-radius: 8px; margin-bottom: 1rem;">
                <div class="zone-info">
                    <h4>${Utils.escapeHtml(zone.name)}</h4>
                    <div class="zone-price" style="color: #ff3344; font-weight: 700; font-size: 1.2rem;">
                        ${Utils.formatCurrency(zone.price)}
                    </div>
                    <div class="zone-stock" style="color: #666; font-size: 0.9rem;">
                        ${zone.stock > 0 ? `${zone.stock} disponibles` : 'Agotado'}
                    </div>
                </div>
                <div class="quantity-selector" style="display: flex; align-items: center; gap: 0.5rem;">
                    <button type="button" class="btn btn-secondary btn-icon quantity-btn minus" ${zone.stock === 0 ? 'disabled' : ''}>
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" class="form-control quantity-input" value="0" min="0" max="${zone.stock}" 
                           style="width: 60px; text-align: center;" ${zone.stock === 0 ? 'disabled' : ''}>
                    <button type="button" class="btn btn-secondary btn-icon quantity-btn plus" ${zone.stock === 0 ? 'disabled' : ''}>
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
        `).join('');

        this.attachBuyListeners();
        this.buyModal.style.display = 'block';
    }

    // Adjuntar listeners para modal de compra
    attachBuyListeners() {
        // Botones de cantidad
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

        // Inputs de cantidad
        document.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('change', () => {
                this.updateAddToCartButton();
            });
        });
    }

    // Actualizar botón de agregar al carrito
    updateAddToCartButton() {
        const quantities = document.querySelectorAll('.quantity-input');
        let hasSelection = false;

        quantities.forEach(input => {
            if (parseInt(input.value) > 0) {
                hasSelection = true;
            }
        });

        document.getElementById('addToCartBtn').disabled = !hasSelection;
    }

    // Agregar al carrito
    addToCart() {
        const quantities = document.querySelectorAll('.quantity-input');
        let addedItems = [];

        quantities.forEach((input, index) => {
            const quantity = parseInt(input.value);
            if (quantity > 0) {
                const zone = this.currentEvent.zones[index];
                const cartItem = {
                    id: Utils.generateId('cart'),
                    eventId: this.currentEvent.id,
                    eventName: this.currentEvent.name,
                    eventArtist: this.currentEvent.artist,
                    eventDate: this.currentEvent.date,
                    eventTime: this.currentEvent.time,
                    eventVenue: this.currentEvent.venue,
                    eventCity: this.currentEvent.city,
                    eventImage: this.currentEvent.image,
                    zoneName: zone.name,
                    zoneIndex: index,
                    price: zone.price,
                    quantity: quantity,
                    total: zone.price * quantity
                };

                // Agregar al carrito
                cartStorage.addItem(cartItem);
                addedItems.push(`${quantity}x ${zone.name}`);

                // Reducir stock temporalmente
                this.currentEvent.zones[index].stock -= quantity;
            }
        });

        if (addedItems.length > 0) {
            // Actualizar eventos en memoria y almacenamiento
            const eventIndex = this.events.findIndex(e => e.id === this.currentEvent.id);
            if (eventIndex !== -1) {
                this.events[eventIndex] = this.currentEvent;
                this.saveEvents();
            }

            // Actualizar UI del carrito
            if (window.cartModule) {
                window.cartModule.updateCartUI();
            }

            this.closeModal('buyModal');
            notifications.success(`Agregado al carrito: ${addedItems.join(', ')}`);
            this.renderEvents(); // Re-renderizar para actualizar stock
        }
    }

    // Cerrar modal
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            
            // Limpiar formularios
            const form = modal.querySelector('form');
            if (form) {
                form.reset();
            }
        }
    }

    // Obtener evento por ID
    getEventById(eventId) {
        return this.events.find(e => e.id === eventId);
    }

    // Buscar eventos
    searchEvents(query) {
        this.filters.search = query;
        this.renderEvents();
    }

    // Filtrar por categoría
    filterByCategory(category) {
        this.filters.category = category;
        this.renderEvents();
    }

    // Obtener estadísticas
    getStats() {
        return {
            total: this.events.length,
            active: this.events.filter(e => e.zones.reduce((sum, z) => sum + z.stock, 0) > 0).length,
            soldOut: this.events.filter(e => e.zones.reduce((sum, z) => sum + z.stock, 0) === 0).length,
            categories: [...new Set(this.events.map(e => e.category))].length
        };
    }
}

// Crear instancia global
const eventsModule = new EventsModule();

// Exportar para uso global
window.eventsModule = eventsModule;

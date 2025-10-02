/* =============================================
   MÓDULO DE NAVEGACIÓN - TICKETMASTER PRO
   ============================================= */

class NavigationModule {
    constructor() {
        this.currentPage = 'home';
        this.pages = new Map();
        this.init();
    }

    // Inicializar módulo
    init() {
        this.registerPages();
        this.attachEventListeners();
        this.handleInitialRoute();
    }

    // Registrar páginas disponibles
    registerPages() {
        this.pages.set('home', {
            title: 'Inicio',
            icon: 'fas fa-home',
            component: this.createHomePage,
            requiresAuth: false
        });

        this.pages.set('events', {
            title: 'Eventos',
            icon: 'fas fa-calendar-alt',
            component: this.createEventsPage,
            requiresAuth: false
        });

        this.pages.set('admin', {
            title: 'Administración',
            icon: 'fas fa-cogs',
            component: this.createAdminPage,
            requiresAuth: true
        });
    }

    // Adjuntar event listeners
    attachEventListeners() {
        // Enlaces de navegación
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.closest('.nav-link').dataset.page;
                this.navigateTo(page);
            });
        });

        // Eventos del navegador
        window.addEventListener('hashchange', () => {
            this.handleHashChange();
        });

        window.addEventListener('popstate', () => {
            this.handlePopState();
        });

        // Eventos personalizados
        document.addEventListener(CUSTOM_EVENTS.USER_LOGIN, () => {
            this.updateNavigation();
        });

        document.addEventListener(CUSTOM_EVENTS.USER_LOGOUT, () => {
            this.updateNavigation();
            // Redirigir a home si está en página de admin
            if (this.currentPage === 'admin') {
                this.navigateTo('home');
            }
        });
    }

    // Manejar ruta inicial
    handleInitialRoute() {
        const hash = window.location.hash.slice(1);
        const page = hash || 'home';
        this.navigateTo(page, false);
    }

    // Manejar cambio de hash
    handleHashChange() {
        const hash = window.location.hash.slice(1);
        const page = hash || 'home';
        if (page !== this.currentPage) {
            this.navigateTo(page, false);
        }
    }

    // Manejar popstate
    handlePopState() {
        this.handleHashChange();
    }

    // Navegar a una página
    navigateTo(page, updateHistory = true) {
        const pageConfig = this.pages.get(page);
        
        if (!pageConfig) {
            console.warn(`Página '${page}' no encontrada`);
            this.navigateTo('home');
            return;
        }

        // Verificar autenticación si es requerida
        if (pageConfig.requiresAuth && !auth.isAdmin()) {
            notifications.warning('Debe iniciar sesión como administrador para acceder a esta página');
            auth.showLoginModal();
            return;
        }

        // Actualizar historial del navegador
        if (updateHistory) {
            window.location.hash = page;
        }

        // Actualizar página actual
        this.currentPage = page;

        // Actualizar navegación
        this.updateNavigation();

        // Cargar contenido de la página
        this.loadPageContent(pageConfig);

        // Actualizar título de la página
        document.title = `${pageConfig.title} - Broders Dev Club`;
    }

    // Actualizar navegación activa
    updateNavigation() {
        document.querySelectorAll('.nav-link').forEach(link => {
            const page = link.dataset.page;
            if (page === this.currentPage) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    // Cargar contenido de la página
    loadPageContent(pageConfig) {
        const mainContent = document.getElementById('mainContent');
        if (!mainContent) return;

        // Mostrar loader
        mainContent.innerHTML = `
            <div class="page-loading">
                <div class="spinner-large"></div>
                <p>Cargando ${pageConfig.title}...</p>
            </div>
        `;

        // Simular carga y renderizar contenido
        setTimeout(() => {
            const content = pageConfig.component.call(this);
            mainContent.innerHTML = content;
            
            // Agregar clase de animación
            mainContent.classList.add('fade-in');
            
            // Ejecutar inicialización específica de la página
            this.initializePage(this.currentPage);
            
            // Remover clase de animación después de la transición
            setTimeout(() => {
                mainContent.classList.remove('fade-in');
            }, 500);
        }, 300);
    }

    // Inicializar página específica
    initializePage(page) {
        switch (page) {
            case 'home':
                this.initializeHomePage();
                break;
            case 'events':
                this.initializeEventsPage();
                break;
            case 'admin':
                this.initializeAdminPage();
                break;
        }
    }

    // Crear página de inicio
    createHomePage() {
        return `
            <div class="home-page">
                <section class="hero-section">
                    <div class="hero-content">
                        <h1>Bienvenido a Broders Dev Club</h1>
                        <p class="hero-subtitle">La plataforma líder en venta de entradas para eventos</p>
                        <div class="hero-stats">
                            <div class="stat-item">
                                <div class="stat-number" id="totalEvents">0</div>
                                <div class="stat-label">Eventos Disponibles</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-number" id="totalTickets">0</div>
                                <div class="stat-label">Entradas Vendidas</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-number" id="happyCustomers">1,250+</div>
                                <div class="stat-label">Clientes Satisfechos</div>
                            </div>
                        </div>
                        <div class="hero-actions">
                            <button class="btn btn-primary btn-large" onclick="navigationModule.navigateTo('events')">
                                <i class="fas fa-calendar-alt"></i>
                                Ver Eventos
                            </button>
                            ${!auth.isLoggedIn() ? `
                                <button class="btn btn-outline btn-large" onclick="auth.showLoginModal()">
                                    <i class="fas fa-sign-in-alt"></i>
                                    Acceso Admin
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </section>

                <section class="features-section">
                    <div class="section-header">
                        <h2>¿Por qué elegir Broders Dev Club?</h2>
                        <p>Ofrecemos la mejor experiencia en compra de entradas</p>
                    </div>
                    <div class="features-grid">
                        <div class="feature-card">
                            <div class="feature-icon">
                                <i class="fas fa-shield-alt"></i>
                            </div>
                            <h3>Compra Segura</h3>
                            <p>Transacciones protegidas con la más alta seguridad</p>
                        </div>
                        <div class="feature-card">
                            <div class="feature-icon">
                                <i class="fas fa-mobile-alt"></i>
                            </div>
                            <h3>Entradas Digitales</h3>
                            <p>Recibe tus entradas al instante en formato PDF con QR</p>
                        </div>
                        <div class="feature-card">
                            <div class="feature-icon">
                                <i class="fas fa-headset"></i>
                            </div>
                            <h3>Soporte 24/7</h3>
                            <p>Atención al cliente disponible las 24 horas del día</p>
                        </div>
                        <div class="feature-card">
                            <div class="feature-icon">
                                <i class="fas fa-tags"></i>
                            </div>
                            <h3>Mejores Precios</h3>
                            <p>Precios competitivos sin comisiones ocultas</p>
                        </div>
                    </div>
                </section>

                <section class="upcoming-events-section">
                    <div class="section-header">
                        <h2>Próximos Eventos Destacados</h2>
                        <p>No te pierdas los mejores eventos de la temporada</p>
                    </div>
                    <div id="featuredEvents" class="featured-events">
                        <!-- Los eventos destacados se cargarán aquí -->
                    </div>
                    <div class="section-actions">
                        <button class="btn btn-primary" onclick="navigationModule.navigateTo('events')">
                            <i class="fas fa-calendar-alt"></i>
                            Ver Todos los Eventos
                        </button>
                    </div>
                </section>
            </div>
        `;
    }

    // Crear página de eventos
    createEventsPage() {
        return `
            <div class="events-page">
                <section class="events-section">
                    <div class="section-header">
                        <h2><i class="fas fa-calendar-alt"></i> Todos los Eventos</h2>
                        <div class="filters">
                            <input type="text" id="searchEvents" class="form-control" placeholder="Buscar eventos...">
                            <select id="filterCategory" class="form-control form-select">
                                <option value="">Todas las categorías</option>
                                <option value="${EVENT_CATEGORIES.CONCIERTO}">Conciertos</option>
                                <option value="${EVENT_CATEGORIES.TEATRO}">Teatro</option>
                                <option value="${EVENT_CATEGORIES.DEPORTE}">Deportes</option>
                                <option value="${EVENT_CATEGORIES.CONFERENCIA}">Conferencias</option>
                                <option value="${EVENT_CATEGORIES.FESTIVAL}">Festivales</option>
                                <option value="${EVENT_CATEGORIES.COMEDIA}">Comedia</option>
                            </select>
                        </div>
                    </div>
                    <div id="eventsGrid" class="events-grid">
                        <!-- Los eventos se cargarán aquí -->
                    </div>
                </section>
            </div>
        `;
    }

    // Crear página de administración
    createAdminPage() {
        return `
            <div class="admin-page">
                <section class="admin-dashboard">
                    <div class="section-header">
                        <h2><i class="fas fa-tachometer-alt"></i> Panel de Administración</h2>
                        <p>Gestiona eventos y configuraciones del sistema</p>
                    </div>
                    
                    <div class="admin-stats">
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-calendar-alt"></i>
                            </div>
                            <div class="stat-info">
                                <div class="stat-number" id="adminTotalEvents">0</div>
                                <div class="stat-label">Total Eventos</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-ticket-alt"></i>
                            </div>
                            <div class="stat-info">
                                <div class="stat-number" id="adminActiveEvents">0</div>
                                <div class="stat-label">Eventos Activos</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-exclamation-triangle"></i>
                            </div>
                            <div class="stat-info">
                                <div class="stat-number" id="adminSoldOutEvents">0</div>
                                <div class="stat-label">Eventos Agotados</div>
                            </div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-icon">
                                <i class="fas fa-tags"></i>
                            </div>
                            <div class="stat-info">
                                <div class="stat-number" id="adminCategories">0</div>
                                <div class="stat-label">Categorías</div>
                            </div>
                        </div>
                    </div>

                    <div class="admin-actions-grid">
                        <div class="admin-action-card">
                            <div class="action-icon">
                                <i class="fas fa-plus-circle"></i>
                            </div>
                            <h3>Agregar Evento</h3>
                            <p>Crear un nuevo evento con zonas y precios</p>
                            <button class="btn btn-primary" onclick="eventsModule.showAddEventModal()">
                                <i class="fas fa-plus"></i>
                                Nuevo Evento
                            </button>
                        </div>
                        
                        <div class="admin-action-card">
                            <div class="action-icon">
                                <i class="fas fa-list-ul"></i>
                            </div>
                            <h3>Gestionar Eventos</h3>
                            <p>Editar, eliminar y administrar eventos existentes</p>
                            <button class="btn btn-secondary" onclick="navigationModule.navigateTo('events')">
                                <i class="fas fa-cogs"></i>
                                Gestionar
                            </button>
                        </div>
                        
                        <div class="admin-action-card">
                            <div class="action-icon">
                                <i class="fas fa-chart-bar"></i>
                            </div>
                            <h3>Reportes</h3>
                            <p>Ver estadísticas y reportes de ventas</p>
                            <button class="btn btn-info" onclick="navigationModule.showReports()">
                                <i class="fas fa-chart-line"></i>
                                Ver Reportes
                            </button>
                        </div>
                        
                        <div class="admin-action-card">
                            <div class="action-icon">
                                <i class="fas fa-cog"></i>
                            </div>
                            <h3>Configuración</h3>
                            <p>Ajustar configuraciones del sistema</p>
                            <button class="btn btn-secondary" onclick="navigationModule.showSettings()">
                                <i class="fas fa-sliders-h"></i>
                                Configurar
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        `;
    }

    // Inicializar página de inicio
    initializeHomePage() {
        // Actualizar estadísticas
        const stats = eventsModule.getStats();
        document.getElementById('totalEvents').textContent = stats.total;
        document.getElementById('totalTickets').textContent = '2,847'; // Simulado

        // Cargar eventos destacados
        this.loadFeaturedEvents();
    }

    // Inicializar página de eventos
    initializeEventsPage() {
        // Re-renderizar eventos
        eventsModule.renderEvents();
    }

    // Inicializar página de administración
    initializeAdminPage() {
        // Actualizar estadísticas de admin
        const stats = eventsModule.getStats();
        document.getElementById('adminTotalEvents').textContent = stats.total;
        document.getElementById('adminActiveEvents').textContent = stats.active;
        document.getElementById('adminSoldOutEvents').textContent = stats.soldOut;
        document.getElementById('adminCategories').textContent = stats.categories;
    }

    // Cargar eventos destacados
    loadFeaturedEvents() {
        const featuredEventsContainer = document.getElementById('featuredEvents');
        const events = eventsModule.events.slice(0, 3); // Primeros 3 eventos

        if (events.length === 0) {
            featuredEventsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times"></i>
                    <h3>No hay eventos destacados</h3>
                    <p>Los eventos aparecerán aquí cuando estén disponibles</p>
                </div>
            `;
            return;
        }

        featuredEventsContainer.innerHTML = events.map(event => {
            const minPrice = Math.min(...event.zones.map(z => z.price));
            const totalStock = event.zones.reduce((sum, z) => sum + z.stock, 0);

            return `
                <div class="featured-event-card" data-event-id="${event.id}">
                    <div class="featured-event-image">
                        <img src="${event.image}" alt="${event.name}" 
                             onerror="this.src='https://via.placeholder.com/300x200?text=Evento'">
                        <div class="event-badge">
                            <i class="fas fa-fire"></i>
                            Destacado
                        </div>
                    </div>
                    <div class="featured-event-content">
                        <h3>${Utils.escapeHtml(event.name)}</h3>
                        <p class="event-artist">${Utils.escapeHtml(event.artist)}</p>
                        <div class="event-info">
                            <p><i class="fas fa-calendar"></i> ${Utils.formatDate(event.date)}</p>
                            <p><i class="fas fa-map-marker-alt"></i> ${Utils.escapeHtml(event.city)}</p>
                        </div>
                        <div class="event-price">Desde ${Utils.formatCurrency(minPrice)}</div>
                        <button class="btn btn-primary btn-full" 
                                onclick="eventsModule.showBuyModal('${event.id}')"
                                ${totalStock === 0 ? 'disabled' : ''}>
                            <i class="fas fa-ticket-alt"></i>
                            ${totalStock > 0 ? 'Comprar Ahora' : 'Agotado'}
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Mostrar reportes (placeholder)
    showReports() {
        notifications.info('Función de reportes en desarrollo', {
            title: 'Próximamente',
            duration: 2000
        });
    }

    // Mostrar configuración (placeholder)
    showSettings() {
        notifications.info('Función de configuración en desarrollo', {
            title: 'Próximamente',
            duration: 2000
        });
    }

    // Obtener página actual
    getCurrentPage() {
        return this.currentPage;
    }

    // Verificar si una página existe
    pageExists(page) {
        return this.pages.has(page);
    }

    // Obtener configuración de página
    getPageConfig(page) {
        return this.pages.get(page);
    }
}

// Crear instancia global
const navigationModule = new NavigationModule();

// Exportar para uso global
window.navigationModule = navigationModule;

// Agregar estilos CSS específicos para navegación
const navigationStyles = `
    .page-loading {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 4rem 2rem;
        color: #666;
    }

    .page-loading p {
        margin-top: 1rem;
        font-size: 1.1rem;
    }

    /* Página de inicio */
    .hero-section {
        background: linear-gradient(135deg, rgba(255, 51, 68, 0.9), rgba(63, 81, 181, 0.9)),
                    url('https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=1200') center/cover;
        color: white;
        padding: 4rem 2rem;
        text-align: center;
        border-radius: var(--border-radius);
        margin-bottom: 3rem;
    }

    .hero-content h1 {
        font-size: 3rem;
        margin-bottom: 1rem;
        font-weight: 700;
    }

    .hero-subtitle {
        font-size: 1.3rem;
        margin-bottom: 3rem;
        opacity: 0.9;
    }

    .hero-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 2rem;
        margin-bottom: 3rem;
    }

    .stat-item {
        text-align: center;
    }

    .stat-number {
        font-size: 2.5rem;
        font-weight: 700;
        margin-bottom: 0.5rem;
    }

    .stat-label {
        font-size: 1rem;
        opacity: 0.8;
    }

    .hero-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        flex-wrap: wrap;
    }

    .features-section {
        margin-bottom: 4rem;
    }

    .features-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 2rem;
        margin-top: 2rem;
    }

    .feature-card {
        background: white;
        padding: 2rem;
        border-radius: var(--border-radius);
        text-align: center;
        box-shadow: var(--shadow-light);
        transition: var(--transition);
    }

    .feature-card:hover {
        transform: translateY(-5px);
        box-shadow: var(--shadow-heavy);
    }

    .feature-icon {
        font-size: 3rem;
        color: var(--primary-color);
        margin-bottom: 1rem;
    }

    .feature-card h3 {
        margin-bottom: 1rem;
        color: var(--dark-color);
    }

    .feature-card p {
        color: #666;
        line-height: 1.6;
    }

    .featured-events {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 2rem;
        margin-top: 2rem;
    }

    .featured-event-card {
        background: white;
        border-radius: var(--border-radius);
        overflow: hidden;
        box-shadow: var(--shadow-light);
        transition: var(--transition);
    }

    .featured-event-card:hover {
        transform: translateY(-5px);
        box-shadow: var(--shadow-heavy);
    }

    .featured-event-image {
        position: relative;
        height: 200px;
        overflow: hidden;
    }

    .featured-event-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .event-badge {
        position: absolute;
        top: 1rem;
        right: 1rem;
        background: var(--primary-color);
        color: white;
        padding: 0.5rem 1rem;
        border-radius: 25px;
        font-size: 0.8rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 0.3rem;
    }

    .featured-event-content {
        padding: 1.5rem;
    }

    .featured-event-content h3 {
        margin-bottom: 0.5rem;
        color: var(--dark-color);
    }

    .featured-event-content .event-artist {
        color: var(--primary-color);
        font-weight: 600;
        margin-bottom: 1rem;
    }

    .event-info {
        margin-bottom: 1rem;
    }

    .event-info p {
        margin: 0.3rem 0;
        color: #666;
        font-size: 0.9rem;
    }

    .event-info i {
        width: 16px;
        color: var(--primary-color);
    }

    .featured-event-content .event-price {
        font-size: 1.2rem;
        font-weight: 700;
        color: var(--success-color);
        margin-bottom: 1rem;
    }

    /* Página de administración */
    .admin-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1.5rem;
        margin-bottom: 3rem;
    }

    .stat-card {
        background: white;
        padding: 1.5rem;
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-light);
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .stat-card .stat-icon {
        font-size: 2.5rem;
        color: var(--primary-color);
    }

    .stat-info .stat-number {
        font-size: 2rem;
        font-weight: 700;
        color: var(--dark-color);
        margin-bottom: 0.2rem;
    }

    .stat-info .stat-label {
        color: #666;
        font-size: 0.9rem;
    }

    .admin-actions-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 2rem;
    }

    .admin-action-card {
        background: white;
        padding: 2rem;
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-light);
        text-align: center;
        transition: var(--transition);
    }

    .admin-action-card:hover {
        transform: translateY(-3px);
        box-shadow: var(--shadow-heavy);
    }

    .admin-action-card .action-icon {
        font-size: 3rem;
        color: var(--primary-color);
        margin-bottom: 1rem;
    }

    .admin-action-card h3 {
        margin-bottom: 1rem;
        color: var(--dark-color);
    }

    .admin-action-card p {
        color: #666;
        margin-bottom: 2rem;
        line-height: 1.6;
    }

    .section-actions {
        text-align: center;
        margin-top: 2rem;
    }

    @media (max-width: 768px) {
        .hero-content h1 {
            font-size: 2rem;
        }

        .hero-subtitle {
            font-size: 1.1rem;
        }

        .hero-stats {
            grid-template-columns: 1fr;
            gap: 1rem;
        }

        .hero-actions {
            flex-direction: column;
            align-items: center;
        }

        .features-grid {
            grid-template-columns: 1fr;
        }

        .featured-events {
            grid-template-columns: 1fr;
        }

        .admin-stats {
            grid-template-columns: repeat(2, 1fr);
        }

        .admin-actions-grid {
            grid-template-columns: 1fr;
        }
    }
`;

// Agregar estilos al documento
const navigationStyleSheet = document.createElement('style');
navigationStyleSheet.textContent = navigationStyles;
document.head.appendChild(navigationStyleSheet);

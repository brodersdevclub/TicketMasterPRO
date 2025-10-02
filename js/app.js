/* =============================================
   APLICACIÓN PRINCIPAL - TICKETMASTER PRO
   ============================================= */

class TicketMasterApp {
    constructor() {
        this.isInitialized = false;
        this.modules = new Map();
        this.init();
    }

    // Inicializar aplicación
    async init() {
        try {
            // Mostrar loader
            this.showLoader();

            // Verificar dependencias
            await this.checkDependencies();

            // Registrar módulos
            this.registerModules();

            // Inicializar módulos
            await this.initializeModules();

            // Configurar eventos globales
            this.setupGlobalEvents();

            // Configurar manejo de errores
            this.setupErrorHandling();

            // Marcar como inicializado
            this.isInitialized = true;

            // Ocultar loader
            this.hideLoader();

            // Mostrar notificación de bienvenida
            this.showWelcomeMessage();

            console.log('✅ Broders Dev Club inicializado correctamente');

        } catch (error) {
            console.error('❌ Error al inicializar Broders Dev Club:', error);
            this.handleInitializationError(error);
        }
    }

    // Mostrar loader de la aplicación
    showLoader() {
        const loader = document.getElementById('pageLoader');
        if (loader) {
            loader.classList.remove('hidden');
        }
    }

    // Ocultar loader de la aplicación
    hideLoader() {
        const loader = document.getElementById('pageLoader');
        if (loader) {
            setTimeout(() => {
                loader.classList.add('hidden');
                // Remover del DOM después de la animación
                setTimeout(() => {
                    if (loader.parentNode) {
                        loader.parentNode.removeChild(loader);
                    }
                }, 500);
            }, APP_CONFIG.ui.loaderDelay);
        }
    }

    // Verificar dependencias necesarias
    async checkDependencies() {
        const dependencies = [
            { name: 'jsPDF', check: () => window.jspdf },
            { name: 'QRCode', check: () => window.QRCode },
            { name: 'localStorage', check: () => typeof Storage !== 'undefined' }
        ];

        const missing = dependencies.filter(dep => !dep.check());
        
        if (missing.length > 0) {
            throw new Error(`Dependencias faltantes: ${missing.map(d => d.name).join(', ')}`);
        }

        // Verificar funcionalidades del navegador
        const features = Utils.checkFeatureSupport();
        if (!features.localStorage) {
            console.warn('⚠️ LocalStorage no disponible, algunas funciones pueden no funcionar');
        }
    }

    // Registrar módulos de la aplicación
    registerModules() {
        this.modules.set('auth', window.auth);
        this.modules.set('events', window.eventsModule);
        this.modules.set('cart', window.cartModule);
        this.modules.set('payment', window.paymentModule);
        this.modules.set('navigation', window.navigationModule);
        this.modules.set('notifications', window.notifications);
        this.modules.set('storage', window.storage);
    }

    // Inicializar módulos
    async initializeModules() {
        const initPromises = [];

        // Los módulos ya se inicializan automáticamente al cargar
        // Aquí podemos hacer configuraciones adicionales si es necesario

        await Promise.all(initPromises);
    }

    // Configurar eventos globales
    setupGlobalEvents() {
        // Evento de carga completa del DOM
        document.addEventListener('DOMContentLoaded', () => {
            this.onDOMContentLoaded();
        });

        // Eventos de ventana
        window.addEventListener('beforeunload', (e) => {
            this.onBeforeUnload(e);
        });

        window.addEventListener('online', () => {
            notifications.success('Conexión restaurada', { duration: 2000 });
        });

        window.addEventListener('offline', () => {
            notifications.warning('Sin conexión a internet', { persistent: true });
        });

        // Eventos de teclado globales
        document.addEventListener('keydown', (e) => {
            this.handleGlobalKeydown(e);
        });

        // Eventos personalizados de la aplicación
        document.addEventListener(CUSTOM_EVENTS.USER_LOGIN, (e) => {
            this.onUserLogin(e.detail);
        });

        document.addEventListener(CUSTOM_EVENTS.USER_LOGOUT, () => {
            this.onUserLogout();
        });

        document.addEventListener(CUSTOM_EVENTS.CART_UPDATE, (e) => {
            this.onCartUpdate(e.detail);
        });

        document.addEventListener(CUSTOM_EVENTS.PAYMENT_SUCCESS, (e) => {
            this.onPaymentSuccess(e.detail);
        });

        // Eventos de modal
        document.addEventListener('click', (e) => {
            this.handleModalEvents(e);
        });
    }

    // Configurar manejo de errores
    setupErrorHandling() {
        // Errores JavaScript no capturados
        window.addEventListener('error', (e) => {
            console.error('Error no capturado:', e.error);
            this.handleGlobalError(e.error);
        });

        // Promesas rechazadas no capturadas
        window.addEventListener('unhandledrejection', (e) => {
            console.error('Promesa rechazada no capturada:', e.reason);
            this.handleGlobalError(e.reason);
        });
    }

    // Manejar carga completa del DOM
    onDOMContentLoaded() {
        // Configurar tooltips
        this.initializeTooltips();

        // Configurar lazy loading de imágenes
        this.initializeLazyLoading();

        // Configurar accesibilidad
        this.setupAccessibility();
    }

    // Manejar antes de cerrar la ventana
    onBeforeUnload(event) {
        // Verificar si hay cambios sin guardar
        const hasUnsavedChanges = this.checkUnsavedChanges();
        
        if (hasUnsavedChanges) {
            const message = '¿Estás seguro de que quieres salir? Hay cambios sin guardar.';
            event.returnValue = message;
            return message;
        }
    }

    // Manejar teclas globales
    handleGlobalKeydown(event) {
        // Esc para cerrar modales
        if (event.key === 'Escape') {
            this.closeTopModal();
        }

        // Ctrl+K para búsqueda rápida
        if (event.ctrlKey && event.key === 'k') {
            event.preventDefault();
            this.openQuickSearch();
        }

        // F1 para ayuda
        if (event.key === 'F1') {
            event.preventDefault();
            this.showHelp();
        }
    }

    // Manejar eventos de modal
    handleModalEvents(event) {
        // Cerrar modal al hacer clic en el overlay
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }

        // Cerrar modal con botones de cerrar
        if (event.target.matches('[data-modal]')) {
            const modalId = event.target.dataset.modal;
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.style.display = 'none';
            }
        }
    }

    // Eventos de usuario
    onUserLogin(userData) {
        console.log('Usuario logueado:', userData);
        
        // Actualizar configuraciones de usuario
        this.updateUserSettings(userData);
        
        // Registrar actividad
        this.logActivity('user_login', userData);
    }

    onUserLogout() {
        console.log('Usuario deslogueado');
        
        // Limpiar configuraciones de usuario
        this.clearUserSettings();
        
        // Registrar actividad
        this.logActivity('user_logout');
    }

    onCartUpdate(cartData) {
        // Actualizar indicadores visuales
        this.updateCartIndicators(cartData);
        
        // Guardar en almacenamiento
        if (cartData.action === 'add') {
            this.logActivity('cart_add_item', cartData.item);
        }
    }

    onPaymentSuccess(paymentData) {
        console.log('Pago exitoso:', paymentData);
        
        // Registrar venta
        this.logSale(paymentData);
        
        // Actualizar estadísticas
        this.updateSalesStats(paymentData);
    }

    // Inicializar tooltips
    initializeTooltips() {
        const tooltips = document.querySelectorAll('[data-tooltip]');
        tooltips.forEach(element => {
            element.addEventListener('mouseenter', (e) => {
                this.showTooltip(e.target, e.target.dataset.tooltip);
            });
            element.addEventListener('mouseleave', () => {
                this.hideTooltip();
            });
        });
    }

    // Inicializar lazy loading
    initializeLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        observer.unobserve(img);
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    }

    // Configurar accesibilidad
    setupAccessibility() {
        // Agregar atributos ARIA donde sea necesario
        document.querySelectorAll('button').forEach(button => {
            if (!button.getAttribute('aria-label') && !button.textContent.trim()) {
                const icon = button.querySelector('i');
                if (icon) {
                    button.setAttribute('aria-label', this.getIconDescription(icon.className));
                }
            }
        });

        // Configurar navegación por teclado
        this.setupKeyboardNavigation();
    }

    // Configurar navegación por teclado
    setupKeyboardNavigation() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-navigation');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-navigation');
        });
    }

    // Cerrar modal superior
    closeTopModal() {
        const openModals = document.querySelectorAll('.modal[style*="block"]');
        if (openModals.length > 0) {
            const topModal = openModals[openModals.length - 1];
            topModal.style.display = 'none';
        }
    }

    // Abrir búsqueda rápida
    openQuickSearch() {
        const searchInput = document.getElementById('searchEvents');
        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
    }

    // Mostrar ayuda
    showHelp() {
        notifications.info('Atajos de teclado:\n• Esc: Cerrar modal\n• Ctrl+K: Búsqueda rápida\n• F1: Ayuda', {
            title: 'Ayuda',
            duration: 5000
        });
    }

    // Verificar cambios sin guardar
    checkUnsavedChanges() {
        // Verificar formularios con cambios
        const forms = document.querySelectorAll('form');
        for (const form of forms) {
            if (form.dataset.changed === 'true') {
                return true;
            }
        }
        return false;
    }

    // Mostrar mensaje de bienvenida
    showWelcomeMessage() {
        const isFirstVisit = !storage.exists('first_visit');
        
        if (isFirstVisit) {
            storage.set('first_visit', new Date().toISOString());
            
            setTimeout(() => {
                notifications.success('¡Bienvenido a Broders Dev Club!', {
                    title: 'Bienvenido',
                    duration: 4000
                });
            }, 2000);
        }
    }

    // Manejar error de inicialización
    handleInitializationError(error) {
        this.hideLoader();
        
        const errorMessage = `
            <div class="error-page">
                <div class="error-content">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h2>Error de Inicialización</h2>
                    <p>No se pudo cargar la aplicación correctamente.</p>
                    <p class="error-details">${error.message}</p>
                    <button class="btn btn-primary" onclick="location.reload()">
                        <i class="fas fa-redo"></i>
                        Reintentar
                    </button>
                </div>
            </div>
        `;
        
        document.getElementById('mainContent').innerHTML = errorMessage;
    }

    // Manejar errores globales
    handleGlobalError(error) {
        console.error('Error global:', error);
        
        // No mostrar notificaciones para errores menores
        if (error.name === 'TypeError' || error.name === 'ReferenceError') {
            return;
        }
        
        notifications.error('Ha ocurrido un error inesperado', {
            title: 'Error',
            duration: 3000
        });
    }

    // Actualizar configuraciones de usuario
    updateUserSettings(userData) {
        const settings = settingsStorage.getSettings();
        settings.lastLogin = userData.loginTime;
        settingsStorage.saveSettings(settings);
    }

    // Limpiar configuraciones de usuario
    clearUserSettings() {
        // Mantener configuraciones básicas, solo limpiar datos de sesión
        const settings = settingsStorage.getSettings();
        delete settings.lastLogin;
        settingsStorage.saveSettings(settings);
    }

    // Actualizar indicadores del carrito
    updateCartIndicators(cartData) {
        // Actualizar contador del carrito
        const cartCount = document.getElementById('cartCount');
        if (cartCount && cartData.action === 'add') {
            cartCount.classList.add('bounce');
            setTimeout(() => {
                cartCount.classList.remove('bounce');
            }, 500);
        }
    }

    // Registrar actividad
    logActivity(action, data = null) {
        const activity = {
            action,
            data,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };
        
        console.log('Actividad registrada:', activity);
        
        // En una aplicación real, esto se enviaría a un servidor
        // analytics.track(activity);
    }

    // Registrar venta
    logSale(paymentData) {
        const sale = {
            orderId: paymentData.orderId,
            total: paymentData.total,
            items: paymentData.items.length,
            method: paymentData.method,
            timestamp: paymentData.timestamp
        };
        
        // Guardar en almacenamiento local para estadísticas
        const sales = storage.get('sales', []);
        sales.push(sale);
        storage.set('sales', sales);
        
        console.log('Venta registrada:', sale);
    }

    // Actualizar estadísticas de ventas
    updateSalesStats(paymentData) {
        const stats = storage.get('sales_stats', {
            totalSales: 0,
            totalRevenue: 0,
            totalTickets: 0
        });
        
        stats.totalSales += 1;
        stats.totalRevenue += paymentData.total;
        stats.totalTickets += paymentData.items.reduce((sum, item) => sum + item.quantity, 0);
        
        storage.set('sales_stats', stats);
    }

    // Mostrar tooltip
    showTooltip(element, text) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip-popup';
        tooltip.textContent = text;
        
        document.body.appendChild(tooltip);
        
        const rect = element.getBoundingClientRect();
        tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = rect.top - tooltip.offsetHeight - 10 + 'px';
        
        setTimeout(() => tooltip.classList.add('show'), 10);
    }

    // Ocultar tooltip
    hideTooltip() {
        const tooltip = document.querySelector('.tooltip-popup');
        if (tooltip) {
            tooltip.remove();
        }
    }

    // Obtener descripción de icono
    getIconDescription(iconClass) {
        const iconMap = {
            'fa-plus': 'Agregar',
            'fa-edit': 'Editar',
            'fa-trash': 'Eliminar',
            'fa-save': 'Guardar',
            'fa-times': 'Cerrar',
            'fa-search': 'Buscar',
            'fa-cart-plus': 'Agregar al carrito',
            'fa-credit-card': 'Pagar'
        };
        
        for (const [icon, description] of Object.entries(iconMap)) {
            if (iconClass.includes(icon)) {
                return description;
            }
        }
        
        return 'Botón';
    }

    // Obtener estadísticas de la aplicación
    getAppStats() {
        const events = eventsModule.getStats();
        const cart = cartModule.getSummary();
        const sales = storage.get('sales_stats', {
            totalSales: 0,
            totalRevenue: 0,
            totalTickets: 0
        });
        
        return {
            events,
            cart,
            sales,
            uptime: Date.now() - this.startTime,
            modules: this.modules.size,
            isInitialized: this.isInitialized
        };
    }

    // Exportar datos de la aplicación
    exportAppData() {
        const data = {
            version: APP_CONFIG.version,
            timestamp: new Date().toISOString(),
            events: eventStorage.getAll(),
            settings: settingsStorage.getSettings(),
            stats: this.getAppStats()
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `ticketmaster_backup_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
        
        notifications.success('Datos exportados correctamente');
    }

    // Importar datos de la aplicación
    importAppData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.events) {
                    eventStorage.save(data.events);
                }
                
                if (data.settings) {
                    settingsStorage.saveSettings(data.settings);
                }
                
                notifications.success('Datos importados correctamente');
                location.reload();
                
            } catch (error) {
                notifications.error('Error al importar datos: ' + error.message);
            }
        };
        reader.readAsText(file);
    }

    // Reiniciar aplicación
    restart() {
        notifications.confirm('¿Estás seguro de que quieres reiniciar la aplicación?', {
            title: 'Confirmar Reinicio'
        }).then((confirmed) => {
            if (confirmed) {
                location.reload();
            }
        });
    }

    // Limpiar todos los datos
    clearAllData() {
        notifications.confirm('¿Estás seguro de que quieres eliminar todos los datos? Esta acción no se puede deshacer.', {
            title: 'Confirmar Eliminación'
        }).then((confirmed) => {
            if (confirmed) {
                storage.clear();
                notifications.success('Todos los datos han sido eliminados');
                setTimeout(() => location.reload(), 1000);
            }
        });
    }
}

// Inicializar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TicketMasterApp();
});

// Exportar para uso global
window.TicketMasterApp = TicketMasterApp;

// Agregar estilos CSS adicionales
const appStyles = `
    .error-page {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 50vh;
        padding: 2rem;
    }

    .error-content {
        text-align: center;
        max-width: 500px;
    }

    .error-content i {
        font-size: 4rem;
        color: var(--danger-color);
        margin-bottom: 1rem;
    }

    .error-content h2 {
        color: var(--dark-color);
        margin-bottom: 1rem;
    }

    .error-details {
        background: var(--light-color);
        padding: 1rem;
        border-radius: var(--border-radius-small);
        margin: 1rem 0;
        font-family: monospace;
        font-size: 0.9rem;
        color: var(--danger-color);
    }

    .tooltip-popup {
        position: absolute;
        background: var(--dark-color);
        color: white;
        padding: 0.5rem 1rem;
        border-radius: var(--border-radius-small);
        font-size: 0.8rem;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.2s;
        pointer-events: none;
    }

    .tooltip-popup.show {
        opacity: 1;
    }

    .tooltip-popup::after {
        content: '';
        position: absolute;
        top: 100%;
        left: 50%;
        margin-left: -5px;
        border-width: 5px;
        border-style: solid;
        border-color: var(--dark-color) transparent transparent transparent;
    }

    .keyboard-navigation button:focus,
    .keyboard-navigation input:focus,
    .keyboard-navigation select:focus,
    .keyboard-navigation textarea:focus {
        outline: 2px solid var(--primary-color);
        outline-offset: 2px;
    }

    .bounce {
        animation: bounce 0.5s ease;
    }

    @keyframes bounce {
        0%, 20%, 60%, 100% {
            transform: translateY(0);
        }
        40% {
            transform: translateY(-10px);
        }
        80% {
            transform: translateY(-5px);
        }
    }
`;

// Agregar estilos al documento
const appStyleSheet = document.createElement('style');
appStyleSheet.textContent = appStyles;
document.head.appendChild(appStyleSheet);

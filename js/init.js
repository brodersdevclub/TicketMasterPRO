/* =============================================
   INICIALIZACIÓN - BRODERS DEV CLUB
   ============================================= */

// Función para inicializar la aplicación
function initializeBrodersDevClub() {
    console.log('🚀 Iniciando Broders Dev Club...');
    
    // Verificar que todas las dependencias estén cargadas
    const dependencies = [
        'APP_CONFIG',
        'Utils',
        'storage',
        'eventStorage',
        'cartStorage',
        'userStorage',
        'notifications'
    ];
    
    const missing = dependencies.filter(dep => !window[dep]);
    if (missing.length > 0) {
        console.error('❌ Dependencias faltantes:', missing);
        console.log('🔄 Reintentando en 1 segundo...');
        setTimeout(initializeBrodersDevClub, 1000);
        return;
    }
    
    // Inicializar eventos por defecto si no existen
    const existingEvents = eventStorage.getAll();
    if (existingEvents.length === 0) {
        console.log('📅 Creando eventos por defecto...');
        const defaultEvents = eventStorage.getDefaultEvents();
        eventStorage.save(defaultEvents);
        console.log('✅ Eventos por defecto creados');
    }
    
    // Verificar que los módulos estén disponibles
    setTimeout(() => {
        if (window.eventsModule) {
            window.eventsModule.loadEvents();
            window.eventsModule.renderEvents();
            console.log('✅ Módulo de eventos inicializado');
        }
        
        if (window.cartModule) {
            window.cartModule.updateCartUI();
            console.log('✅ Módulo de carrito inicializado');
        }
        
        if (window.auth) {
            window.auth.updateUI();
            console.log('✅ Módulo de autenticación inicializado');
        }
        
        if (window.navigationModule) {
            console.log('✅ Módulo de navegación inicializado');
        }
        
        console.log('🎉 Broders Dev Club inicializado correctamente!');
        
        // Mostrar notificación de bienvenida
        setTimeout(() => {
            if (window.notifications) {
                notifications.success('¡Bienvenido a Broders Dev Club!', {
                    title: 'Sistema Iniciado',
                    duration: 3000
                });
            }
        }, 1000);
        
    }, 500);
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeBrodersDevClub);
} else {
    initializeBrodersDevClub();
}

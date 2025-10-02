/* =============================================
   CONSTANTES GLOBALES - TICKETMASTER PRO
   ============================================= */

// Configuración de la aplicación
const APP_CONFIG = {
    name: 'Broders Dev Club',
    version: '1.0.0',
    author: 'Broders Dev Club Team',
    description: 'Sistema de venta de entradas para eventos',
    
    // URLs y endpoints
    baseURL: window.location.origin,
    apiURL: '/api',
    
    // Configuración de almacenamiento
    storage: {
        events: 'broders_dev_club_events',
        cart: 'broders_dev_club_cart',
        user: 'broders_dev_club_user',
        settings: 'broders_dev_club_settings'
    },
    
    // Configuración de pago
    payment: {
        serviceFeePercentage: 0.10, // 10%
        processingTime: 30000, // 30 segundos
        supportedCards: ['visa', 'mastercard', 'amex']
    },
    
    // Configuración de UI
    ui: {
        animationDuration: 300,
        notificationDuration: 3000,
        loaderDelay: 1500
    }
};

// Credenciales de administrador
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};

// Tipos de eventos
const EVENT_CATEGORIES = {
    CONCIERTO: 'concierto',
    TEATRO: 'teatro',
    DEPORTE: 'deporte',
    CONFERENCIA: 'conferencia',
    FESTIVAL: 'festival',
    COMEDIA: 'comedia'
};

// Estados de eventos
const EVENT_STATUS = {
    ACTIVE: 'active',
    SOLD_OUT: 'sold_out',
    CANCELLED: 'cancelled',
    POSTPONED: 'postponed'
};

// Tipos de zona
const ZONE_TYPES = {
    GENERAL: 'general',
    VIP: 'vip',
    PALCO: 'palco',
    PLATEA: 'platea',
    BALCON: 'balcon',
    CAMPO: 'campo'
};

// Estados de pago
const PAYMENT_STATUS = {
    PENDING: 'pending',
    PROCESSING: 'processing',
    COMPLETED: 'completed',
    FAILED: 'failed',
    CANCELLED: 'cancelled'
};

// Métodos de pago
const PAYMENT_METHODS = {
    CARD: 'card',
    CASH: 'cash',
    TRANSFER: 'transfer'
};

// Tipos de tarjeta
const CARD_TYPES = {
    VISA: {
        name: 'Visa',
        pattern: /^4/,
        icon: 'fab fa-cc-visa',
        color: '#1a1f71'
    },
    MASTERCARD: {
        name: 'Mastercard',
        pattern: /^5[1-5]|^2[2-7]/,
        icon: 'fab fa-cc-mastercard',
        color: '#eb001b'
    },
    AMEX: {
        name: 'American Express',
        pattern: /^3[47]/,
        icon: 'fab fa-cc-amex',
        color: '#006fcf'
    }
};

// Mensajes del sistema
const MESSAGES = {
    SUCCESS: {
        LOGIN: '¡Bienvenido Administrador!',
        LOGOUT: 'Sesión cerrada correctamente',
        EVENT_ADDED: 'Evento agregado correctamente',
        EVENT_UPDATED: 'Evento actualizado correctamente',
        EVENT_DELETED: 'Evento eliminado correctamente',
        CART_ADDED: 'Agregado al carrito exitosamente',
        CART_REMOVED: 'Item eliminado del carrito',
        PAYMENT_SUCCESS: '¡Pago procesado exitosamente!',
        TICKET_DOWNLOADED: 'Entrada descargada correctamente'
    },
    ERROR: {
        LOGIN_FAILED: 'Credenciales incorrectas',
        INVALID_CARD: 'Número de tarjeta inválido',
        EXPIRED_CARD: 'Tarjeta vencida',
        INVALID_CVV: 'CVV inválido',
        INVALID_EMAIL: 'Email inválido',
        REQUIRED_FIELDS: 'Todos los campos son requeridos',
        NO_ZONES: 'Debe agregar al menos una zona',
        PAYMENT_FAILED: 'Error al procesar el pago',
        NETWORK_ERROR: 'Error de conexión'
    },
    INFO: {
        PROCESSING_PAYMENT: 'Procesando pago...',
        LOADING: 'Cargando...',
        EMPTY_CART: 'Tu carrito está vacío',
        NO_EVENTS: 'No hay eventos disponibles'
    }
};

// Configuración de validaciones
const VALIDATION = {
    CARD_NUMBER: {
        minLength: 13,
        maxLength: 19
    },
    CVV: {
        minLength: 3,
        maxLength: 4
    },
    EXPIRY: {
        pattern: /^\d{2}\/\d{2}$/
    },
    EMAIL: {
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    PHONE: {
        pattern: /^[\+]?[1-9][\d]{0,15}$/
    }
};

// Configuración de formato
const FORMAT = {
    CURRENCY: {
        symbol: '$',
        decimals: 2,
        locale: 'es-PE'
    },
    DATE: {
        locale: 'es-ES',
        options: {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }
    },
    TIME: {
        locale: 'es-ES',
        options: {
            hour: '2-digit',
            minute: '2-digit'
        }
    }
};

// Configuración de PDF
const PDF_CONFIG = {
    format: 'a4',
    orientation: 'portrait',
    margins: {
        top: 20,
        right: 20,
        bottom: 20,
        left: 20
    },
    colors: {
        primary: [255, 51, 68],
        secondary: [63, 81, 181],
        text: [26, 26, 26],
        gray: [100, 100, 100]
    },
    fonts: {
        title: 20,
        subtitle: 16,
        body: 12,
        small: 10
    }
};

// Configuración de QR
const QR_CONFIG = {
    width: 100,
    height: 100,
    colorDark: '#000000',
    colorLight: '#ffffff',
    correctLevel: 'M'
};

// Rutas de páginas
const ROUTES = {
    HOME: 'home',
    EVENTS: 'events',
    LOGIN: 'login',
    CART: 'cart',
    PAYMENT: 'payment',
    ADMIN: 'admin'
};

// Selectores DOM comunes
const SELECTORS = {
    MODAL: '.modal',
    MODAL_CONTENT: '.modal-content',
    MODAL_CLOSE: '.modal-close',
    FORM: 'form',
    BUTTON: 'button',
    INPUT: 'input',
    SELECT: 'select',
    TEXTAREA: 'textarea'
};

// Clases CSS comunes
const CSS_CLASSES = {
    ACTIVE: 'active',
    HIDDEN: 'hidden',
    LOADING: 'loading',
    DISABLED: 'disabled',
    SHOW: 'show',
    FADE_IN: 'fade-in',
    SLIDE_IN_LEFT: 'slide-in-left',
    SLIDE_IN_RIGHT: 'slide-in-right'
};

// Eventos personalizados
const CUSTOM_EVENTS = {
    USER_LOGIN: 'user:login',
    USER_LOGOUT: 'user:logout',
    CART_UPDATE: 'cart:update',
    EVENT_ADD: 'event:add',
    EVENT_UPDATE: 'event:update',
    EVENT_DELETE: 'event:delete',
    PAYMENT_START: 'payment:start',
    PAYMENT_SUCCESS: 'payment:success',
    PAYMENT_FAILED: 'payment:failed'
};

// Configuración de notificaciones
const NOTIFICATION_TYPES = {
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning',
    INFO: 'info'
};

// Configuración de animaciones
const ANIMATIONS = {
    FADE_IN: 'fadeIn 0.5s ease-in',
    FADE_OUT: 'fadeOut 0.5s ease-out',
    SLIDE_IN_UP: 'slideInUp 0.3s ease-out',
    SLIDE_IN_DOWN: 'slideInDown 0.3s ease-out',
    SLIDE_IN_LEFT: 'slideInLeft 0.3s ease-out',
    SLIDE_IN_RIGHT: 'slideInRight 0.3s ease-out',
    BOUNCE: 'bounce 0.5s ease',
    PULSE: 'pulse 2s infinite',
    SPIN: 'spin 1s linear infinite'
};

// Breakpoints responsivos
const BREAKPOINTS = {
    MOBILE: 480,
    TABLET: 768,
    DESKTOP: 1024,
    LARGE_DESKTOP: 1400
};

// Exportar constantes para uso global
window.APP_CONFIG = APP_CONFIG;
window.ADMIN_CREDENTIALS = ADMIN_CREDENTIALS;
window.EVENT_CATEGORIES = EVENT_CATEGORIES;
window.EVENT_STATUS = EVENT_STATUS;
window.ZONE_TYPES = ZONE_TYPES;
window.PAYMENT_STATUS = PAYMENT_STATUS;
window.PAYMENT_METHODS = PAYMENT_METHODS;
window.CARD_TYPES = CARD_TYPES;
window.MESSAGES = MESSAGES;
window.VALIDATION = VALIDATION;
window.FORMAT = FORMAT;
window.PDF_CONFIG = PDF_CONFIG;
window.QR_CONFIG = QR_CONFIG;
window.ROUTES = ROUTES;
window.SELECTORS = SELECTORS;
window.CSS_CLASSES = CSS_CLASSES;
window.CUSTOM_EVENTS = CUSTOM_EVENTS;
window.NOTIFICATION_TYPES = NOTIFICATION_TYPES;
window.ANIMATIONS = ANIMATIONS;
window.BREAKPOINTS = BREAKPOINTS;

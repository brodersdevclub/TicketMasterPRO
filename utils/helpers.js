/* =============================================
   FUNCIONES AUXILIARES - TICKETMASTER PRO
   ============================================= */

// Utilidades generales
const Utils = {
    // Generar ID único
    generateId: (prefix = '') => {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return prefix ? `${prefix}_${timestamp}_${random}` : `${timestamp}_${random}`;
    },

    // Formatear moneda
    formatCurrency: (amount, currency = FORMAT.CURRENCY) => {
        return `${currency.symbol}${parseFloat(amount).toFixed(currency.decimals)}`;
    },

    // Formatear fecha
    formatDate: (dateString, options = FORMAT.DATE) => {
        const date = new Date(dateString);
        return date.toLocaleDateString(options.locale, options.options);
    },

    // Formatear hora
    formatTime: (timeString, options = FORMAT.TIME) => {
        const [hours, minutes] = timeString.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes));
        return date.toLocaleTimeString(options.locale, options.options);
    },

    // Validar email
    validateEmail: (email) => {
        return VALIDATION.EMAIL.pattern.test(email);
    },

    // Validar teléfono
    validatePhone: (phone) => {
        return VALIDATION.PHONE.pattern.test(phone);
    },

    // Validar número de tarjeta
    validateCardNumber: (cardNumber) => {
        const cleaned = cardNumber.replace(/\s/g, '');
        return cleaned.length >= VALIDATION.CARD_NUMBER.minLength && 
               cleaned.length <= VALIDATION.CARD_NUMBER.maxLength &&
               /^\d+$/.test(cleaned);
    },

    // Validar CVV
    validateCVV: (cvv) => {
        return cvv.length >= VALIDATION.CVV.minLength && 
               cvv.length <= VALIDATION.CVV.maxLength &&
               /^\d+$/.test(cvv);
    },

    // Validar fecha de vencimiento
    validateExpiry: (expiry) => {
        if (!VALIDATION.EXPIRY.pattern.test(expiry)) return false;
        
        const [month, year] = expiry.split('/').map(Number);
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;
        
        if (month < 1 || month > 12) return false;
        if (year < currentYear || (year === currentYear && month < currentMonth)) return false;
        
        return true;
    },

    // Detectar tipo de tarjeta
    detectCardType: (cardNumber) => {
        const cleaned = cardNumber.replace(/\s/g, '');
        
        for (const [type, config] of Object.entries(CARD_TYPES)) {
            if (config.pattern.test(cleaned)) {
                return { type, ...config };
            }
        }
        
        return null;
    },

    // Formatear número de tarjeta
    formatCardNumber: (cardNumber) => {
        const cleaned = cardNumber.replace(/\s/g, '').replace(/\D/g, '');
        return cleaned.replace(/(\d{4})(?=\d)/g, '$1 ');
    },

    // Formatear fecha de vencimiento
    formatExpiry: (expiry) => {
        let value = expiry.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.substring(0, 2) + '/' + value.substring(2, 4);
        }
        return value;
    },

    // Debounce function
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Throttle function
    throttle: (func, limit) => {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Capitalizar primera letra
    capitalize: (str) => {
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    },

    // Truncar texto
    truncate: (str, length = 100) => {
        return str.length > length ? str.substring(0, length) + '...' : str;
    },

    // Escapar HTML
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

    // Generar color aleatorio
    randomColor: () => {
        return '#' + Math.floor(Math.random()*16777215).toString(16);
    },

    // Calcular distancia entre dos puntos
    calculateDistance: (lat1, lon1, lat2, lon2) => {
        const R = 6371; // Radio de la Tierra en km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    },

    // Obtener información del dispositivo
    getDeviceInfo: () => {
        const ua = navigator.userAgent;
        return {
            isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua),
            isTablet: /iPad|Android(?=.*\bMobile\b)(?=.*\bSafari\b)/i.test(ua),
            isDesktop: !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua),
            browser: ua.match(/(opera|chrome|safari|firefox|msie|trident(?=\/))\/?\s*(\d+)/i) || [],
            os: ua.match(/(Windows|Mac|Linux|Android|iOS)/i) || []
        };
    },

    // Obtener dimensiones de la ventana
    getViewportSize: () => {
        return {
            width: Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0),
            height: Math.max(document.documentElement.clientHeight || 0, window.innerHeight || 0)
        };
    },

    // Verificar si un elemento está visible
    isElementVisible: (element) => {
        const rect = element.getBoundingClientRect();
        const viewport = Utils.getViewportSize();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= viewport.height &&
            rect.right <= viewport.width
        );
    },

    // Scroll suave a un elemento
    scrollToElement: (element, offset = 0) => {
        const elementPosition = element.offsetTop - offset;
        window.scrollTo({
            top: elementPosition,
            behavior: 'smooth'
        });
    },

    // Copiar texto al portapapeles
    copyToClipboard: async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // Fallback para navegadores más antiguos
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                document.body.removeChild(textArea);
                return true;
            } catch (err) {
                document.body.removeChild(textArea);
                return false;
            }
        }
    },

    // Descargar archivo
    downloadFile: (content, filename, contentType = 'application/octet-stream') => {
        const blob = new Blob([content], { type: contentType });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    },

    // Convertir imagen a base64
    imageToBase64: (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    },

    // Redimensionar imagen
    resizeImage: (file, maxWidth, maxHeight, quality = 0.8) => {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = () => {
                const ratio = Math.min(maxWidth / img.width, maxHeight / img.height);
                canvas.width = img.width * ratio;
                canvas.height = img.height * ratio;
                
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                canvas.toBlob(resolve, 'image/jpeg', quality);
            };
            
            img.src = URL.createObjectURL(file);
        });
    },

    // Generar hash simple
    simpleHash: (str) => {
        let hash = 0;
        if (str.length === 0) return hash;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convertir a 32bit integer
        }
        return Math.abs(hash).toString(36);
    },

    // Formatear número con separadores de miles
    formatNumber: (num) => {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    },

    // Obtener parámetros de URL
    getUrlParams: () => {
        const params = {};
        const urlParams = new URLSearchParams(window.location.search);
        for (const [key, value] of urlParams) {
            params[key] = value;
        }
        return params;
    },

    // Actualizar parámetros de URL
    updateUrlParams: (params) => {
        const url = new URL(window.location);
        Object.keys(params).forEach(key => {
            if (params[key] !== null && params[key] !== undefined) {
                url.searchParams.set(key, params[key]);
            } else {
                url.searchParams.delete(key);
            }
        });
        window.history.replaceState({}, '', url);
    },

    // Verificar soporte de características
    checkFeatureSupport: () => {
        return {
            localStorage: typeof(Storage) !== "undefined",
            geolocation: "geolocation" in navigator,
            notifications: "Notification" in window,
            serviceWorker: "serviceWorker" in navigator,
            webgl: !!window.WebGLRenderingContext,
            canvas: !!document.createElement('canvas').getContext,
            webp: () => {
                const canvas = document.createElement('canvas');
                return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
            }
        };
    }
};

// Utilidades DOM
const DOMUtils = {
    // Crear elemento con atributos
    createElement: (tag, attributes = {}, content = '') => {
        const element = document.createElement(tag);
        
        Object.keys(attributes).forEach(key => {
            if (key === 'className') {
                element.className = attributes[key];
            } else if (key === 'innerHTML') {
                element.innerHTML = attributes[key];
            } else {
                element.setAttribute(key, attributes[key]);
            }
        });
        
        if (content) {
            element.textContent = content;
        }
        
        return element;
    },

    // Encontrar elemento padre con clase específica
    findParentWithClass: (element, className) => {
        while (element && !element.classList.contains(className)) {
            element = element.parentElement;
        }
        return element;
    },

    // Remover todos los hijos de un elemento
    removeAllChildren: (element) => {
        while (element.firstChild) {
            element.removeChild(element.firstChild);
        }
    },

    // Agregar clase con animación
    addClassWithAnimation: (element, className, duration = 300) => {
        element.classList.add(className);
        setTimeout(() => {
            element.classList.remove(className);
        }, duration);
    },

    // Mostrar/ocultar elemento con transición
    toggleVisibility: (element, show = null) => {
        const isVisible = element.style.display !== 'none';
        const shouldShow = show !== null ? show : !isVisible;
        
        if (shouldShow) {
            element.style.display = 'block';
            element.classList.add('fade-in');
        } else {
            element.classList.add('fade-out');
            setTimeout(() => {
                element.style.display = 'none';
                element.classList.remove('fade-out');
            }, 300);
        }
    },

    // Obtener posición de un elemento
    getElementPosition: (element) => {
        const rect = element.getBoundingClientRect();
        return {
            top: rect.top + window.scrollY,
            left: rect.left + window.scrollX,
            width: rect.width,
            height: rect.height
        };
    }
};

// Exportar utilidades
window.Utils = Utils;
window.DOMUtils = DOMUtils;

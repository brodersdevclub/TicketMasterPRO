/* =============================================
   GESTIÓN DE ALMACENAMIENTO - TICKETMASTER PRO
   ============================================= */

// Clase para gestionar el almacenamiento local
class StorageManager {
    constructor() {
        this.isSupported = this.checkSupport();
        this.prefix = 'broders_dev_club_';
    }

    // Verificar soporte de localStorage
    checkSupport() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            console.warn('localStorage no está disponible');
            return false;
        }
    }

    // Obtener clave con prefijo
    getKey(key) {
        return `${this.prefix}${key}`;
    }

    // Guardar datos
    set(key, value) {
        if (!this.isSupported) return false;
        
        try {
            const serializedValue = JSON.stringify({
                data: value,
                timestamp: Date.now(),
                version: APP_CONFIG.version
            });
            localStorage.setItem(this.getKey(key), serializedValue);
            return true;
        } catch (error) {
            console.error('Error al guardar en localStorage:', error);
            return false;
        }
    }

    // Obtener datos
    get(key, defaultValue = null) {
        if (!this.isSupported) return defaultValue;
        
        try {
            const item = localStorage.getItem(this.getKey(key));
            if (!item) return defaultValue;
            
            const parsed = JSON.parse(item);
            return parsed.data;
        } catch (error) {
            console.error('Error al leer de localStorage:', error);
            return defaultValue;
        }
    }

    // Eliminar datos
    remove(key) {
        if (!this.isSupported) return false;
        
        try {
            localStorage.removeItem(this.getKey(key));
            return true;
        } catch (error) {
            console.error('Error al eliminar de localStorage:', error);
            return false;
        }
    }

    // Limpiar todos los datos de la aplicación
    clear() {
        if (!this.isSupported) return false;
        
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
            return true;
        } catch (error) {
            console.error('Error al limpiar localStorage:', error);
            return false;
        }
    }

    // Obtener información de almacenamiento
    getStorageInfo() {
        if (!this.isSupported) return null;
        
        const keys = Object.keys(localStorage);
        const appKeys = keys.filter(key => key.startsWith(this.prefix));
        let totalSize = 0;
        
        appKeys.forEach(key => {
            totalSize += localStorage.getItem(key).length;
        });
        
        return {
            totalKeys: appKeys.length,
            totalSize: totalSize,
            sizeInKB: (totalSize / 1024).toFixed(2),
            keys: appKeys.map(key => key.replace(this.prefix, ''))
        };
    }

    // Verificar si una clave existe
    exists(key) {
        if (!this.isSupported) return false;
        return localStorage.getItem(this.getKey(key)) !== null;
    }

    // Obtener todas las claves de la aplicación
    getAllKeys() {
        if (!this.isSupported) return [];
        
        const keys = Object.keys(localStorage);
        return keys
            .filter(key => key.startsWith(this.prefix))
            .map(key => key.replace(this.prefix, ''));
    }

    // Exportar datos
    export() {
        if (!this.isSupported) return null;
        
        const data = {};
        const keys = this.getAllKeys();
        
        keys.forEach(key => {
            data[key] = this.get(key);
        });
        
        return {
            version: APP_CONFIG.version,
            timestamp: Date.now(),
            data: data
        };
    }

    // Importar datos
    import(exportedData) {
        if (!this.isSupported || !exportedData || !exportedData.data) return false;
        
        try {
            Object.keys(exportedData.data).forEach(key => {
                this.set(key, exportedData.data[key]);
            });
            return true;
        } catch (error) {
            console.error('Error al importar datos:', error);
            return false;
        }
    }
}

// Clase específica para gestionar eventos
class EventStorage {
    constructor(storage) {
        this.storage = storage;
        this.key = 'events';
    }

    // Obtener todos los eventos
    getAll() {
        return this.storage.get(this.key, this.getDefaultEvents());
    }

    // Guardar eventos
    save(events) {
        return this.storage.set(this.key, events);
    }

    // Agregar evento
    add(event) {
        const events = this.getAll();
        event.id = event.id || Utils.generateId('event');
        event.createdAt = new Date().toISOString();
        event.updatedAt = new Date().toISOString();
        events.push(event);
        return this.save(events);
    }

    // Actualizar evento
    update(eventId, updatedEvent) {
        const events = this.getAll();
        const index = events.findIndex(e => e.id === eventId);
        
        if (index !== -1) {
            events[index] = {
                ...events[index],
                ...updatedEvent,
                updatedAt: new Date().toISOString()
            };
            return this.save(events);
        }
        
        return false;
    }

    // Eliminar evento
    delete(eventId) {
        const events = this.getAll();
        const filteredEvents = events.filter(e => e.id !== eventId);
        return this.save(filteredEvents);
    }

    // Obtener evento por ID
    getById(eventId) {
        const events = this.getAll();
        return events.find(e => e.id === eventId) || null;
    }

    // Buscar eventos
    search(query) {
        const events = this.getAll();
        const searchTerm = query.toLowerCase();
        
        return events.filter(event => 
            event.name.toLowerCase().includes(searchTerm) ||
            event.artist.toLowerCase().includes(searchTerm) ||
            event.city.toLowerCase().includes(searchTerm) ||
            event.venue.toLowerCase().includes(searchTerm)
        );
    }

    // Filtrar eventos por categoría
    filterByCategory(category) {
        const events = this.getAll();
        return events.filter(event => event.category === category);
    }

    // Obtener eventos por estado
    getByStatus(status) {
        const events = this.getAll();
        return events.filter(event => {
            const totalStock = event.zones.reduce((sum, zone) => sum + zone.stock, 0);
            
            switch (status) {
                case EVENT_STATUS.ACTIVE:
                    return totalStock > 0;
                case EVENT_STATUS.SOLD_OUT:
                    return totalStock === 0;
                default:
                    return true;
            }
        });
    }

    // Eventos por defecto
    getDefaultEvents() {
        return [
            {
                id: 'event_default_1',
                name: 'Rock en el Estadio',
                artist: 'Los Rockeros',
                date: '2024-12-15',
                time: '20:00',
                venue: 'Estadio Nacional',
                city: 'Lima',
                image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400',
                description: 'El concierto de rock más esperado del año con los mejores hits',
                category: EVENT_CATEGORIES.CONCIERTO,
                status: EVENT_STATUS.ACTIVE,
                zones: [
                    { name: 'General', price: 80, stock: 500 },
                    { name: 'VIP', price: 150, stock: 100 },
                    { name: 'Palco', price: 250, stock: 50 }
                ],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 'event_default_2',
                name: 'Noche de Jazz',
                artist: 'Jazz Ensemble',
                date: '2024-11-20',
                time: '19:30',
                venue: 'Teatro Municipal',
                city: 'Lima',
                image: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=400',
                description: 'Una velada íntima con los mejores músicos de jazz del país',
                category: EVENT_CATEGORIES.CONCIERTO,
                status: EVENT_STATUS.ACTIVE,
                zones: [
                    { name: 'Platea', price: 120, stock: 200 },
                    { name: 'Balcón', price: 90, stock: 150 }
                ],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },
            {
                id: 'event_default_3',
                name: 'Festival de Verano',
                artist: 'Varios Artistas',
                date: '2024-12-31',
                time: '18:00',
                venue: 'Parque de la Exposición',
                city: 'Lima',
                image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400',
                description: 'Celebra el año nuevo con los mejores artistas nacionales e internacionales',
                category: EVENT_CATEGORIES.FESTIVAL,
                status: EVENT_STATUS.ACTIVE,
                zones: [
                    { name: 'Campo', price: 60, stock: 1000 },
                    { name: 'Tribuna', price: 100, stock: 300 },
                    { name: 'VIP', price: 200, stock: 100 }
                ],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            }
        ];
    }
}

// Clase para gestionar el carrito
class CartStorage {
    constructor(storage) {
        this.storage = storage;
        this.key = 'cart';
    }

    // Obtener items del carrito
    getItems() {
        return this.storage.get(this.key, []);
    }

    // Guardar carrito
    save(items) {
        return this.storage.set(this.key, items);
    }

    // Agregar item al carrito
    addItem(item) {
        const items = this.getItems();
        item.id = item.id || Utils.generateId('cart');
        item.addedAt = new Date().toISOString();
        items.push(item);
        return this.save(items);
    }

    // Remover item del carrito
    removeItem(itemId) {
        const items = this.getItems();
        const filteredItems = items.filter(item => item.id !== itemId);
        return this.save(filteredItems);
    }

    // Actualizar cantidad de item
    updateQuantity(itemId, quantity) {
        const items = this.getItems();
        const index = items.findIndex(item => item.id === itemId);
        
        if (index !== -1) {
            if (quantity <= 0) {
                return this.removeItem(itemId);
            } else {
                items[index].quantity = quantity;
                items[index].total = items[index].price * quantity;
                return this.save(items);
            }
        }
        
        return false;
    }

    // Limpiar carrito
    clear() {
        return this.save([]);
    }

    // Obtener total del carrito
    getTotal() {
        const items = this.getItems();
        return items.reduce((total, item) => total + item.total, 0);
    }

    // Obtener cantidad total de items
    getTotalQuantity() {
        const items = this.getItems();
        return items.reduce((total, item) => total + item.quantity, 0);
    }

    // Verificar si el carrito está vacío
    isEmpty() {
        return this.getItems().length === 0;
    }
}

// Clase para gestionar configuraciones de usuario
class UserStorage {
    constructor(storage) {
        this.storage = storage;
        this.key = 'user';
    }

    // Obtener usuario actual
    getCurrentUser() {
        return this.storage.get(this.key, null);
    }

    // Guardar usuario
    saveUser(user) {
        user.lastLogin = new Date().toISOString();
        return this.storage.set(this.key, user);
    }

    // Cerrar sesión
    logout() {
        return this.storage.remove(this.key);
    }

    // Verificar si hay usuario logueado
    isLoggedIn() {
        return this.getCurrentUser() !== null;
    }

    // Verificar si es administrador
    isAdmin() {
        const user = this.getCurrentUser();
        return user && user.role === 'admin';
    }
}

// Clase para gestionar configuraciones de la aplicación
class SettingsStorage {
    constructor(storage) {
        this.storage = storage;
        this.key = 'settings';
    }

    // Obtener configuraciones
    getSettings() {
        return this.storage.get(this.key, this.getDefaultSettings());
    }

    // Guardar configuraciones
    saveSettings(settings) {
        return this.storage.set(this.key, settings);
    }

    // Actualizar configuración específica
    updateSetting(key, value) {
        const settings = this.getSettings();
        settings[key] = value;
        return this.saveSettings(settings);
    }

    // Configuraciones por defecto
    getDefaultSettings() {
        return {
            theme: 'light',
            language: 'es',
            currency: 'PEN',
            notifications: true,
            autoSave: true,
            animationsEnabled: true,
            soundEnabled: true
        };
    }
}

// Inicializar gestores de almacenamiento
const storage = new StorageManager();
const eventStorage = new EventStorage(storage);
const cartStorage = new CartStorage(storage);
const userStorage = new UserStorage(storage);
const settingsStorage = new SettingsStorage(storage);

// Exportar para uso global
window.storage = storage;
window.eventStorage = eventStorage;
window.cartStorage = cartStorage;
window.userStorage = userStorage;
window.settingsStorage = settingsStorage;

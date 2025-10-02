/* =============================================
   SISTEMA DE NOTIFICACIONES - TICKETMASTER PRO
   ============================================= */

class NotificationSystem {
    constructor() {
        this.container = null;
        this.notifications = new Map();
        this.init();
    }

    // Inicializar el sistema
    init() {
        this.createContainer();
        this.addStyles();
    }

    // Crear contenedor de notificaciones
    createContainer() {
        this.container = document.getElementById('notificationContainer');
        if (!this.container) {
            this.container = DOMUtils.createElement('div', {
                id: 'notificationContainer',
                className: 'notification-container'
            });
            document.body.appendChild(this.container);
        }
    }

    // Agregar estilos CSS
    addStyles() {
        if (document.getElementById('notification-styles')) return;

        const styles = `
            .notification-container {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                pointer-events: none;
            }

            .notification {
                background: white;
                border-radius: 8px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
                margin-bottom: 10px;
                padding: 16px 20px;
                min-width: 300px;
                max-width: 400px;
                display: flex;
                align-items: center;
                gap: 12px;
                pointer-events: auto;
                transform: translateX(100%);
                opacity: 0;
                transition: all 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
                border-left: 4px solid #ddd;
                position: relative;
                overflow: hidden;
            }

            .notification.show {
                transform: translateX(0);
                opacity: 1;
            }

            .notification.hide {
                transform: translateX(100%);
                opacity: 0;
            }

            .notification.success {
                border-left-color: #4CAF50;
                background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
                color: white;
            }

            .notification.error {
                border-left-color: #f44336;
                background: linear-gradient(135deg, #f44336 0%, #d32f2f 100%);
                color: white;
            }

            .notification.warning {
                border-left-color: #ff9800;
                background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
                color: white;
            }

            .notification.info {
                border-left-color: #2196F3;
                background: linear-gradient(135deg, #2196F3 0%, #1976d2 100%);
                color: white;
            }

            .notification-icon {
                font-size: 20px;
                flex-shrink: 0;
            }

            .notification-content {
                flex: 1;
            }

            .notification-title {
                font-weight: 600;
                font-size: 14px;
                margin-bottom: 4px;
            }

            .notification-message {
                font-size: 13px;
                opacity: 0.9;
                line-height: 1.4;
            }

            .notification-close {
                background: none;
                border: none;
                color: inherit;
                cursor: pointer;
                padding: 4px;
                border-radius: 4px;
                opacity: 0.7;
                transition: opacity 0.2s;
                flex-shrink: 0;
            }

            .notification-close:hover {
                opacity: 1;
                background: rgba(255, 255, 255, 0.1);
            }

            .notification-progress {
                position: absolute;
                bottom: 0;
                left: 0;
                height: 3px;
                background: rgba(255, 255, 255, 0.3);
                transition: width linear;
            }

            .notification-actions {
                display: flex;
                gap: 8px;
                margin-top: 8px;
            }

            .notification-action {
                background: rgba(255, 255, 255, 0.2);
                border: 1px solid rgba(255, 255, 255, 0.3);
                color: inherit;
                padding: 4px 12px;
                border-radius: 4px;
                font-size: 12px;
                cursor: pointer;
                transition: all 0.2s;
            }

            .notification-action:hover {
                background: rgba(255, 255, 255, 0.3);
                border-color: rgba(255, 255, 255, 0.5);
            }

            @media (max-width: 480px) {
                .notification-container {
                    top: 10px;
                    right: 10px;
                    left: 10px;
                }

                .notification {
                    min-width: auto;
                    max-width: none;
                    margin-bottom: 8px;
                }
            }
        `;

        const styleSheet = DOMUtils.createElement('style', {
            id: 'notification-styles'
        });
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);
    }

    // Mostrar notificación
    show(message, type = NOTIFICATION_TYPES.INFO, options = {}) {
        const config = {
            title: '',
            duration: APP_CONFIG.ui.notificationDuration,
            closable: true,
            actions: [],
            persistent: false,
            ...options
        };

        const id = Utils.generateId('notification');
        const notification = this.createNotification(id, message, type, config);
        
        this.container.appendChild(notification);
        this.notifications.set(id, { element: notification, config });

        // Mostrar con animación
        requestAnimationFrame(() => {
            notification.classList.add('show');
        });

        // Auto-cerrar si no es persistente
        if (!config.persistent && config.duration > 0) {
            this.scheduleAutoClose(id, config.duration);
        }

        // Emitir evento personalizado
        this.emitEvent('notification:show', { id, message, type, config });

        return id;
    }

    // Crear elemento de notificación
    createNotification(id, message, type, config) {
        const notification = DOMUtils.createElement('div', {
            className: `notification ${type}`,
            'data-id': id
        });

        // Icono según el tipo
        const icons = {
            [NOTIFICATION_TYPES.SUCCESS]: 'fas fa-check-circle',
            [NOTIFICATION_TYPES.ERROR]: 'fas fa-exclamation-circle',
            [NOTIFICATION_TYPES.WARNING]: 'fas fa-exclamation-triangle',
            [NOTIFICATION_TYPES.INFO]: 'fas fa-info-circle'
        };

        const icon = DOMUtils.createElement('i', {
            className: `notification-icon ${icons[type] || icons[NOTIFICATION_TYPES.INFO]}`
        });

        const content = DOMUtils.createElement('div', {
            className: 'notification-content'
        });

        if (config.title) {
            const title = DOMUtils.createElement('div', {
                className: 'notification-title'
            }, config.title);
            content.appendChild(title);
        }

        const messageEl = DOMUtils.createElement('div', {
            className: 'notification-message'
        }, message);
        content.appendChild(messageEl);

        // Agregar acciones si existen
        if (config.actions && config.actions.length > 0) {
            const actionsContainer = DOMUtils.createElement('div', {
                className: 'notification-actions'
            });

            config.actions.forEach(action => {
                const button = DOMUtils.createElement('button', {
                    className: 'notification-action'
                }, action.label);

                button.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (action.handler) {
                        action.handler(id);
                    }
                    if (action.closeOnClick !== false) {
                        this.hide(id);
                    }
                });

                actionsContainer.appendChild(button);
            });

            content.appendChild(actionsContainer);
        }

        notification.appendChild(icon);
        notification.appendChild(content);

        // Botón de cerrar
        if (config.closable) {
            const closeBtn = DOMUtils.createElement('button', {
                className: 'notification-close',
                'aria-label': 'Cerrar notificación'
            });
            closeBtn.innerHTML = '<i class="fas fa-times"></i>';
            closeBtn.addEventListener('click', () => this.hide(id));
            notification.appendChild(closeBtn);
        }

        // Barra de progreso para auto-cerrar
        if (!config.persistent && config.duration > 0) {
            const progress = DOMUtils.createElement('div', {
                className: 'notification-progress'
            });
            progress.style.width = '100%';
            notification.appendChild(progress);

            // Animar barra de progreso
            requestAnimationFrame(() => {
                progress.style.transition = `width ${config.duration}ms linear`;
                progress.style.width = '0%';
            });
        }

        // Click para cerrar (opcional)
        if (config.clickToClose) {
            notification.style.cursor = 'pointer';
            notification.addEventListener('click', () => this.hide(id));
        }

        return notification;
    }

    // Programar auto-cerrar
    scheduleAutoClose(id, duration) {
        setTimeout(() => {
            if (this.notifications.has(id)) {
                this.hide(id);
            }
        }, duration);
    }

    // Ocultar notificación
    hide(id) {
        const notification = this.notifications.get(id);
        if (!notification) return;

        notification.element.classList.add('hide');
        
        setTimeout(() => {
            if (notification.element.parentNode) {
                notification.element.parentNode.removeChild(notification.element);
            }
            this.notifications.delete(id);
            this.emitEvent('notification:hide', { id });
        }, 300);
    }

    // Ocultar todas las notificaciones
    hideAll() {
        this.notifications.forEach((_, id) => {
            this.hide(id);
        });
    }

    // Métodos de conveniencia
    success(message, options = {}) {
        return this.show(message, NOTIFICATION_TYPES.SUCCESS, {
            title: 'Éxito',
            ...options
        });
    }

    error(message, options = {}) {
        return this.show(message, NOTIFICATION_TYPES.ERROR, {
            title: 'Error',
            persistent: true,
            ...options
        });
    }

    warning(message, options = {}) {
        return this.show(message, NOTIFICATION_TYPES.WARNING, {
            title: 'Advertencia',
            ...options
        });
    }

    info(message, options = {}) {
        return this.show(message, NOTIFICATION_TYPES.INFO, {
            title: 'Información',
            ...options
        });
    }

    // Notificación de confirmación
    confirm(message, options = {}) {
        return new Promise((resolve) => {
            const config = {
                title: 'Confirmación',
                persistent: true,
                actions: [
                    {
                        label: 'Cancelar',
                        handler: () => resolve(false)
                    },
                    {
                        label: 'Confirmar',
                        handler: () => resolve(true)
                    }
                ],
                ...options
            };

            this.show(message, NOTIFICATION_TYPES.INFO, config);
        });
    }

    // Notificación de progreso
    progress(message, options = {}) {
        const config = {
            title: 'Procesando...',
            persistent: true,
            closable: false,
            ...options
        };

        return this.show(message, NOTIFICATION_TYPES.INFO, config);
    }

    // Actualizar notificación existente
    update(id, message, options = {}) {
        const notification = this.notifications.get(id);
        if (!notification) return false;

        const messageEl = notification.element.querySelector('.notification-message');
        if (messageEl) {
            messageEl.textContent = message;
        }

        const titleEl = notification.element.querySelector('.notification-title');
        if (options.title && titleEl) {
            titleEl.textContent = options.title;
        }

        return true;
    }

    // Emitir evento personalizado
    emitEvent(eventName, detail) {
        const event = new CustomEvent(eventName, { detail });
        document.dispatchEvent(event);
    }

    // Obtener estadísticas
    getStats() {
        return {
            active: this.notifications.size,
            total: this.notifications.size
        };
    }

    // Limpiar sistema
    destroy() {
        this.hideAll();
        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
        
        const styles = document.getElementById('notification-styles');
        if (styles && styles.parentNode) {
            styles.parentNode.removeChild(styles);
        }
    }
}

// Crear instancia global
const notifications = new NotificationSystem();

// Exportar para uso global
window.notifications = notifications;

// Alias para compatibilidad
window.showNotification = (message, type, options) => {
    return notifications.show(message, type, options);
};

window.showSuccess = (message, options) => {
    return notifications.success(message, options);
};

window.showError = (message, options) => {
    return notifications.error(message, options);
};

window.showWarning = (message, options) => {
    return notifications.warning(message, options);
};

window.showInfo = (message, options) => {
    return notifications.info(message, options);
};

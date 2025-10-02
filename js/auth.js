/* =============================================
   MÓDULO DE AUTENTICACIÓN - TICKETMASTER PRO
   ============================================= */

class AuthenticationModule {
    constructor() {
        this.currentUser = null;
        this.loginModal = null;
        this.init();
    }

    // Inicializar módulo
    init() {
        this.loadCurrentUser();
        this.createLoginModal();
        this.attachEventListeners();
        this.updateUI();
    }

    // Cargar usuario actual desde almacenamiento
    loadCurrentUser() {
        this.currentUser = userStorage.getCurrentUser();
    }

    // Crear modal de login
    createLoginModal() {
        const modalHTML = `
            <div id="loginModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2 class="modal-title">
                            <i class="fas fa-lock"></i>
                            Acceso Administrador
                        </h2>
                        <button class="modal-close" data-modal="loginModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <form id="loginForm">
                            <div class="form-group">
                                <label class="form-label" for="username">Usuario:</label>
                                <input 
                                    type="text" 
                                    id="username" 
                                    class="form-control" 
                                    required 
                                    placeholder="Ingrese su usuario"
                                    autocomplete="username"
                                >
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="password">Contraseña:</label>
                                <input 
                                    type="password" 
                                    id="password" 
                                    class="form-control" 
                                    required 
                                    placeholder="Ingrese su contraseña"
                                    autocomplete="current-password"
                                >
                            </div>
                            <div class="form-group">
                                <div class="alert alert-info">
                                    <i class="fas fa-info-circle"></i>
                                    <strong>Credenciales de prueba:</strong><br>
                                    Usuario: <code>admin</code><br>
                                    Contraseña: <code>admin123</code>
                                </div>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="submit" form="loginForm" class="btn btn-primary">
                            <i class="fas fa-sign-in-alt"></i>
                            Iniciar Sesión
                        </button>
                        <button type="button" class="btn btn-secondary" data-modal="loginModal">
                            <i class="fas fa-times"></i>
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Agregar modal al contenedor
        const modalContainer = document.getElementById('modalContainer');
        modalContainer.insertAdjacentHTML('beforeend', modalHTML);
        
        this.loginModal = document.getElementById('loginModal');
    }

    // Adjuntar event listeners
    attachEventListeners() {
        // Botón de login en header
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.showLoginModal());
        }

        // Botón de logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }

        // Formulario de login
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Cerrar modales
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-modal]')) {
                const modalId = e.target.dataset.modal;
                this.closeModal(modalId);
            }
        });

        // Cerrar modal al hacer clic fuera
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        // Tecla ESC para cerrar modales
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const openModal = document.querySelector('.modal[style*="block"]');
                if (openModal) {
                    openModal.style.display = 'none';
                }
            }
        });
    }

    // Mostrar modal de login
    showLoginModal() {
        if (this.loginModal) {
            this.loginModal.style.display = 'block';
            // Focus en el campo de usuario
            setTimeout(() => {
                const usernameField = document.getElementById('username');
                if (usernameField) {
                    usernameField.focus();
                }
            }, 100);
        }
    }

    // Cerrar modal
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            // Limpiar formulario
            const form = modal.querySelector('form');
            if (form) {
                form.reset();
            }
        }
    }

    // Manejar login
    async handleLogin(event) {
        event.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;

        // Validar campos
        if (!username || !password) {
            notifications.error(MESSAGES.ERROR.REQUIRED_FIELDS);
            return;
        }

        // Mostrar loading
        const submitBtn = event.target.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando...';
        submitBtn.disabled = true;

        try {
            // Simular delay de autenticación
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Verificar credenciales
            if (this.validateCredentials(username, password)) {
                const user = {
                    username: username,
                    role: 'admin',
                    name: 'Administrador',
                    loginTime: new Date().toISOString()
                };

                // Guardar usuario
                userStorage.saveUser(user);
                this.currentUser = user;

                // Actualizar UI
                this.updateUI();
                this.closeModal('loginModal');

                // Mostrar notificación de éxito
                notifications.success(MESSAGES.SUCCESS.LOGIN);

                // Emitir evento de login
                this.emitEvent(CUSTOM_EVENTS.USER_LOGIN, user);

            } else {
                notifications.error(MESSAGES.ERROR.LOGIN_FAILED);
            }

        } catch (error) {
            console.error('Error en login:', error);
            notifications.error(MESSAGES.ERROR.NETWORK_ERROR);
        } finally {
            // Restaurar botón
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    // Validar credenciales
    validateCredentials(username, password) {
        return username === ADMIN_CREDENTIALS.username && 
               password === ADMIN_CREDENTIALS.password;
    }

    // Cerrar sesión
    logout() {
        // Confirmar logout
        notifications.confirm('¿Está seguro que desea cerrar sesión?', {
            title: 'Confirmar Cierre de Sesión'
        }).then((confirmed) => {
            if (confirmed) {
                // Limpiar datos de usuario
                userStorage.logout();
                this.currentUser = null;

                // Actualizar UI
                this.updateUI();

                // Mostrar notificación
                notifications.success(MESSAGES.SUCCESS.LOGOUT);

                // Emitir evento de logout
                this.emitEvent(CUSTOM_EVENTS.USER_LOGOUT);

                // Redirigir a home si está en página de admin
                if (window.location.hash.includes('admin')) {
                    window.location.hash = '#home';
                }
            }
        });
    }

    // Actualizar interfaz de usuario
    updateUI() {
        const loginBtn = document.getElementById('loginBtn');
        const userInfo = document.getElementById('userInfo');
        const userName = document.getElementById('userName');
        const adminPanel = document.getElementById('adminPanel');

        if (this.currentUser && this.currentUser.role === 'admin') {
            // Usuario logueado
            if (loginBtn) loginBtn.style.display = 'none';
            if (userInfo) userInfo.style.display = 'flex';
            if (userName) userName.textContent = this.currentUser.name;
            if (adminPanel) adminPanel.style.display = 'block';

            // Agregar clase al body para estilos específicos de admin
            document.body.classList.add('admin-logged-in');

        } else {
            // Usuario no logueado
            if (loginBtn) loginBtn.style.display = 'block';
            if (userInfo) userInfo.style.display = 'none';
            if (adminPanel) adminPanel.style.display = 'none';

            // Remover clase del body
            document.body.classList.remove('admin-logged-in');
        }

        // Actualizar elementos que requieren permisos de admin
        this.updateAdminElements();
    }

    // Actualizar elementos que requieren permisos de admin
    updateAdminElements() {
        const adminElements = document.querySelectorAll('[data-admin-only]');
        const isAdmin = this.isAdmin();

        adminElements.forEach(element => {
            element.style.display = isAdmin ? 'block' : 'none';
        });
    }

    // Verificar si el usuario actual es admin
    isAdmin() {
        return this.currentUser && this.currentUser.role === 'admin';
    }

    // Verificar si hay usuario logueado
    isLoggedIn() {
        return this.currentUser !== null;
    }

    // Obtener usuario actual
    getCurrentUser() {
        return this.currentUser;
    }

    // Verificar permisos
    hasPermission(permission) {
        if (!this.currentUser) return false;
        
        // Por ahora solo hay rol de admin
        return this.currentUser.role === 'admin';
    }

    // Middleware para verificar autenticación
    requireAuth(callback) {
        if (this.isLoggedIn()) {
            callback();
        } else {
            notifications.warning('Debe iniciar sesión para realizar esta acción');
            this.showLoginModal();
        }
    }

    // Middleware para verificar permisos de admin
    requireAdmin(callback) {
        if (this.isAdmin()) {
            callback();
        } else if (this.isLoggedIn()) {
            notifications.error('No tiene permisos para realizar esta acción');
        } else {
            notifications.warning('Debe iniciar sesión como administrador');
            this.showLoginModal();
        }
    }

    // Emitir evento personalizado
    emitEvent(eventName, data = null) {
        const event = new CustomEvent(eventName, { 
            detail: data,
            bubbles: true 
        });
        document.dispatchEvent(event);
    }

    // Obtener información de sesión
    getSessionInfo() {
        if (!this.currentUser) return null;

        return {
            user: this.currentUser,
            loginTime: this.currentUser.loginTime,
            sessionDuration: Date.now() - new Date(this.currentUser.loginTime).getTime(),
            isActive: true
        };
    }

    // Renovar sesión
    renewSession() {
        if (this.currentUser) {
            this.currentUser.lastActivity = new Date().toISOString();
            userStorage.saveUser(this.currentUser);
        }
    }

    // Auto-logout por inactividad (opcional)
    setupAutoLogout(minutes = 60) {
        let timeout;
        
        const resetTimeout = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                if (this.isLoggedIn()) {
                    notifications.warning('Sesión expirada por inactividad');
                    this.logout();
                }
            }, minutes * 60 * 1000);
        };

        // Eventos que resetean el timeout
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, resetTimeout, true);
        });

        resetTimeout();
    }
}

// Crear instancia global
const auth = new AuthenticationModule();

// Exportar para uso global
window.auth = auth;

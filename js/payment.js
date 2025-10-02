/* =============================================
   MÓDULO DE PAGOS - TICKETMASTER PRO
   ============================================= */

class PaymentModule {
    constructor() {
        this.paymentModal = null;
        this.processingModal = null;
        this.confirmationModal = null;
        this.currentPaymentData = null;
        this.init();
    }

    // Inicializar módulo
    init() {
        this.createModals();
        this.attachEventListeners();
    }

    // Crear modales necesarios
    createModals() {
        this.createPaymentModal();
        this.createProcessingModal();
        this.createConfirmationModal();
    }

    // Crear modal de pago
    createPaymentModal() {
        const modalHTML = `
            <div id="paymentModal" class="modal">
                <div class="modal-content large">
                    <div class="modal-header">
                        <h2 class="modal-title">
                            <i class="fas fa-credit-card"></i>
                            Método de Pago
                        </h2>
                        <button class="modal-close" data-modal="paymentModal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <!-- Resumen de compra -->
                        <div id="purchaseSummary" class="purchase-summary">
                            <h3><i class="fas fa-receipt"></i> Resumen de Compra</h3>
                            <div id="summaryItems"></div>
                            <div class="summary-totals">
                                <div class="summary-row">
                                    <span>Subtotal:</span>
                                    <span id="summarySubtotal">$0.00</span>
                                </div>
                                <div class="summary-row">
                                    <span>Comisión de servicio:</span>
                                    <span id="summaryFee">$0.00</span>
                                </div>
                                <div class="summary-row total">
                                    <span><strong>Total a Pagar:</strong></span>
                                    <span id="summaryTotal"><strong>$0.00</strong></span>
                                </div>
                            </div>
                        </div>

                        <!-- Métodos de pago -->
                        <div class="payment-methods">
                            <h3><i class="fas fa-wallet"></i> Seleccionar Método de Pago</h3>
                            <div class="payment-options">
                                <div class="payment-method active" data-method="card">
                                    <i class="fas fa-credit-card"></i>
                                    <span>Tarjeta de Crédito/Débito</span>
                                    <div class="payment-badges">
                                        <i class="fab fa-cc-visa"></i>
                                        <i class="fab fa-cc-mastercard"></i>
                                        <i class="fab fa-cc-amex"></i>
                                    </div>
                                </div>
                                <div class="payment-method" data-method="cash">
                                    <i class="fas fa-money-bill-wave"></i>
                                    <span>Pago en Efectivo</span>
                                    <small>Paga en puntos autorizados</small>
                                </div>
                            </div>
                        </div>

                        <!-- Formulario de tarjeta -->
                        <div id="cardForm" class="payment-form">
                            <h4><i class="fas fa-credit-card"></i> Datos de la Tarjeta</h4>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label" for="cardNumber">Número de Tarjeta:</label>
                                    <div class="card-input-container">
                                        <input type="text" id="cardNumber" class="form-control" 
                                               placeholder="1234 5678 9012 3456" maxlength="19" required>
                                        <div id="cardType" class="card-type-indicator"></div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label" for="cardName">Nombre del Titular:</label>
                                    <input type="text" id="cardName" class="form-control" 
                                           placeholder="Juan Pérez" required>
                                </div>
                            </div>

                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label" for="cardExpiry">Vencimiento:</label>
                                    <input type="text" id="cardExpiry" class="form-control" 
                                           placeholder="MM/AA" maxlength="5" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="cardCVV">CVV:</label>
                                    <input type="text" id="cardCVV" class="form-control" 
                                           placeholder="123" maxlength="4" required>
                                </div>
                            </div>

                            <div class="form-group">
                                <label class="form-label" for="billingAddress">Dirección de Facturación:</label>
                                <textarea id="billingAddress" class="form-control form-textarea" rows="2" 
                                          placeholder="Dirección completa..." required></textarea>
                            </div>
                        </div>

                        <!-- Formulario de efectivo -->
                        <div id="cashForm" class="payment-form" style="display: none;">
                            <div class="cash-info alert alert-info">
                                <i class="fas fa-info-circle"></i>
                                <div>
                                    <strong>Pago en Efectivo</strong>
                                    <p>Podrás pagar en cualquiera de nuestros puntos de venta autorizados. 
                                    Recibirás un código de reserva que deberás presentar junto con el pago.</p>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="customerName">Nombre Completo:</label>
                                <input type="text" id="customerName" class="form-control" 
                                       placeholder="Nombre completo" required>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label" for="customerEmail">Email:</label>
                                    <input type="email" id="customerEmail" class="form-control" 
                                           placeholder="email@ejemplo.com" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="customerPhone">Teléfono:</label>
                                    <input type="tel" id="customerPhone" class="form-control" 
                                           placeholder="+51 999 999 999" required>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button id="processPaymentBtn" class="btn btn-primary btn-large">
                            <i class="fas fa-lock"></i>
                            Procesar Pago
                        </button>
                        <button type="button" class="btn btn-secondary" data-modal="paymentModal">
                            <i class="fas fa-times"></i>
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>
        `;

        const modalContainer = document.getElementById('modalContainer');
        modalContainer.insertAdjacentHTML('beforeend', modalHTML);
        this.paymentModal = document.getElementById('paymentModal');
    }

    // Crear modal de procesamiento
    createProcessingModal() {
        const modalHTML = `
            <div id="processingModal" class="modal">
                <div class="modal-content small">
                    <div class="modal-body">
                        <div class="processing-content">
                            <div class="spinner-large"></div>
                            <h3>Procesando Pago...</h3>
                            <p>Por favor espere mientras procesamos su transacción</p>
                            <div class="processing-progress">
                                <div class="progress">
                                    <div id="processingProgressBar" class="progress-bar animated"></div>
                                </div>
                                <p id="processingStatus">Validando información...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const modalContainer = document.getElementById('modalContainer');
        modalContainer.insertAdjacentHTML('beforeend', modalHTML);
        this.processingModal = document.getElementById('processingModal');
    }

    // Crear modal de confirmación
    createConfirmationModal() {
        const modalHTML = `
            <div id="confirmationModal" class="modal">
                <div class="modal-content">
                    <div class="modal-body">
                        <div class="confirmation-content">
                            <div class="success-icon">
                                <i class="fas fa-check-circle"></i>
                            </div>
                            <h2>¡Pago Exitoso!</h2>
                            <p>Tu compra se ha procesado correctamente</p>
                            <div id="confirmationDetails" class="confirmation-details">
                                <!-- Detalles de la confirmación -->
                            </div>
                            <div class="confirmation-actions">
                                <button id="downloadTicketBtn" class="btn btn-primary btn-large">
                                    <i class="fas fa-download"></i>
                                    Descargar Entrada
                                </button>
                                <button class="btn btn-secondary" data-modal="confirmationModal">
                                    <i class="fas fa-times"></i>
                                    Cerrar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const modalContainer = document.getElementById('modalContainer');
        modalContainer.insertAdjacentHTML('beforeend', modalHTML);
        this.confirmationModal = document.getElementById('confirmationModal');
    }

    // Adjuntar event listeners
    attachEventListeners() {
        // Métodos de pago
        document.addEventListener('click', (e) => {
            if (e.target.closest('.payment-method')) {
                this.selectPaymentMethod(e.target.closest('.payment-method'));
            }
        });

        // Validación de tarjeta en tiempo real
        const cardNumber = document.getElementById('cardNumber');
        if (cardNumber) {
            cardNumber.addEventListener('input', (e) => this.handleCardNumberInput(e));
        }

        const cardExpiry = document.getElementById('cardExpiry');
        if (cardExpiry) {
            cardExpiry.addEventListener('input', (e) => this.handleExpiryInput(e));
        }

        const cardCVV = document.getElementById('cardCVV');
        if (cardCVV) {
            cardCVV.addEventListener('input', (e) => this.handleCVVInput(e));
        }

        // Botón procesar pago
        const processPaymentBtn = document.getElementById('processPaymentBtn');
        if (processPaymentBtn) {
            processPaymentBtn.addEventListener('click', () => this.processPayment());
        }

        // Botón descargar entrada
        const downloadTicketBtn = document.getElementById('downloadTicketBtn');
        if (downloadTicketBtn) {
            downloadTicketBtn.addEventListener('click', () => this.downloadTicket());
        }
    }

    // Mostrar modal de pago
    showPaymentModal() {
        const cartSummary = cartModule.getSummary();
        
        if (cartSummary.isEmpty) {
            notifications.warning('El carrito está vacío');
            return;
        }

        // Validar items del carrito
        const removedItems = cartModule.cleanInvalidItems();
        if (removedItems > 0) {
            notifications.warning(`Se eliminaron ${removedItems} items inválidos del carrito`);
        }

        // Actualizar resumen de compra
        this.updatePurchaseSummary(cartSummary);
        
        this.paymentModal.style.display = 'block';
    }

    // Actualizar resumen de compra
    updatePurchaseSummary(summary) {
        const summaryItems = document.getElementById('summaryItems');
        const summarySubtotal = document.getElementById('summarySubtotal');
        const summaryFee = document.getElementById('summaryFee');
        const summaryTotal = document.getElementById('summaryTotal');

        // Mostrar items
        summaryItems.innerHTML = summary.items.map(item => `
            <div class="summary-item">
                <div class="item-info">
                    <strong>${Utils.escapeHtml(item.eventName)}</strong>
                    <span>${Utils.escapeHtml(item.zoneName)} - ${item.quantity}x ${Utils.formatCurrency(item.price)}</span>
                </div>
                <div class="item-total">
                    ${Utils.formatCurrency(item.total)}
                </div>
            </div>
        `).join('');

        // Actualizar totales
        summarySubtotal.textContent = Utils.formatCurrency(summary.subtotal);
        summaryFee.textContent = Utils.formatCurrency(summary.serviceFee);
        summaryTotal.textContent = Utils.formatCurrency(summary.total);
    }

    // Seleccionar método de pago
    selectPaymentMethod(methodElement) {
        // Remover clase active de todos los métodos
        document.querySelectorAll('.payment-method').forEach(method => {
            method.classList.remove('active');
        });

        // Agregar clase active al método seleccionado
        methodElement.classList.add('active');

        const method = methodElement.dataset.method;
        const cardForm = document.getElementById('cardForm');
        const cashForm = document.getElementById('cashForm');

        if (method === 'card') {
            cardForm.style.display = 'block';
            cashForm.style.display = 'none';
        } else if (method === 'cash') {
            cardForm.style.display = 'none';
            cashForm.style.display = 'block';
        }
    }

    // Manejar input del número de tarjeta
    handleCardNumberInput(event) {
        let value = event.target.value.replace(/\s/g, '').replace(/\D/g, '');
        value = Utils.formatCardNumber(value);
        event.target.value = value;

        // Detectar tipo de tarjeta
        const cardType = Utils.detectCardType(value.replace(/\s/g, ''));
        const cardTypeIndicator = document.getElementById('cardType');
        
        if (cardType) {
            cardTypeIndicator.innerHTML = `<i class="${cardType.icon}" style="color: ${cardType.color};"></i>`;
        } else {
            cardTypeIndicator.innerHTML = '';
        }
    }

    // Manejar input de fecha de vencimiento
    handleExpiryInput(event) {
        event.target.value = Utils.formatExpiry(event.target.value);
    }

    // Manejar input de CVV
    handleCVVInput(event) {
        event.target.value = event.target.value.replace(/\D/g, '');
    }

    // Procesar pago
    async processPayment() {
        try {
            const activeMethod = document.querySelector('.payment-method.active').dataset.method;
            
            // Validar formulario según el método
            if (activeMethod === 'card') {
                this.validateCardForm();
            } else if (activeMethod === 'cash') {
                this.validateCashForm();
            }

            // Obtener datos del carrito
            const cartSummary = cartModule.getSummary();
            
            // Preparar datos de pago
            this.currentPaymentData = {
                orderId: Utils.generateId('ORD'),
                method: activeMethod,
                items: cartSummary.items,
                subtotal: cartSummary.subtotal,
                serviceFee: cartSummary.serviceFee,
                total: cartSummary.total,
                timestamp: new Date().toISOString()
            };

            if (activeMethod === 'card') {
                this.currentPaymentData.cardData = {
                    number: document.getElementById('cardNumber').value,
                    name: document.getElementById('cardName').value,
                    expiry: document.getElementById('cardExpiry').value,
                    cvv: document.getElementById('cardCVV').value,
                    address: document.getElementById('billingAddress').value
                };
            } else if (activeMethod === 'cash') {
                this.currentPaymentData.customerData = {
                    name: document.getElementById('customerName').value,
                    email: document.getElementById('customerEmail').value,
                    phone: document.getElementById('customerPhone').value
                };
            }

            // Cerrar modal de pago y mostrar procesamiento
            this.paymentModal.style.display = 'none';
            this.showProcessingModal();

            // Simular procesamiento
            await this.simulatePaymentProcessing();

            // Completar pago
            await this.completePayment();

        } catch (error) {
            console.error('Error en procesamiento de pago:', error);
            notifications.error(error.message || 'Error al procesar el pago');
            
            // Cerrar modal de procesamiento si está abierto
            if (this.processingModal.style.display === 'block') {
                this.processingModal.style.display = 'none';
            }
        }
    }

    // Validar formulario de tarjeta
    validateCardForm() {
        const cardNumber = document.getElementById('cardNumber').value.replace(/\s/g, '');
        const cardName = document.getElementById('cardName').value.trim();
        const cardExpiry = document.getElementById('cardExpiry').value;
        const cardCVV = document.getElementById('cardCVV').value;
        const billingAddress = document.getElementById('billingAddress').value.trim();

        if (!Utils.validateCardNumber(cardNumber)) {
            throw new Error(MESSAGES.ERROR.INVALID_CARD);
        }

        if (!cardName) {
            throw new Error('Nombre del titular requerido');
        }

        if (!Utils.validateExpiry(cardExpiry)) {
            throw new Error(MESSAGES.ERROR.EXPIRED_CARD);
        }

        if (!Utils.validateCVV(cardCVV)) {
            throw new Error(MESSAGES.ERROR.INVALID_CVV);
        }

        if (!billingAddress) {
            throw new Error('Dirección de facturación requerida');
        }
    }

    // Validar formulario de efectivo
    validateCashForm() {
        const customerName = document.getElementById('customerName').value.trim();
        const customerEmail = document.getElementById('customerEmail').value.trim();
        const customerPhone = document.getElementById('customerPhone').value.trim();

        if (!customerName || !customerEmail || !customerPhone) {
            throw new Error(MESSAGES.ERROR.REQUIRED_FIELDS);
        }

        if (!Utils.validateEmail(customerEmail)) {
            throw new Error(MESSAGES.ERROR.INVALID_EMAIL);
        }
    }

    // Mostrar modal de procesamiento
    showProcessingModal() {
        this.processingModal.style.display = 'block';
        
        // Resetear barra de progreso
        const progressBar = document.getElementById('processingProgressBar');
        progressBar.style.width = '0%';
    }

    // Simular procesamiento de pago
    async simulatePaymentProcessing() {
        const progressBar = document.getElementById('processingProgressBar');
        const statusText = document.getElementById('processingStatus');
        
        const steps = [
            { progress: 20, status: 'Validando información...' },
            { progress: 40, status: 'Verificando disponibilidad...' },
            { progress: 60, status: 'Procesando pago...' },
            { progress: 80, status: 'Confirmando transacción...' },
            { progress: 100, status: 'Finalizando compra...' }
        ];

        for (const step of steps) {
            await new Promise(resolve => setTimeout(resolve, 6000)); // 6 segundos por paso
            progressBar.style.width = `${step.progress}%`;
            statusText.textContent = step.status;
        }
    }

    // Completar pago
    async completePayment() {
        try {
            // Confirmar compra y actualizar stock permanentemente
            eventsModule.saveEvents();

            // Limpiar carrito
            cartModule.items = [];
            cartModule.saveCartItems();
            cartModule.updateCartUI();

            // Cerrar modal de procesamiento
            this.processingModal.style.display = 'none';

            // Mostrar confirmación
            this.showConfirmationModal();

            // Emitir evento de pago exitoso
            document.dispatchEvent(new CustomEvent(CUSTOM_EVENTS.PAYMENT_SUCCESS, {
                detail: this.currentPaymentData
            }));

            notifications.success(MESSAGES.SUCCESS.PAYMENT_SUCCESS);

        } catch (error) {
            console.error('Error al completar pago:', error);
            throw new Error('Error al finalizar la transacción');
        }
    }

    // Mostrar modal de confirmación
    showConfirmationModal() {
        const confirmationDetails = document.getElementById('confirmationDetails');
        
        confirmationDetails.innerHTML = `
            <div class="order-summary">
                <h4><i class="fas fa-receipt"></i> Detalles de la Orden</h4>
                <div class="order-info">
                    <p><strong>Número de Orden:</strong> ${this.currentPaymentData.orderId}</p>
                    <p><strong>Método de Pago:</strong> ${this.getPaymentMethodName(this.currentPaymentData.method)}</p>
                    <p><strong>Total Pagado:</strong> ${Utils.formatCurrency(this.currentPaymentData.total)}</p>
                    <p><strong>Fecha:</strong> ${Utils.formatDate(this.currentPaymentData.timestamp.split('T')[0])}</p>
                </div>
                <hr>
                <h5><i class="fas fa-ticket-alt"></i> Entradas Compradas</h5>
                <div class="purchased-items">
                    ${this.currentPaymentData.items.map(item => `
                        <div class="purchased-item">
                            <div class="item-header">
                                <strong>${Utils.escapeHtml(item.eventName)}</strong>
                                <span class="item-price">${Utils.formatCurrency(item.total)}</span>
                            </div>
                            <div class="item-details">
                                <p>${Utils.escapeHtml(item.eventArtist)} - ${Utils.escapeHtml(item.zoneName)}</p>
                                <p><i class="fas fa-calendar"></i> ${Utils.formatDate(item.eventDate)} - ${Utils.formatTime(item.eventTime)}</p>
                                <p><i class="fas fa-map-marker-alt"></i> ${Utils.escapeHtml(item.eventVenue)}, ${Utils.escapeHtml(item.eventCity)}</p>
                                <p><i class="fas fa-ticket-alt"></i> ${item.quantity} entrada(s)</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        this.confirmationModal.style.display = 'block';
    }

    // Obtener nombre del método de pago
    getPaymentMethodName(method) {
        const methods = {
            'card': 'Tarjeta de Crédito/Débito',
            'cash': 'Pago en Efectivo'
        };
        return methods[method] || method;
    }

    // Descargar entrada
    downloadTicket() {
        if (!this.currentPaymentData) {
            notifications.error('No hay datos de compra disponibles');
            return;
        }

        try {
            this.generatePDF(this.currentPaymentData);
        } catch (error) {
            console.error('Error al generar PDF:', error);
            notifications.error('Error al generar la entrada');
        }
    }

    // Generar PDF de la entrada
    generatePDF(orderData) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Configurar fuente
        doc.setFont('helvetica');

        // Título principal
        doc.setFontSize(PDF_CONFIG.fonts.title);
        doc.setTextColor(...PDF_CONFIG.colors.primary);
        doc.text('Broders Dev Club', 20, 20);

        doc.setFontSize(PDF_CONFIG.fonts.subtitle);
        doc.setTextColor(...PDF_CONFIG.colors.text);
        doc.text('Entrada Digital', 20, 35);

        // Información de la orden
        doc.setFontSize(PDF_CONFIG.fonts.body);
        doc.text(`Orden: ${orderData.orderId}`, 20, 50);
        doc.text(`Fecha: ${Utils.formatDate(orderData.timestamp.split('T')[0])}`, 20, 60);
        doc.text(`Método de Pago: ${this.getPaymentMethodName(orderData.method)}`, 20, 70);

        let yPosition = 90;

        // Generar entrada para cada item
        orderData.items.forEach((item, index) => {
            if (yPosition > 250) {
                doc.addPage();
                yPosition = 20;
            }

            // Información del evento
            doc.setFontSize(PDF_CONFIG.fonts.subtitle);
            doc.setTextColor(...PDF_CONFIG.colors.primary);
            doc.text(item.eventName, 20, yPosition);

            doc.setFontSize(PDF_CONFIG.fonts.body);
            doc.setTextColor(...PDF_CONFIG.colors.text);
            doc.text(`Artista: ${item.eventArtist}`, 20, yPosition + 10);
            doc.text(`Fecha: ${Utils.formatDate(item.eventDate)} - ${Utils.formatTime(item.eventTime)}`, 20, yPosition + 20);
            doc.text(`Lugar: ${item.eventVenue}, ${item.eventCity}`, 20, yPosition + 30);
            doc.text(`Zona: ${item.zoneName}`, 20, yPosition + 40);
            doc.text(`Cantidad: ${item.quantity}`, 20, yPosition + 50);
            doc.text(`Precio: ${Utils.formatCurrency(item.total)}`, 20, yPosition + 60);

            // Generar QR Code
            const qrData = JSON.stringify({
                orderId: orderData.orderId,
                eventId: item.eventId,
                eventName: item.eventName,
                zone: item.zoneName,
                quantity: item.quantity,
                price: item.total,
                date: item.eventDate,
                venue: item.eventVenue,
                timestamp: orderData.timestamp
            });

            // Crear canvas para QR
            const canvas = document.createElement('canvas');
            QRCode.toCanvas(canvas, qrData, QR_CONFIG, (error) => {
                if (!error) {
                    const qrImage = canvas.toDataURL();
                    doc.addImage(qrImage, 'PNG', 150, yPosition, 40, 40);
                }
            });

            // Línea separadora
            doc.setLineWidth(0.5);
            doc.setDrawColor(...PDF_CONFIG.colors.gray);
            doc.line(20, yPosition + 75, 190, yPosition + 75);
            yPosition += 90;
        });

        // Total final
        doc.setFontSize(PDF_CONFIG.fonts.subtitle);
        doc.setTextColor(...PDF_CONFIG.colors.primary);
        doc.text(`Total Pagado: ${Utils.formatCurrency(orderData.total)}`, 20, yPosition + 10);

        // Información adicional
        doc.setFontSize(PDF_CONFIG.fonts.small);
        doc.setTextColor(...PDF_CONFIG.colors.gray);
        doc.text('Esta es tu entrada digital. Presenta este código QR en el evento.', 20, yPosition + 25);
        doc.text('Broders Dev Club - Sistema de Venta de Entradas', 20, yPosition + 35);
        doc.text(`Generado el: ${new Date().toLocaleString('es-ES')}`, 20, yPosition + 45);

        // Descargar PDF
        doc.save(`Entrada_${orderData.orderId}.pdf`);

        notifications.success(MESSAGES.SUCCESS.TICKET_DOWNLOADED);
    }

    // Cerrar modal
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            
            // Limpiar formularios
            const forms = modal.querySelectorAll('form, input, textarea, select');
            forms.forEach(form => {
                if (form.tagName === 'FORM') {
                    form.reset();
                } else {
                    form.value = '';
                }
            });
        }
    }
}

// Crear instancia global
const paymentModule = new PaymentModule();

// Exportar para uso global
window.paymentModule = paymentModule;

// Agregar estilos CSS específicos para pagos
const paymentStyles = `
    .purchase-summary {
        background: var(--light-color);
        border-radius: var(--border-radius-small);
        padding: 1.5rem;
        margin-bottom: 2rem;
    }

    .purchase-summary h3 {
        margin-bottom: 1rem;
        color: var(--dark-color);
    }

    .summary-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--border-color);
    }

    .summary-item:last-child {
        border-bottom: none;
    }

    .item-info {
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
    }

    .item-info span {
        font-size: 0.9rem;
        color: #666;
    }

    .summary-totals {
        margin-top: 1rem;
        padding-top: 1rem;
        border-top: 2px solid var(--border-color);
    }

    .payment-methods h3 {
        margin-bottom: 1rem;
        color: var(--dark-color);
    }

    .payment-options {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
        margin-bottom: 2rem;
    }

    .payment-method {
        padding: 1.5rem;
        border: 2px solid var(--border-color);
        border-radius: var(--border-radius-small);
        cursor: pointer;
        transition: var(--transition);
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
    }

    .payment-method:hover {
        border-color: var(--primary-color);
        background: rgba(255, 51, 68, 0.05);
    }

    .payment-method.active {
        border-color: var(--primary-color);
        background: rgba(255, 51, 68, 0.1);
    }

    .payment-method i {
        font-size: 2rem;
        color: var(--primary-color);
    }

    .payment-method span {
        font-weight: 600;
        color: var(--dark-color);
    }

    .payment-method small {
        color: #666;
        font-size: 0.8rem;
    }

    .payment-badges {
        display: flex;
        gap: 0.5rem;
        margin-top: 0.5rem;
    }

    .payment-badges i {
        font-size: 1.5rem;
    }

    .payment-form {
        background: white;
        border: 1px solid var(--border-color);
        border-radius: var(--border-radius-small);
        padding: 1.5rem;
        margin-bottom: 1rem;
    }

    .payment-form h4 {
        margin-bottom: 1rem;
        color: var(--dark-color);
    }

    .card-input-container {
        position: relative;
    }

    .card-type-indicator {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        font-size: 1.5rem;
    }

    .cash-info {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        margin-bottom: 1.5rem;
    }

    .cash-info i {
        color: var(--info-color);
        margin-top: 0.2rem;
        font-size: 1.2rem;
    }

    .processing-content {
        text-align: center;
        padding: 2rem;
    }

    .processing-content h3 {
        margin: 1rem 0 0.5rem 0;
        color: var(--dark-color);
    }

    .processing-progress {
        margin-top: 2rem;
    }

    .progress {
        width: 100%;
        height: 8px;
        background: var(--border-color);
        border-radius: 4px;
        overflow: hidden;
        margin-bottom: 1rem;
    }

    .progress-bar {
        height: 100%;
        background: var(--primary-color);
        transition: width 0.5s ease;
    }

    .confirmation-content {
        text-align: center;
        padding: 2rem;
    }

    .success-icon {
        color: var(--success-color);
        font-size: 4rem;
        margin-bottom: 1rem;
    }

    .confirmation-content h2 {
        color: var(--dark-color);
        margin-bottom: 0.5rem;
    }

    .confirmation-details {
        background: var(--light-color);
        border-radius: var(--border-radius-small);
        padding: 1.5rem;
        margin: 2rem 0;
        text-align: left;
    }

    .order-info {
        margin-bottom: 1rem;
    }

    .order-info p {
        margin: 0.5rem 0;
    }

    .purchased-items {
        margin-top: 1rem;
    }

    .purchased-item {
        background: white;
        border: 1px solid var(--border-color);
        border-radius: var(--border-radius-small);
        padding: 1rem;
        margin-bottom: 1rem;
    }

    .purchased-item:last-child {
        margin-bottom: 0;
    }

    .item-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
    }

    .item-price {
        color: var(--primary-color);
        font-weight: 700;
        font-size: 1.1rem;
    }

    .item-details p {
        margin: 0.2rem 0;
        font-size: 0.9rem;
        color: #666;
    }

    .confirmation-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        margin-top: 2rem;
    }

    @media (max-width: 768px) {
        .payment-options {
            grid-template-columns: 1fr;
        }

        .confirmation-actions {
            flex-direction: column;
        }
    }
`;

// Agregar estilos al documento
const paymentStyleSheet = document.createElement('style');
paymentStyleSheet.textContent = paymentStyles;
document.head.appendChild(paymentStyleSheet);

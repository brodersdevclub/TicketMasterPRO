# 🎵 Broders Dev Club

Sistema completo de venta de entradas para eventos con arquitectura modular, roles de usuario, carrito de compras, sistema de pagos y generación de PDF con QR.

## 🚀 Características

### ✨ Funcionalidades Principales
- **Sistema de Autenticación**: Login para administradores
- **Gestión de Eventos**: CRUD completo de eventos con zonas y precios
- **Carrito de Compras**: Funcional con gestión de stock en tiempo real
- **Sistema de Pagos**: Tarjeta de crédito y pago en efectivo
- **Validación de Tarjetas**: Visa, Mastercard, American Express
- **Generación de PDF**: Entradas digitales con código QR
- **Diseño Responsivo**: Optimizado para móviles, tablets y desktop

### 🎯 Roles de Usuario
- **Cliente**: Puede comprar entradas sin necesidad de login
- **Administrador**: Gestión completa de eventos (usuario: `admin`, contraseña: `admin123`)

### 💳 Métodos de Pago
- **Tarjeta de Crédito/Débito**: Con validación en tiempo real
- **Pago en Efectivo**: Con código de reserva

## 📁 Estructura del Proyecto

```
📦 Broders Dev Club
├── 📄 index.html              # Página principal
├── 📄 README.md               # Documentación
├── 📄 script.js               # Script original (respaldo)
├── 📄 style.css               # Estilos originales (respaldo)
├── 📂 assets/                 # Recursos estáticos
├── 📂 css/                    # Estilos modulares
│   ├── 📄 main.css           # Estilos principales
│   ├── 📄 components.css     # Componentes UI
│   └── 📄 responsive.css     # Estilos responsivos
├── 📂 js/                     # JavaScript modular
│   ├── 📄 app.js             # Aplicación principal
│   ├── 📄 auth.js            # Módulo de autenticación
│   ├── 📄 events.js          # Módulo de eventos
│   ├── 📄 cart.js            # Módulo de carrito
│   ├── 📄 payment.js         # Módulo de pagos
│   └── 📄 navigation.js      # Módulo de navegación
├── 📂 utils/                  # Utilidades
│   ├── 📄 constants.js       # Constantes globales
│   ├── 📄 helpers.js         # Funciones auxiliares
│   ├── 📄 storage.js         # Gestión de almacenamiento
│   └── 📄 notifications.js   # Sistema de notificaciones
├── 📂 components/             # Componentes reutilizables
├── 📂 pages/                  # Páginas de la aplicación
└── 📂 assets/                 # Recursos adicionales
```

## 🛠️ Tecnologías Utilizadas

### Frontend
- **HTML5**: Estructura semántica
- **CSS3**: Estilos modernos con variables CSS y Grid/Flexbox
- **JavaScript ES6+**: Programación modular con clases
- **Font Awesome**: Iconografía
- **jsPDF**: Generación de PDF
- **QRCode.js**: Generación de códigos QR

### Almacenamiento
- **LocalStorage**: Persistencia de datos en el navegador

### Arquitectura
- **Modular**: Separación de responsabilidades
- **Orientada a Eventos**: Comunicación entre módulos
- **Responsive**: Diseño adaptativo

## 🚀 Instalación y Uso

### Requisitos
- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Servidor web local (opcional, para desarrollo)

### Instalación
1. Clona o descarga el proyecto
2. Abre `index.html` en tu navegador
3. ¡Listo! La aplicación se carga automáticamente

### Credenciales de Administrador
- **Usuario**: `admin`
- **Contraseña**: `admin123`

## 📱 Funcionalidades Detalladas

### 🔐 Sistema de Autenticación
- Login seguro para administradores
- Sesión persistente
- Logout con confirmación
- Protección de rutas administrativas

### 🎪 Gestión de Eventos
- **Crear**: Nuevos eventos con múltiples zonas
- **Leer**: Visualización de eventos con filtros
- **Actualizar**: Edición de eventos existentes
- **Eliminar**: Eliminación con confirmación
- **Búsqueda**: Por nombre, artista o ciudad
- **Filtros**: Por categoría y estado

### 🛒 Carrito de Compras
- Agregar/quitar entradas
- Modificar cantidades
- Gestión de stock en tiempo real
- Cálculo automático de totales
- Comisión de servicio (10%)
- Validación de disponibilidad

### 💰 Sistema de Pagos
- **Tarjeta de Crédito/Débito**:
  - Detección automática del tipo de tarjeta
  - Validación de número, CVV y fecha
  - Formateo automático de campos
  - Simulación de procesamiento (30 segundos)
  
- **Pago en Efectivo**:
  - Código de reserva
  - Datos del cliente
  - Instrucciones de pago

### 📄 Generación de Entradas
- PDF con información completa del evento
- Código QR único por entrada
- Diseño profesional
- Descarga automática

### 📊 Panel de Administración
- Estadísticas en tiempo real
- Gestión de eventos
- Reportes de ventas
- Configuraciones del sistema

## 🎨 Diseño y UX

### Características de Diseño
- **Moderno**: Interfaz limpia y profesional
- **Intuitivo**: Navegación fácil y clara
- **Responsivo**: Adaptado a todos los dispositivos
- **Accesible**: Cumple estándares de accesibilidad
- **Animaciones**: Transiciones suaves y elegantes

### Paleta de Colores
- **Primario**: #ff3344 (Rojo vibrante)
- **Secundario**: #3f51b5 (Azul índigo)
- **Éxito**: #4CAF50 (Verde)
- **Advertencia**: #ff9800 (Naranja)
- **Peligro**: #f44336 (Rojo)

### Tipografía
- **Principal**: Segoe UI, Tahoma, Geneva, Verdana, sans-serif
- **Tamaños**: Sistema escalable con rem
- **Pesos**: 400 (normal), 600 (semi-bold), 700 (bold)

## 📱 Responsive Design

### Breakpoints
- **Móvil**: < 480px
- **Tablet**: 481px - 768px
- **Desktop**: 769px - 1024px
- **Desktop Grande**: > 1024px

### Adaptaciones
- Navegación colapsable en móvil
- Grid adaptativo para eventos
- Modales optimizados para pantallas pequeñas
- Formularios apilados verticalmente
- Botones de tamaño táctil

## 🔧 Configuración Avanzada

### Constantes Configurables
```javascript
// En utils/constants.js
const APP_CONFIG = {
    payment: {
        serviceFeePercentage: 0.10, // 10%
        processingTime: 30000,      // 30 segundos
    },
    ui: {
        animationDuration: 300,     // ms
        notificationDuration: 3000, // ms
    }
};
```

### Personalización de Estilos
```css
/* En css/main.css */
:root {
    --primary-color: #ff3344;
    --secondary-color: #3f51b5;
    --border-radius: 12px;
    --transition: all 0.3s ease;
}
```

## 🚀 Funcionalidades Avanzadas

### Sistema de Notificaciones
- Notificaciones toast personalizadas
- Diferentes tipos (éxito, error, advertencia, info)
- Posicionamiento automático
- Animaciones de entrada y salida
- Persistencia configurable

### Gestión de Estado
- Estado global de la aplicación
- Eventos personalizados para comunicación
- Almacenamiento persistente
- Sincronización entre módulos

### Validaciones
- Validación en tiempo real
- Mensajes de error contextuales
- Formateo automático de campos
- Prevención de envíos duplicados

### Accesibilidad
- Navegación por teclado
- Atributos ARIA
- Contraste adecuado
- Textos alternativos
- Focus visible

## 🐛 Solución de Problemas

### Problemas Comunes

**La aplicación no carga**
- Verifica que JavaScript esté habilitado
- Comprueba la consola del navegador
- Asegúrate de que todas las dependencias estén cargadas

**Los datos no se guardan**
- Verifica que LocalStorage esté habilitado
- Comprueba el espacio disponible en el navegador
- Revisa la configuración de privacidad

**Los PDFs no se generan**
- Verifica que jsPDF esté cargado correctamente
- Comprueba que QRCode.js esté disponible
- Revisa los permisos de descarga del navegador

### Depuración
```javascript
// Verificar estado de la aplicación
console.log(window.app.getAppStats());

// Verificar módulos cargados
console.log(window.app.modules);

// Exportar datos para análisis
window.app.exportAppData();
```

## 🔮 Futuras Mejoras

### Funcionalidades Planificadas
- [ ] Integración con APIs de pago reales
- [ ] Sistema de usuarios completo
- [ ] Notificaciones push
- [ ] Modo offline
- [ ] Análisis y reportes avanzados
- [ ] Integración con redes sociales
- [ ] Sistema de reseñas y calificaciones
- [ ] Programa de fidelización
- [ ] Multi-idioma
- [ ] Tema oscuro

### Optimizaciones Técnicas
- [ ] Service Workers para cache
- [ ] Lazy loading de módulos
- [ ] Compresión de assets
- [ ] CDN para recursos estáticos
- [ ] Tests automatizados
- [ ] CI/CD pipeline
- [ ] Monitoreo de errores
- [ ] Métricas de rendimiento

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 👥 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Para soporte técnico o consultas:
- 📧 Email: support@ticketmasterpro.com
- 📱 Teléfono: +51 999 999 999
- 🌐 Web: https://ticketmasterpro.com

---

**Desarrollado con ❤️ para la mejor experiencia en venta de entradas**

# Documentación de Arquitectura de Sistema: PremiosRed Portal

Esta documentación describe la arquitectura, la estructura de directorios, los módulos principales y los flujos de trabajo del ecosistema PremiosRed QR. El sistema funciona como una plataforma de marketing y gestión de rifas basada en códigos QR, con una fuerte integración entre Promotores, Empresas y Clientes finales.

## 1. Visión General del Sistema

El portal es una aplicación React (Vite) diseñada para operar tanto como una herramienta administrativa (CRM Master) como una interfaz pública para la compra de packs y verificación de premios.

### Características Clave
*   **Roles Múltiples**: Sistema de permisos granular (Cliente, Promotor, Empresa, SuperAdmin).
*   **Editor de Arte (Canva Engine)**: Motor de diseño integrado para generar cartelería física personalizada.
*   **Trazabilidad SHA-256**: Cada activo físico tiene una identidad digital única y segura.
*   **Impacto Social**: Gestión transparente de donaciones a ONGs integradas.

---

## 2. Estructura del Código (Directorio Raíz)

A continuación se detalla la función de cada directorio clave dentro de `src/` (o raíz del proyecto):

*   **`pages/`**: Contiene las vistas principales de la aplicación.
    *   `AdminPage.tsx`: El corazón del CRM Master. Carga dinámicamente las vistas administrativas.
    *   `DashboardPage.tsx`: El router lógico que decide qué panel mostrar según el rol del usuario.
    *   `VerificationPage.tsx`: La página pública que valida los códigos QR escaneados (SHA-256).
    *   `CampaignPage.tsx`: Landing page pública de las campañas activas.

*   **`components/`**: Componentes reutilizables de UI.
    *   `dashboards/`: Paneles específicos por rol (`PromoterDashboard`, `CompanyDashboard`, `ClientDashboard`).
    *   **Nota**: Los componentes de `admin/` suelen estar autocontenidos en `pages/admin/` para modularidad.

*   **`services/`**: Capa de abstracción de datos.
    *   `supabaseService.ts`: El único punto de entrada/salida de datos. Maneja tanto el mock local como la conexión a Supabase.
    *   `mockData.ts`: Definiciones estáticas para prototipado rápido.

*   **`types.ts`**: La fuente de la verdad para todas las estructuras de datos (Interfaces TypeScript).

---

## 3. Módulos Principales (The Core Systems)

### 3.1 Motor de Diseño (The Canva Engine)
Ubicación: `pages/admin/canva/`

Este módulo permite a los administradores y promotores diseñar, personalizar e imprimir carteles QR de alta calidad.
*   **`CanvaEditorView.tsx`**: El canvas interactivo. Maneja zoom, paneo y eventos de ratón.
*   **`useDesign.ts`**: Hook personalizado que gestiona el estado global del diseño (colores, textos, packs activos).
*   **`TemplateA4V2.tsx`**: El componente visual que traduce el estado JSON a HTML/CSS imprimible.
*   **Exportación**: Utiliza `html-to-image` para rasterizar el diseño exacto y `jspdf` para encapsularlo en un archivo listo para imprenta.

### 3.2 Sistema de Seguridad y Tracking (Leads QR)
Objetivo: Convertir escaneos físicos en datos digitales seguros.

1.  **Generación**: Se crea un registro en `lead_records`. El sistema genera un hash SHA-256 único basado en el `nombre + timestamp`.
2.  **Impresión**: Este hash se incrusta en la URL del QR: `premiosred.com/#/verify/{HASH}`.
3.  **Verificación**: Cuando un usuario escanea:
    *   `VerificationPage` recibe el hash.
    *   Consulta a `supabaseService` para validar la existencia.
    *   Registra el "golpe" (hit) consultando la IP/Geo (simulado) y UserAgent para analíticas.
    *   Redirige al usuario a la campaña correcta con una cookie de seguimiento (`tracking_material_id`).

### 3.3 Arquitectura de Dashboards (4 Niveles)
Ubicación: `pages/DashboardPage.tsx` y `components/dashboards/`

El sistema implementa una arquitectura de visualización selectiva. El `DashboardPage` actúa como un orquestador que inyecta los datos necesarios según el rol del usuario autenticado.

#### 🏛️ Nivel 1: CRM Master (SuperAdmin)
*   **Vistas**: `DashboardView`, `VentasView`, `UsuariosView`, `LeadsQRView`, `PacksView`, `EmpresasView`, `PromotoresView`, `MailView`, `ReviewsView`.
*   **Gestión Central**: Es el único nivel con capacidad para modificar la configuración base del portal, aprobar reseñas y gestionar pagos globales.
*   **Control de Arte**: Acceso completo al editor Canva para crear y publicar materiales de marketing.

#### 📈 Nivel 2: Dashboard de Promotor
*   **Foco**: Rendimiento comercial y comisiones.
*   **Métricas**: 
    *   Volumen de ventas atribuido (vía `tracking_material_id`).
    *   Contador de escaneos directo de sus carteles impresos.
    *   Cálculo automático de comisiones acumuladas.
*   **Operatividad**: Gestión de zonas asignadas y solicitud de retiros de saldo.

#### 🏢 Nivel 3: Dashboard de Empresa
*   **Foco**: Logística de cupones y valor de marca.
*   **Métricas**: 
    *   Tasa de canje de sus códigos (usados vs. disponibles).
    *   Impacto visual en las campañas (clics en sus packs).
*   **Operatividad**: Carga masiva de códigos de descuento (CSV/Text) y monitoreo de inventario promocional.

#### 🛡️ Nivel 4: Dashboard de Cliente (La Bóveda)
*   **Foco**: Experiencia de usuario y recompensas.
*   **Métricas**: 
    *   Estado de sus participaciones en sorteos.
    *   Resumen de ahorro total acumulado.
    *   Impacto solidario generado por sus compras.
*   **Operatividad**: Visualización y uso de cupones móviles, historial de compras y alertas de seguridad de la cuenta.


---

## 4. Flujos de Trabajo (Process Flows)

### Flujo A: Compra de un Pack (Ciclo Completo)
1.  **Lead**: Usuario escanea cartel físico (QR con Hash).
2.  **Tracking**: `VerificationPage` registra el escaneo y guarda `tracking_id` en SessionStorage.
3.  **Selección**: Usuario elige un Pack en `CampaignPage`.
4.  **Checkout**: Al pagar (simulado), `supabaseService.processPurchase` se activa.
5.  **Asignación**:
    *   Se crea un `User` (si es nuevo).
    *   Se genera un `Payment` vinculado al `tracking_id` (comisión para el promotor).
    *   Se asignan `Coupons` del stock de la empresa correspondiente.
    *   Se generan participaciones para el sorteo.

### Flujo B: Creación de Campaña
1.  **Admin**: Accede a `PortalView` en el CRM.
2.  **Definición**: Configura slug, fechas, caridad (%) y textos legales.
3.  **Packs**: Define los productos asociados (e.g., "Pack Tecnología").
4.  **Publicación**: La campaña queda activa y accesible vía `/campaign/{slug}`.

---

## 5. Guía de Extensión (Cómo añadir funcionalidades)

*   **Para añadir un nuevo formato de impresión**:
    1.  Defina las dimensiones en `default_data.json`.
    2.  Cree el componente `Template[Nuevo].tsx`.
    3.  Regístrelo en el `switch` de `CanvaEditorView`.

*   **Para añadir una nueva métrica al Dashboard**:
    1.  Añada el campo en la interfaz `User` o `Stats` en `types.ts`.
    2.  Actualice la lógica de cálculo en `PromoterDashboard.tsx` o `DashboardView`.

*   **Para migrar a Producción (Supabase Real)**:
    1.  Reemplace las llamadas a `localStorage` en `supabaseService.ts` por llamadas al cliente `supabase-js`.
    2.  Asegúrese de que las tablas SQL coincidan con las interfaces de `types.ts`.

---
version: alpha
name: PremiosRed Dashboard Admin
description: >
  Design system extraído directamente del código fuente de 01-Dashboard-Admin
  (React + Vite + Supabase). Refleja los tokens CSS reales del proyecto, la
  arquitectura de componentes implementada y las convenciones visuales activas.
  Este archivo es la fuente de verdad para cualquier agente IA que extienda,
  migre o replique este panel en Odoo o en otra plataforma.

colors:
  # ── TOKENS REALES — extraídos de index.css :root ──────────
  primary:         '#111827'   # Near black — texto, botón primary
  primary-hover:   '#1f2937'   # Hover de primary (dark gray)
  secondary:       '#6b7280'   # Gris medio — texto muted, iconos
  accent:          '#4f46e5'   # Indigo — estado activo nav, underline
  background:      '#f9fafb'   # Fondo general (very light gray)
  surface:         '#ffffff'   # Superficie de cards y tabla
  surface-hover:   '#f3f4f6'   # Hover de surface
  text:            '#111827'   # Texto principal
  text-muted:      '#6b7280'   # Texto secundario, labels, thead
  glass:           '#ffffff'   # Glass background (mismo que surface)
  glass-border:    '#e5e7eb'   # Borde universal (1px solid)
  # ── SEMÁNTICOS ────────────────────────────────────────────
  success:         '#10b981'   # Emerald — contratado, activo, guardado
  warning:         '#f59e0b'   # Amber — en negociación, pendiente
  danger:          '#ef4444'   # Rojo — eliminación, error, deuda
  # ── STATUS BADGES (valores inline extraídos del CSS) ──────
  badge-contratado-bg:     '#ecfdf5'
  badge-contratado-text:   '#065f46'
  badge-contratado-border: '#d1fae5'
  badge-negociacion-bg:    '#fffbeb'
  badge-negociacion-text:  '#92400e'
  badge-negociacion-border:'#fef3c7'
  badge-enviado-bg:        '#eff6ff'
  badge-enviado-text:      '#1e40af'
  badge-enviado-border:    '#dbeafe'
  badge-delete-bg:         '#fef2f2'
  badge-delete-text:       '#ef4444'
  badge-delete-border:     '#fee2e2'
  badge-save-bg:           '#ecfdf5'
  badge-save-text:         '#10b981'
  badge-save-border:       '#d1fae5'

typography:
  # ── Inter exclusivo — cargado desde Google Fonts ──────────
  h1:
    fontFamily: Inter
    fontSize: 1.5rem
    fontWeight: '700'
    lineHeight: '1.3'
    letterSpacing: -0.02em
  h3-card:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.025em
  body-md:
    fontFamily: Inter
    fontSize: 0.875rem
    fontWeight: '400'
    lineHeight: '1.5'
  body-sm:
    fontFamily: Inter
    fontSize: 0.8125rem
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.025em
  data-value:
    fontFamily: Inter
    fontSize: 1.5rem
    fontWeight: '600'
    lineHeight: '1.2'
  nav-item:
    fontFamily: Inter
    fontSize: 0.8125rem
    fontWeight: '500'
    lineHeight: '1.4'
  micro:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: '500'
    lineHeight: '1.2'

rounded:
  sm:  4px    # btn-action, status-badge, table-select
  md:  6px    # input, select, btn-primary, btn-action
  lg:  8px    # card, table-container

spacing:
  xs:     4px
  sm:     8px
  md:    16px
  lg:    24px
  xl:    32px
  '3xl': 48px
  sidebar-w: 220px
  main-max:  1200px
  main-pad:  '2rem 3rem'
  main-pad-mobile: '1rem'

components:
  # ── BOTONES ───────────────────────────────────────────────
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '#ffffff'
    typography: '{typography.body-sm}'
    rounded: '{rounded.md}'
    padding: '0.5rem 1rem'

  button-primary-hover:
    backgroundColor: '{colors.primary-hover}'
    textColor: '#ffffff'

  button-action:
    backgroundColor: 'transparent'
    textColor: '{colors.secondary}'
    rounded: '{rounded.sm}'
    size: '28px'

  button-action-hover:
    backgroundColor: '{colors.surface-hover}'
    textColor: '{colors.text}'

  button-action-delete-hover:
    backgroundColor: '{colors.badge-delete-bg}'
    textColor: '{colors.danger}'

  button-action-save:
    backgroundColor: '{colors.badge-save-bg}'
    textColor: '{colors.success}'

  # ── CARD (stat / dashboard grid) ──────────────────────────
  card:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    rounded: '{rounded.lg}'
    padding: '1.25rem'

  card-hover:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'

  card-highlight-hover:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'

  # ── TABLA ─────────────────────────────────────────────────
  table-container:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    rounded: '{rounded.lg}'

  table-header:
    backgroundColor: '{colors.background}'
    textColor: '{colors.text-muted}'
    typography: '{typography.label-caps}'
    padding: '0.75rem 1rem'

  table-cell:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    typography: '{typography.body-sm}'
    padding: '0.875rem 1rem'

  # ── STATUS BADGES ─────────────────────────────────────────
  badge-contratado:
    backgroundColor: '{colors.badge-contratado-bg}'
    textColor: '{colors.badge-contratado-text}'
    rounded: '{rounded.sm}'
    padding: '0.125rem 0.5rem'
    typography: '{typography.micro}'

  badge-negociacion:
    backgroundColor: '{colors.badge-negociacion-bg}'
    textColor: '{colors.badge-negociacion-text}'
    rounded: '{rounded.sm}'
    padding: '0.125rem 0.5rem'
    typography: '{typography.micro}'

  badge-enviado:
    backgroundColor: '{colors.badge-enviado-bg}'
    textColor: '{colors.badge-enviado-text}'
    rounded: '{rounded.sm}'
    padding: '0.125rem 0.5rem'
    typography: '{typography.micro}'

  # ── FORMULARIOS ───────────────────────────────────────────
  input:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    rounded: '{rounded.md}'
    padding: '0.5rem 0.75rem'

  input-focus:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'

  # ── SIDEBAR ───────────────────────────────────────────────
  sidebar:
    backgroundColor: '{colors.surface}'
    textColor: '{colors.text}'
    width: '{spacing.sidebar-w}'

  sidebar-item:
    backgroundColor: 'transparent'
    textColor: '{colors.secondary}'
    typography: '{typography.nav-item}'
    padding: '0.625rem 1rem'

  sidebar-item-active:
    backgroundColor: '{colors.surface-hover}'
    textColor: '{colors.accent}'
    typography: '{typography.nav-item}'

  # ── TOPBAR / HEADER ───────────────────────────────────────
  topbar:
    backgroundColor: 'rgba(249, 250, 251, 0.8)'
    textColor: '{colors.text}'
    padding: '0.75rem 1rem'

  # ── SUB-NAVEGACIÓN (tabs horizontales dentro de módulo) ───
  sub-nav-item:
    backgroundColor: 'transparent'
    textColor: '{colors.text-muted}'
    typography: '{typography.body-sm}'
    padding: '0.75rem 0.25rem'

  sub-nav-item-active:
    backgroundColor: 'transparent'
    textColor: '{colors.accent}'
    typography: '{typography.nav-item}'
---

## Overview

**PremiosRed Dashboard Admin** es un panel operativo interno de gestión de
colaboradores, leads, finanzas y comunicaciones para la campaña PremiosRed 2026.

El estilo es **Minimal SaaS** — inspirado en plataformas como Medusa.js y Linear.
La filosofía visual es: **funcionalidad sobre decoración**. Superficie blanca limpia,
una paleta cromática restringida (negro, gris, índigo), y densidad de información alta.

> **Nota para agentes:** Este `DESIGN.md` describe el sistema tal como existe **hoy** en el código.
> Los componentes Odoo deben respetar estos tokens — especialmente `--glass-border`,
> `--accent` y la jerarquía tipográfica de labels en `label-caps`.

---

## Colors

El sistema opera con **paleta de 3 capas**:

1. **Estructural** — `primary` (#111827, near black) y `secondary` (#6b7280, gris).
   Forman el 80% del texto y las acciones principales.

2. **Acento único** — `accent` (#4f46e5, indigo). Usado exclusivamente para:
   - Estado activo del nav lateral (background + text color)
   - Underline de 2px en sub-nav activo
   - Focus ring de inputs

3. **Semántico** — `success`, `warning`, `danger`. Cada uno con su variante de
   badge (bg suave + borde + texto oscuro). **Nunca usar el color semántico puro
   como fondo de texto** — siempre usar el par bg/text del badge.

**Regla crítica:** El `accent` SOLO aparece en estados activos/seleccionados.
No se usa en botones principales (que son `primary`, near black), ni en badges.

---

## Typography

Inter exclusivo. La jerarquía se basa en **weight + size + letter-spacing**,
no en color ni en fuentes distintas.

**Jerarquía real del proyecto:**

| Token | Uso real en el código |
|---|---|
| `h1` | Título del módulo activo en `<header>` |
| `h3-card` | Label de métrica en cards de dashboard (uppercase, 0.75rem) |
| `data-value` | Número grande en cards: ingresos, leads, sorteos |
| `label-caps` | Encabezados de columna en `<th>` (uppercase, letter-spacing) |
| `body-sm` | Celdas de tabla `<td>`, texto de formulario, labels de campo |
| `nav-item` | Botones de navegación lateral |
| `micro` | Status badges, texto de trend (`.trend.up/down`), usuario info |

**Regla anti-pattern:**
- Los `<th>` deben ser siempre `label-caps` + `text-muted`. Nunca `text` color.
- Los `.card h3` de métricas son `label-caps` + `text-muted`. El número es `data-value`.

---

## Layout & Spacing

El layout es **Sidebar + Main** de dos columnas fijas.

```
┌─────────────────────────────────────────────────────┐
│  aside (220px fixed)  │  main (flex: 1, max 1200px) │
│                       │                             │
│  Logo PREMIOS RED     │  header (h1 + user info)    │
│  ─────────────────    │  ─────────────────────────  │
│  nav (tab buttons)    │  content area               │
│                       │  (dashboard grid / table)   │
│  [user info + logout] │                             │
└─────────────────────────────────────────────────────┘
```

**Main content padding:** `2rem 3rem` desktop / `1rem` mobile.

**Dashboard Grid:** `repeat(auto-fit, minmax(240px, 1fr))` — responsive automático.
`gap: 1rem` entre cards.

**Tabla:** Siempre envuelta en `.table-container` (card con border-radius 8px,
overflow hidden). El `<thead>` usa `background: var(--background)` para diferenciarse
del `surface` blanco del tbody.

**Sidebar responsive:** En `≤1024px`, el sidebar se oculta con `transform: translateX(-100%)`
y aparece como drawer con overlay al hacer click en `.menu-toggle`.

---

## Elevation & Depth

El sistema usa **sombras mínimas** — solo dos niveles:

- **`shadow`** (`0 1px 2px rgba(0,0,0,0.05)`) — borde sutil para elementos flotantes pequeños.
- **`shadow-lg`** (`0 4px 6px -1px rgba(0,0,0,0.1)`) — hover de cards con `.highlight-hover`.

**`glass-border`** (`#e5e7eb`) es el principal separador visual. Se usa en:
- Borde de `<aside>`
- Borde de `.card`
- Borde de `.table-container`
- Separador horizontal `border-bottom: 1px solid var(--glass-border)` en rows de tabla

**Glassmorphism:** Solo en el `<header>` de main al hacer scroll en mobile:
`background: rgba(249, 250, 251, 0.8); backdrop-filter: blur(8px)`.

---

## Shapes

Todo el sistema usa `border-radius` conservador — lenguaje **"rectilinear preciso"**:

| Radio | Elemento |
|---|---|
| 4px (`rounded.sm`) | `.status-badge`, `.btn-action`, `.table-input` |
| 6px (`rounded.md`) | `input`, `select`, `button.btn-primary` |
| 8px (`rounded.lg`) | `.card`, `.table-container`, modales |

**Sin bordes redondeados grandes** — no usar `rounded.xl` ni `rounded.full`
salvo para el botón de logout móvil circular (excepción documentada).

---

## Components

### Sidebar (`<aside>`)
Ancho fijo 220px. Fondo `surface` (#fff), borde derecho `1px solid glass-border`.

Estructura:
1. `.logo` — "PREMIOS RED" texto en `primary`, peso 800, tracking amplio
2. `<nav>` — lista de `<button>` por tab disponible según rol
3. Footer de usuario — nombre, rol badge, botón logout

**Estado activo:** `background: var(--surface-hover)` + `color: var(--accent)`.
Sin borde lateral izquierdo — solo cambio de background.

### Card de Dashboard
Grid auto-fit. Contenido fijo:
- `<h3>` — label en `label-caps` + `text-muted`
- `.value` — número en `data-value` (1.5rem, 600)
- `.trend` — texto con `.trend.up` (success) o `.trend.down` (danger)

### Tabla de Leads
Componente principal del sistema. Columnas: Nombre, Tipo, Estado, Pack, Precio,
Red, Colaborador, Subcamarero, Teléfono, Email, Acciones.

Estados: `Contratado` (green badge), `En Negociación` (amber badge),
`Enviado` (blue badge) — todos con `font-size: 0.7rem; text-transform: uppercase`.

Acciones por fila: `.btn-action` (edit, delete) en `flex gap: 0.375rem`.

### Status Badges (`.status-badge`)
`border-radius: 4px`, `font-size: 0.7rem`, `font-weight: 600`, `text-transform: uppercase`.
Cada estado tiene su trío propio: `bg`, `color`, `border`.

### Sub-navegación Horizontal
Tabs dentro de módulos (Seguridad, Movimientos, etc.).
`border-bottom: 1px solid glass-border`. Item activo: `color: accent` + `::after`
pseudo-elemento de 2px de alto en `accent`.

### Módulos del Panel

| Tab | Rol mínimo | Descripción |
|---|---|---|
| `dashboard` | SUB, COL, ADM | Stats generales: leads, ingresos, red |
| `leads` | SUB, COL, ADM | Formulario de alta de leads |
| `network` | COL, ADM | Árbol jerárquico de la red |
| `my-qr` | SUB, COL | QR personal del usuario |
| `finance` | SUB, COL, ADM | Vista financiera de leads propios |
| `legal` | COL, ADM | Documentos legales |
| `email` | SUB, COL, ADM | Gestor de correos + templates |
| `audit` | ADM | Log de auditoría de acciones |
| `security` | ADM | Gestión de usuarios del sistema |
| `movements` | ADM | Historial de movimientos (sub-tab de security) |

### Control de Roles
```
ADM → acceso total (todos los tabs)
COL → dashboard, leads, network, finance, legal, email
SUB → dashboard, leads, my-qr, finance, email
```

---

## Do's and Don'ts

### Do's ✅
- Usar `var(--glass-border)` para **todos** los bordes divisorios — nunca hardcodear `#e5e7eb`.
- Usar `label-caps` (0.75rem, 600, uppercase, 0.025em tracking) para `<th>` y `.card h3`.
- Usar `text-muted` para texto secundario, `text` para contenido principal.
- Envolver siempre las tablas en `.table-container` con `border-radius: 8px; overflow: hidden`.
- Usar el trío bg/text/border para todos los status badges — nunca color sólido.
- Respetar el `canAccess(tab)` por rol antes de renderizar cualquier elemento de navegación.
- Registrar toda acción destructiva en `logs_movimientos` vía Supabase.

### Don'ts ❌
- No usar `accent` (#4f46e5) en botones de acción — es exclusivo de estados activos.
- No aplicar `border-radius` mayor a 8px en cards o tablas.
- No mostrar tabs de ADM a roles COL o SUB — la función `canAccess` es obligatoria.
- No hardcodear colores — usar siempre `var(--token)`.
- No usar `glassmorphism` fuera del header sticky en mobile.
- No mezclar `data-value` (1.5rem) con texto normal en la misma línea visual.
- No añadir sombras a `.btn-action` — solo a `.card.highlight-hover` en hover.

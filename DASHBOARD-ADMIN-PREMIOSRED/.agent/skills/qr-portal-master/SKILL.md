---
name: qr-portal-master
description: Master architect skill for the PremiosRed QR Portal, covering multi-role dashboards, the Canva-style design engine, and lead tracking architecture.
---

# QR Portal Master Architect Skill

This skill defines the architectural standards and development workflows for the PremiosRed ecosystem. It focuses on creating a high-end, scalable marketing platform driven by QR technology, printable design tools, and multi-tier management.

## Core Architectural Pillars

### 1. Multi-Role Dashboard Strategy
The system uses a unified `DashboardPage` that delegates rendering to specialized components based on the authenticated user's role:
- **ClientDashboard**: Focuses on coupon management, raffle entries, and charity impact.
- **PromoterDashboard**: Emphasizes sales tracking, scan counts per zone, and commission management.
- **CompanyDashboard**: Handles coupon stock and brand visibility.
- **SuperAdmin (CRM Master)**: Full visibility into campaigns, global sales, donaciones, and system logs.

### 2. Canva-Style Design Engine
A flagship feature of the portal is the reactive design tool for creating printable QR material.
- **State Management**: Uses the `useDesign` hook to handle `zoom`, `pan`, `format`, and `content`.
- **Templates**: Hierarchical components (e.g., `TemplateA4V2`) that map design state to print-ready HTML/CSS.
- **Export Pipeline**: Combines `html-to-image` for high-fidelity rasterization and `jspdf` for document orchestration.
- **Interaction**: Supports drag-and-drop reordering of "Packs" and real-time content updates through the `Sidebar` controls.

### 3. Lead & Security Architecture (SHA-256)
All physical-to-digital transitions must be secure and trackable:
- **Encrypted Identification**: Every lead record or specialized poster must use a SHA-256 hash (generated via Web Crypto API) as its public identifier.
- **Scan Tracking**: The system captures scan metadata (timestamp, device info) through the `LeadRecord` model.
- **Conversion Loop**: Tracks the transition from a generic QR scan to a successful payment using `tracking_material_id`.

## UI & UX Standards (Premium Aesthetic)

- **Palette**: Slate-900 (Backgrounds), Orange-500/600 (Primary/CTAs), and Indigo-600 (Admin/Trust).
- **Transitions**: Mandatory use of `animate-in fade-in` and `duration-XXX` classes for all view entries.
- **Interactive Elements**: Use hover-responsive shadows (`hover:shadow-md`) and scale transforms (`hover:scale-105`) to create a "living" interface.
- **Loading States**: Skeletons or branded spinners (border-t-transparent) for all async operations.

## Development Workflow

1.  **Type-First Evolution**: Update `types.ts` before modifying any state or service logic.
2.  **Service Abstraction**: All data access must go through `supabaseService.ts`, allowing for transparent switching between mock data and real Supabase implementation.
3.  **Modular View Pattern**: Keep the `AdminPage.tsx` light by encapsulating complex logic in specific `views/` (e.g., `VentasView`, `LeadsQRView`).
4.  **Template Iteration**: When adding new formats, create a new `TemplateXXX` component and register it in the formats dictionary within `default_data.json`.

## Implementation Checklist

- [ ] Routes are protected by role-based logic.
- [ ] SHA-256 is used for all public-facing IDs.
- [ ] Canva editor exports high-resolution PDFs.
- [ ] Dashboards show real-time transitions and feedback.
- [ ] Supabase Service covers all CRUD operations for the target entity.

/** @odoo-module **/
// ⚠️ REGLA DE ORO #1: Esta línea debe ser la primera del archivo.

import { Component, useState, onWillStart } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { session } from "@web/session";

// Importar sub-componentes — Operaciones
import { PrDashboard } from "./components/Dashboard";
import { PrLeadForm } from "./components/LeadForm";
import { PrNetworkView } from "./components/NetworkView";
import { PrMyQRView } from "./components/MyQRView";
import { PrEmailManager } from "./components/EmailManager";
import { PrFinanceView } from "./components/FinanceView";
import { PrLegalView } from "./components/LegalView";
import { PrAuditView } from "./components/AuditView";
import { PrSecurityView } from "./components/SecurityView";
import { PrOnboardingView } from "./components/OnboardingView";
// Importar sub-componentes — Portal de Ventas
import { PrEmpresasView } from "./components/EmpresasView";
import { PrCuponesView } from "./components/CuponesView";
import { PrPromotoresView } from "./components/PromotoresView";
import { PrPacksView } from "./components/PacksView";

/**
 * DashboardApp — Componente raíz PremiosRed.
 * Gestiona la navegación entre secciones y los datos globales.
 *
 * Fuente de verdad:
 * - Leads:  pr.lead (modelo propio del módulo)
 * - Red:    pr.actor (modelo propio — COL/SUB/CCP/COM/ASE)
 * - Email:  pr.email.log + pr.email.template
 * - CRM nativo (crm.lead): solo para leads que vienen del API Gateway externo
 */
class DashboardApp extends Component {
    // ⚠️ REGLA DE ORO #2: Coincide con t-name en app.xml
    static template = "promocionesred_dashboard.DashboardApp";

    static components = {
        PrDashboard,
        PrLeadForm,
        PrNetworkView,
        PrMyQRView,
        PrEmailManager,
        PrFinanceView,
        PrLegalView,
        PrAuditView,
        PrSecurityView,
        PrOnboardingView,
        PrEmpresasView,
        PrCuponesView,
        PrPromotoresView,
        PrPacksView,
    };

    static props = ["*"]; // Acepta props de Odoo (action, resId, etc.)

    setup() {
        // ── Servicios ────────────────────────────────────────────
        this.orm = useService("orm");
        this.notification = useService("notification");
        this.session = session;
        this.isAdmin = session.is_admin || session.is_superuser || false;

        // ── Estado global ────────────────────────────────────────
        this.state = useState({
            activeTab: "dashboard",
            isMenuOpen: false,
            isLoading: true,
            leads: [],
            network: [],
            emailHistory: [],
            emailTemplates: [],
            stats: {
                total_leads: 0,
                conversion_rate: 0,
                active_sponsors: 0,
                guarantee_fund: 0,
                total_revenue: 0,
                matrix_profit: 0,
                network_payout: 0,
            },
        });

        // ── Carga inicial ────────────────────────────────────────
        onWillStart(async () => {
            await this._fetchData();
        });
    }

    // ── Datos globales ───────────────────────────────────────────────────

    async _fetchData() {
        this.state.isLoading = true;
        try {
            // ── 1. Leads propios del módulo (pr.lead) ────────────────────
            // pr.lead es la fuente de verdad para el pipeline comercial
            this.state.leads = await this.orm.searchRead(
                "pr.lead",
                [],
                ["id", "name", "email", "phone", "lead_type", "status", "pack", "pack_price", "city", "province", "create_date"],
                { order: "create_date desc" }
            );

            // ── 2. Red de actores (pr.actor) ─────────────────────────────
            // pr.actor es la fuente de verdad para COL/SUB/CCP/COM/ASE
            this.state.network = await this.orm.searchRead(
                "pr.actor",
                [],
                ["id", "name", "email", "actor_type", "status", "commission_pct",
                 "parent_id", "municipio", "provincia", "scan_count", "qr_code_id"]
            );

            // ── 3. Historial de correos ──────────────────────────────────
            this.state.emailHistory = await this.orm.searchRead(
                "pr.email.log",
                [],
                ["id", "lead_id", "recipient", "name", "category",
                 "subject", "sent_at", "views", "clicks", "country", "last_action"],
                { order: "sent_at desc", limit: 100 }
            );

            // ── 4. Plantillas de correo ──────────────────────────────────
            this.state.emailTemplates = await this.orm.searchRead(
                "pr.email.template",
                [],
                ["id", "name", "subject", "body"]
            );

            // ── 5. KPIs globales de leads ────────────────────────────────
            try {
                const leadStats = await this.orm.call("pr.lead", "get_dashboard_stats", []);
                this.state.stats = { ...this.state.stats, ...leadStats };
            } catch (_) {
                // Calcular localmente si el método falla
                const contratados = this.state.leads.filter(l => l.status === "Contratado");
                const total = this.state.leads.length;
                const revenue = contratados.reduce((s, l) => s + (l.pack_price || 0), 0);
                this.state.stats = {
                    total_leads:      total,
                    conversion_rate:  total > 0 ? Math.round(contratados.length / total * 1000) / 10 : 0,
                    active_sponsors:  contratados.length,
                    guarantee_fund:   Math.round(revenue * 0.10 * 100) / 100,
                    total_revenue:    revenue,
                    matrix_profit:    Math.round(revenue * 0.55 * 100) / 100,
                    network_payout:   Math.round(revenue * 0.45 * 100) / 100,
                };
            }

        } catch (e) {
            this.notification.add("Error al cargar datos: " + e.message, { type: "danger" });
        } finally {
            this.state.isLoading = false;
        }
    }

    // ── Navegación ───────────────────────────────────────────────────────

    setTab(tab) {
        this.state.activeTab = tab;
        this.state.isMenuOpen = false;
    }

    toggleMenu() {
        this.state.isMenuOpen = !this.state.isMenuOpen;
    }

    closeMenu() {
        this.state.isMenuOpen = false;
    }

    // ── Permisos por rol Odoo ────────────────────────────────────────────

    get userRole() {
        if (this.isAdmin) return "ADM";
        return "ADM"; // Por defecto ADM — personalizar con grupos Odoo
    }

    canAccess(tab) {
        const role = this.userRole;
        if (role === "ADM") return true;
        const colTabs = ["dashboard", "leads", "network", "finance", "legal", "email"];
        const subTabs = ["dashboard", "leads", "my-qr", "finance", "email"];
        if (role === "COL") return colTabs.includes(tab);
        if (role === "SUB") return subTabs.includes(tab);
        return false;
    }

    // ── CRUD Leads (pr.lead) ─────────────────────────────────────────────

    async addLead(data) {
        try {
            await this.orm.create("pr.lead", [data]);
            await this._fetchData();
            this.notification.add("Lead registrado correctamente.", { type: "success" });
            return true;
        } catch (e) {
            this.notification.add("Error al registrar lead: " + e.message, { type: "danger" });
            return false;
        }
    }

    async updateLead(id, data) {
        try {
            await this.orm.write("pr.lead", [id], data);
            await this._fetchData();
        } catch (e) {
            this.notification.add("Error al actualizar lead: " + e.message, { type: "danger" });
        }
    }

    async deleteLead(id) {
        try {
            await this.orm.unlink("pr.lead", [id]);
            this.state.leads = this.state.leads.filter(l => l.id !== id);
        } catch (e) {
            this.notification.add("Error al eliminar lead: " + e.message, { type: "danger" });
        }
    }

    // ── CRUD Red de Actores (pr.actor) ───────────────────────────────────

    async addNetworkActor(data) {
        try {
            await this.orm.create("pr.actor", [data]);
            await this._fetchData();
            this.notification.add("Actor de red registrado.", { type: "success" });
            return true;
        } catch (e) {
            this.notification.add("Error: " + e.message, { type: "danger" });
            return false;
        }
    }

    async updateNetworkActor(id, data) {
        try {
            await this.orm.write("pr.actor", [id], data);
            await this._fetchData();
        } catch (e) {
            this.notification.add("Error: " + e.message, { type: "danger" });
        }
    }

    async deleteNetworkActor(id) {
        try {
            await this.orm.unlink("pr.actor", [id]);
            this.state.network = this.state.network.filter(n => n.id !== id);
        } catch (e) {
            this.notification.add("Error: " + e.message, { type: "danger" });
        }
    }

    // ── Email ────────────────────────────────────────────────────────────

    async clearEmailHistory() {
        try {
            const ids = this.state.emailHistory.map(h => h.id);
            if (ids.length > 0) await this.orm.unlink("pr.email.log", ids);
            this.state.emailHistory = [];
            this.notification.add("Historial de correos eliminado.", { type: "success" });
        } catch (e) {
            this.notification.add("Error: " + e.message, { type: "danger" });
        }
    }

    async saveTemplate(tpl) {
        try {
            if (tpl.id) {
                await this.orm.write("pr.email.template", [tpl.id], tpl);
            } else {
                await this.orm.create("pr.email.template", [tpl]);
            }
            await this._fetchData();
            return true;
        } catch (e) {
            this.notification.add("Error al guardar plantilla: " + e.message, { type: "danger" });
            return false;
        }
    }
}

// ⚠️ REGLA DE ORO #3: Coincide con <field name="tag"> en actions.xml
registry.category("actions").add("promocionesred.DashboardApp", DashboardApp);

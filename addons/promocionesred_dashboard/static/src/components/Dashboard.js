/** @odoo-module **/
// PREMIOSRED -- Dashboard v5 -- Datos reales desde ORM (sin mock)
// Ref: D:\Dev\PREMIOSRED-PANEL-UNIFICADO\src\modules\03-admin-empresas\views\DashboardView.tsx
import { Component, useState, onMounted } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

// Acciones rápidas — configuración de navegación (no son datos, son UI)
const QUICK_ACTIONS = [
    { label: "Onboarding Actores", section: "onboarding",  primary: true  },
    { label: "Empresas",           section: "empresas",    primary: false },
    { label: "Cupones",            section: "cupones",     primary: false },
    { label: "Red",                section: "network",     primary: false },
    { label: "Finanzas",           section: "finance",     primary: false },
    { label: "Legal",              section: "legal",       primary: false },
];

export class PrDashboard extends Component {
    static template = "promocionesred_dashboard.PrDashboard";
    static props = {
        stats:    { type: Object,   optional: true },
        leads:    { type: Array,    optional: true },
        onDelete: { type: Function, optional: true },
        onUpdate: { type: Function, optional: true },
        navigate: { type: Function, optional: true },
    };

    setup() {
        this.orm          = useService("orm");
        this.notification = useService("notification");

        this.state = useState({
            // Actores por tipo (datos reales)
            actorStats:  { total: 0, activos: 0, cols: 0, subs: 0, ccps: 0, coms: 0, ases: 0 },
            // Ventas recientes reales (últimos cupones creados)
            recentSales: [],
            // Actividad reciente (últimos actores + cupones)
            recentFeed:  [],
            // Estadísticas de cupones
            cuponStats:  { total: 0, used: 0, available: 0, total_revenue: 0 },
            // Donaciones
            donStats:    { total_historico: 0 },
            loading:     true,
            editingId:   null,
            editValues:  {},
        });

        // Calcular días hasta el kill switch
        this.daysLeft = Math.max(
            0,
            Math.ceil((new Date("2026-12-21T23:59:59").getTime() - Date.now()) / 86400000)
        );

        onMounted(() => this._loadDashboardData());
    }

    async _loadDashboardData() {
        this.state.loading = true;
        try {
            // ── 1. KPIs de actores ─────────────────────────────────────
            const actorStats = await this.orm.call("pr.actor", "get_onboarding_stats", []);
            this.state.actorStats = actorStats;

            // ── 2. Últimas ventas reales (cupones más recientes) ────────
            const recentCupones = await this.orm.searchRead(
                "pr.cupon",
                [],
                ["code", "actor_id", "pack_id", "pack_price", "sale_type", "created_at", "status"],
                { order: "created_at desc", limit: 8 }
            );
            this.state.recentSales = recentCupones.map(c => ({
                id:     c.id,
                local:  c.actor_id ? c.actor_id[1] : "Portal directo",
                pack:   c.pack_id ? c.pack_id[1] : "Pack General",
                pvp:    c.pack_price || 6,
                date:   c.created_at ? new Date(c.created_at).toLocaleDateString("es-ES", { day: "numeric", month: "short" }) : "",
                ok:     c.status !== "expired",
            }));

            // ── 3. Stats de cupones ─────────────────────────────────────
            const cuponStats = await this.orm.call("pr.cupon", "get_cupones_stats", []);
            this.state.cuponStats = cuponStats;

            // ── 4. Stats de donaciones ──────────────────────────────────
            const donStats = await this.orm.call("pr.donacion", "get_donaciones_stats", []);
            this.state.donStats = donStats;

            // ── 5. Feed de actividad reciente ───────────────────────────
            // Últimos actores dados de alta
            const recentActors = await this.orm.searchRead(
                "pr.actor",
                [],
                ["name", "actor_type", "status", "create_date"],
                { order: "create_date desc", limit: 4 }
            );

            const feedActors = recentActors.map(a => ({
                t:     a.create_date ? new Date(a.create_date).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : "--:--",
                label: a.status === "ACTIVO" ? "ACTIV." : "ALTA",
                text:  `${a.name} (${a.actor_type}) — Estado: ${a.status.toLowerCase()}`,
            }));

            // Últimas ventas como feed
            const feedVentas = this.state.recentSales.slice(0, 4).map(s => ({
                t:     s.date,
                label: "VENTA",
                text:  `${s.local} — Pack ${s.pack} ${s.pvp} EUR`,
            }));

            // Mezclar y ordenar (más reciente primero, limitado a 8)
            this.state.recentFeed = [...feedVentas, ...feedActors].slice(0, 8);

        } catch (e) {
            this.notification.add("Error al cargar dashboard: " + e.message, { type: "warning" });
        } finally {
            this.state.loading = false;
        }
    }

    // ── KPI helpers (datos reales) ─────────────────────────────────────────
    get leads()       { return this.props.leads || []; }
    get stats()       { return this.props.stats || {}; }

    get totalActors() { return this.state.actorStats.total || 0; }
    get activeActors(){ return this.state.actorStats.activos || 0; }
    get colCount()    { return this.state.actorStats.cols || 0; }
    get revenue()     { return this.state.cuponStats.total_revenue || 0; }
    get totalCupones(){ return this.state.cuponStats.total || 0; }
    get totalDonaciones(){ return this.state.donStats.total_historico || 0; }

    // ── Conteo por tipo de actor (datos reales) ────────────────────────────
    get actorTypes() {
        const stats = this.state.actorStats;
        const total = stats.total || 1; // evitar división por cero
        return [
            { code: "COL", name: "Colaboradores",    n: stats.cols  || 0, pct: Math.round((stats.cols  || 0) / total * 100), color: "#4f46e5" },
            { code: "SUB", name: "Subcolaboradores", n: stats.subs  || 0, pct: Math.round((stats.subs  || 0) / total * 100), color: "#059669" },
            { code: "CCP", name: "Captadores",       n: stats.ccps  || 0, pct: Math.round((stats.ccps  || 0) / total * 100), color: "#7c3aed" },
            { code: "COM", name: "Comerciales",      n: stats.coms  || 0, pct: Math.round((stats.coms  || 0) / total * 100), color: "#0891b2" },
            { code: "ASE", name: "Asesores",         n: stats.ases  || 0, pct: Math.round((stats.ases  || 0) / total * 100), color: "#d97706" },
        ];
    }

    // ── Feed y ventas (datos reales dinámicos) ─────────────────────────────
    get feed()         { return this.state.recentFeed  || []; }
    get sales()        { return this.state.recentSales || []; }
    get quickActions() { return QUICK_ACTIONS; }
    get scans()        { return this.state.actorStats.total_scans || 0; }

    // ── Color de eventos en el feed ────────────────────────────────────────
    feedColor(label) {
        if (label === "VENTA")  return "#16a34a";
        if (label === "ACTIV.") return "#4f46e5";
        return "#d97706";
    }

    // ── Inline lead editing ───────────────────────────────────────────────
    getTypeLabel(type) {
        const m = { SPP: "Empresas", PAT: "Patrocinador", COL: "Colaborador", CCP: "Captador", SUB: "Subcolaborador", CLI: "Cliente", EMP: "Empleado", ASE: "Asesor", COM: "Comercial" };
        return m[type] || type;
    }
    formatDate(d) {
        if (!d) return "-";
        return new Date(d).toLocaleDateString("es-ES");
    }
    formatRevenue(n) {
        return (n || 0).toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    startEditing(lead) {
        this.state.editingId  = lead.id;
        this.state.editValues = { ...lead };
    }
    cancelEditing() {
        this.state.editingId  = null;
        this.state.editValues = {};
    }
    async saveEdit() {
        if (this.props.onUpdate) {
            await this.props.onUpdate(this.state.editingId, {
                name:      this.state.editValues.name,
                lead_type: this.state.editValues.lead_type,
                email:     this.state.editValues.email,
                phone:     this.state.editValues.phone,
                status:    this.state.editValues.status,
            });
        }
        this.state.editingId = null;
    }
    async handleDelete(id) {
        if (window.confirm("¿Eliminar este lead?") && this.props.onDelete) {
            await this.props.onDelete(id);
        }
    }
    onEditField(field, ev) {
        this.state.editValues = { ...this.state.editValues, [field]: ev.target.value };
    }

    // ── Navegación quick actions ──────────────────────────────────────────
    goTo(section) {
        if (typeof this.props.navigate === "function") {
            this.props.navigate(section);
        }
    }
}

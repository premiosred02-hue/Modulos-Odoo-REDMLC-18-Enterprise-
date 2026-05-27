/** @odoo-module **/
/**
 * PREMIOSRED — PacksView v3
 * Catálogo de packs + botón Nuevo + enlace a backend Odoo
 */
import { Component, useState, onWillStart } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

const STATUS_CFG = {
    active:   { color: "#059669", bg: "rgba(5,150,105,0.1)",   label: "Activo",        icon: "✅" },
    inactive: { color: "#6b7280", bg: "rgba(107,114,128,0.1)", label: "Inactivo",       icon: "⏸️" },
    future:   { color: "#4f46e5", bg: "rgba(79,70,229,0.1)",   label: "Campaña futura", icon: "🔜" },
};

export class PrPacksView extends Component {
    static template = "promocionesred_dashboard.PacksView";

    setup() {
        this.orm    = useService("orm");
        this.action = useService("action");

        this.state  = useState({
            packs:   [],
            loading: true,
            error:   "",
        });
        onWillStart(() => this.loadData());
    }

    async loadData() {
        this.state.loading = true;
        this.state.error   = "";
        try {
            const data = await this.orm.call("pr.pack", "get_packs_data", []);
            this.state.packs = Array.isArray(data) ? data : [];
        } catch (e) {
            console.error("[PacksView] Error:", e);
            // Fallback: searchRead directo
            try {
                const rows = await this.orm.searchRead(
                    "pr.pack", [],
                    ["id","name","code","price","donation_pct","donation_per_unit",
                     "pack_status","campaign_year","sorteo_ref",
                     "total_sold","total_revenue","total_donations"],
                    { order: "pack_status asc, price asc" }
                );
                this.state.packs = rows.map(r => ({
                    ...r,
                    total_sold:      r.total_sold || 0,
                    total_revenue:   r.total_revenue || 0,
                    total_donations: r.total_donations || 0,
                }));
            } catch (e2) {
                this.state.error = "Error al cargar packs: " + (e2.message || "");
                this.state.packs = [];
            }
        } finally {
            this.state.loading = false;
        }
    }

    // ── Getters ───────────────────────────────────────────────────────────
    get activePacks()    { return this.state.packs.filter(p => p.pack_status === "active"); }
    get totalRevenue()   { return this.state.packs.reduce((s, p) => s + (p.total_revenue   || 0), 0); }
    get totalDonations() { return this.state.packs.reduce((s, p) => s + (p.total_donations || 0), 0); }
    get totalSold()      { return this.state.packs.reduce((s, p) => s + (p.total_sold      || 0), 0); }

    // ── Helpers ───────────────────────────────────────────────────────────
    statusCfg(s) { return STATUS_CFG[s] || STATUS_CFG.inactive; }
    fmt(n) { return (n || 0).toLocaleString("es-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 2 }); }

    // ── Navegación al backend Odoo ────────────────────────────────────────
    openPacksList() {
        this.action.doAction({
            type: "ir.actions.act_window",
            name: "Packs de Producto",
            res_model: "pr.pack",
            views: [[false, "list"], [false, "form"]],
            target: "current",
        });
    }

    newPack() {
        this.action.doAction({
            type: "ir.actions.act_window",
            name: "Nuevo Pack",
            res_model: "pr.pack",
            views: [[false, "form"]],
            target: "current",
            context: { default_pack_status: "active", default_campaign_year: new Date().getFullYear() },
        });
    }

    openPack(packId) {
        this.action.doAction({
            type: "ir.actions.act_window",
            name: "Pack",
            res_model: "pr.pack",
            views: [[false, "form"]],
            res_id: packId,
            target: "current",
        });
    }
}

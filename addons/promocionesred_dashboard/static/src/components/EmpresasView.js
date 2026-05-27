/** @odoo-module **/
/**
 * PREMIOSRED — EmpresasView v7 (Producción)
 * CRUD completo para pr.actor tipo COL
 * 100% alineado con campos reales del modelo pr.actor
 */
import { Component, useState, onWillStart } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

const SECTOR_ICONS = {
    hosteleria:   "🍺", restauracion: "🍽️", transporte: "🚌",
    hotel:        "🏨", comercio:     "🛍️", aerolinea:  "✈️", otro: "🏢",
};
const KYB_CFG = {
    pending:   { color: "#6b7280", bg: "rgba(107,114,128,0.1)", label: "Pendiente",  icon: "⏳" },
    submitted: { color: "#4f46e5", bg: "rgba(79,70,229,0.1)",   label: "Enviado",    icon: "📤" },
    approved:  { color: "#059669", bg: "rgba(5,150,105,0.1)",   label: "Aprobado",   icon: "✅" },
    rejected:  { color: "#dc2626", bg: "rgba(220,38,38,0.1)",   label: "Rechazado",  icon: "❌" },
};

// Formulario vacío para nueva empresa COL
const EMPTY_FORM = () => ({
    id: null,
    name: "", code: "", tax_id: "", sector: "", municipio: "",
    email: "", phone: "", website: "",
    kyb_status: "pending", iban_verified: false, banco_iban: "",
    status: "ACTIVO",
    qr_code_id: "", commission_pct: 45,
    notes: "", extra_data: "",
    subs_count: 0, total_sales: 0, total_earned: 0,
    activated_at: "", valid_until: "",
});

export class PrEmpresasView extends Component {
    static template = "promocionesred_dashboard.EmpresasView";

    setup() {
        this.orm          = useService("orm");
        this.notification = useService("notification");

        this.state = useState({
            cols:      [],
            loading:   true,
            search:    "",
            fSector:   "all",
            fKYB:      "all",
            fStatus:   "all",   // all | ACTIVO | BAJA
            // Panel lateral
            panel:     false,
            panelMode: "view",  // 'view' | 'edit' | 'new'
            activeTab: "datos", // 'datos' | 'financiero' | 'kyb'
            form:      EMPTY_FORM(),
            saving:    false,
            saveError: "",
        });

        onWillStart(() => this.loadData());
    }

    // ── Carga de datos ─────────────────────────────────────────────────────
    async loadData() {
        this.state.loading = true;
        try {
            const rows = await this.orm.searchRead(
                "pr.actor",
                [["actor_type", "=", "COL"]],
                [
                    "id", "name", "code", "tax_id", "sector", "municipio",
                    "email", "phone",
                    "kyb_status", "iban_verified", "banco_iban",
                    "status", "qr_code_id", "commission_pct",
                    "total_sales", "total_earned",
                    "subs_count", "cols_captados",
                    "activated_at", "valid_until",
                    "captor_id",
                ],
                { limit: 200, order: "name asc" }
            );
            this.state.cols = rows.map(r => ({
                id:            r.id,
                name:          r.name,
                code:          r.code || "",
                tax_id:        r.tax_id || "",
                sector:        r.sector || "",
                municipio:     r.municipio || "",
                email:         r.email || "",
                phone:         r.phone || "",
                kyb_status:    r.kyb_status || "pending",
                iban_verified: r.iban_verified || false,
                banco_iban:    r.banco_iban || "",
                status:        r.status || "ACTIVO",
                qr_code_id:    r.qr_code_id || "",
                commission_pct: r.commission_pct || 45,
                total_sales:   r.total_sales || 0,
                total_earned:  r.total_earned || 0,
                subs_count:    r.subs_count || 0,
                cols_captados: r.cols_captados || 0,
                activated_at:  r.activated_at ? String(r.activated_at).substring(0, 10) : "",
                valid_until:   r.valid_until || "",
                captor_name:   r.captor_id ? r.captor_id[1] : "",
            }));
        } catch (e) {
            console.error("[EmpresasView] Error cargando empresas:", e);
            this.notification.add("Error al cargar empresas COL: " + (e.message || ""), { type: "danger" });
            this.state.cols = [];
        } finally {
            this.state.loading = false;
        }
    }

    // ── Getters reactivos ─────────────────────────────────────────────────
    get filtered() {
        return this.state.cols.filter(c => {
            if (this.state.fSector !== "all" && c.sector !== this.state.fSector) return false;
            if (this.state.fKYB    !== "all" && c.kyb_status !== this.state.fKYB) return false;
            if (this.state.fStatus !== "all" && c.status !== this.state.fStatus) return false;
            if (this.state.search) {
                const q = this.state.search.toLowerCase();
                return (c.name      || "").toLowerCase().includes(q) ||
                       (c.municipio || "").toLowerCase().includes(q) ||
                       (c.tax_id    || "").toLowerCase().includes(q) ||
                       (c.code      || "").toLowerCase().includes(q) ||
                       (c.email     || "").toLowerCase().includes(q);
            }
            return true;
        });
    }

    get kpis() {
        const cols = this.state.cols;
        return {
            total:        cols.length,
            activos:      cols.filter(c => c.status === "ACTIVO").length,
            baja:         cols.filter(c => c.status !== "ACTIVO").length,
            kyb_aprobado: cols.filter(c => c.kyb_status === "approved").length,
            kyb_pend:     cols.filter(c => c.kyb_status === "pending" || c.kyb_status === "submitted").length,
            total_subs:   cols.reduce((s, c) => s + (c.subs_count  || 0), 0),
            total_sales:  cols.reduce((s, c) => s + (c.total_sales  || 0), 0),
            total_earned: cols.reduce((s, c) => s + (c.total_earned || 0), 0),
        };
    }

    // ── Helpers ───────────────────────────────────────────────────────────
    sectorIcon(sector) { return SECTOR_ICONS[sector] || "🏢"; }
    kybCfg(status)     { return KYB_CFG[status] || KYB_CFG.pending; }
    fmt(n) { return (n || 0).toLocaleString("es-ES", { style: "currency", currency: "EUR" }); }
    statusBadgeStyle(status) {
        return status === "ACTIVO"
            ? "background:rgba(5,150,105,0.12);color:#059669;border:1px solid rgba(5,150,105,0.25)"
            : "background:rgba(220,38,38,0.1);color:#dc2626;border:1px solid rgba(220,38,38,0.2)";
    }

    // ── Filtros ───────────────────────────────────────────────────────────
    setSearch(ev)  { this.state.search  = ev.target.value; }
    setSector(ev)  { this.state.fSector = ev.target.value; }
    setKYB(ev)     { this.state.fKYB    = ev.target.value; }
    setStatus(ev)  { this.state.fStatus = ev.target.value; }

    // ── Panel lateral ─────────────────────────────────────────────────────
    openDetail(col, mode = "view") {
        this.state.form      = { ...col };
        this.state.panelMode = mode;
        this.state.panel     = true;
        this.state.saveError = "";
        this.state.activeTab = "datos";
    }

    switchToEdit() {
        this.state.panelMode = "edit";
        this.state.saveError = "";
    }

    newEmpresa() {
        this.state.form      = EMPTY_FORM();
        this.state.panelMode = "new";
        this.state.panel     = true;
        this.state.saveError = "";
        this.state.activeTab = "datos";
    }

    closePanel() {
        this.state.panel     = false;
        this.state.panelMode = "view";
        this.state.saveError = "";
    }

    setField(field, value) {
        this.state.form[field] = value;
        this.state.saveError   = "";
    }

    setFormTab(tab) { this.state.activeTab = tab; }

    // ── Toggle estado rápido desde la tabla ───────────────────────────────
    async toggleStatus(col) {
        const newStatus = col.status === "ACTIVO" ? "BAJA" : "ACTIVO";
        try {
            await this.orm.write("pr.actor", [col.id], { status: newStatus });
            col.status = newStatus;
            this.state.cols = [...this.state.cols];
            this.notification.add(
                `${col.name} → ${newStatus === "ACTIVO" ? "Activada ✅" : "Dada de baja 🚫"}`,
                { type: "success" }
            );
        } catch (e) {
            this.notification.add("Error al cambiar estado: " + (e.message || ""), { type: "danger" });
        }
    }

    // ── Validación ────────────────────────────────────────────────────────
    _validate() {
        if (!this.state.form.name || !this.state.form.name.trim()) {
            this.state.saveError = "El nombre de la empresa es obligatorio.";
            return false;
        }
        return true;
    }

    // ── Guardar (crear o actualizar) ──────────────────────────────────────
    async saveEmpresa() {
        if (!this._validate()) return;
        this.state.saving    = true;
        this.state.saveError = "";
        const f = this.state.form;

        const payload = {
            name:           f.name,
            tax_id:         f.tax_id       || false,
            sector:         f.sector       || false,
            municipio:      f.municipio    || false,
            email:          f.email        || false,
            phone:          f.phone        || false,
            kyb_status:     f.kyb_status   || "pending",
            iban_verified:  f.iban_verified || false,
            banco_iban:     f.banco_iban    || false,
            status:         f.status        || "ACTIVO",
            actor_type:     "COL",
            commission_pct: f.commission_pct || 45,
        };

        try {
            if (this.state.panelMode === "new" || !f.id) {
                const ids   = await this.orm.create("pr.actor", [payload]);
                const newId = Array.isArray(ids) ? ids[0] : ids;
                // Recargar para obtener code generado por secuencia
                const fresh = await this.orm.read("pr.actor", [newId], [
                    "id", "name", "code", "tax_id", "sector", "municipio",
                    "email", "phone", "kyb_status", "iban_verified", "banco_iban",
                    "status", "qr_code_id", "commission_pct",
                    "total_sales", "total_earned", "subs_count", "activated_at",
                ]);
                if (fresh && fresh.length > 0) {
                    const r = fresh[0];
                    this.state.cols = [...this.state.cols, {
                        ...r,
                        municipio:    r.municipio || "",
                        banco_iban:   r.banco_iban || "",
                        status:       r.status || "ACTIVO",
                        activated_at: r.activated_at ? String(r.activated_at).substring(0, 10) : "",
                    }];
                }
                this.notification.add(`✅ Empresa "${f.name}" creada correctamente`, { type: "success" });
            } else {
                await this.orm.write("pr.actor", [f.id], payload);
                this.state.cols = this.state.cols.map(c =>
                    c.id === f.id ? { ...c, ...payload, municipio: f.municipio } : c
                );
                this.notification.add(`✅ "${f.name}" actualizada correctamente`, { type: "success" });
            }
            this.closePanel();
        } catch (e) {
            console.error("[EmpresasView] Error ORM saveEmpresa:", e);
            this.state.saveError = "Error al guardar: " + (e.data?.message || e.message || "Error desconocido");
        } finally {
            this.state.saving = false;
        }
    }

    // ── Eliminar ──────────────────────────────────────────────────────────
    async deleteEmpresa() {
        const f = this.state.form;
        if (!f.id) return;
        if (!window.confirm(`¿Eliminar "${f.name}"? Esta acción no se puede deshacer.`)) return;
        this.state.saving = true;
        try {
            await this.orm.unlink("pr.actor", [f.id]);
            this.state.cols = this.state.cols.filter(c => c.id !== f.id);
            this.notification.add(`"${f.name}" eliminada.`, { type: "info" });
            this.closePanel();
        } catch (e) {
            this.notification.add("Error al eliminar: " + (e.data?.message || e.message || ""), { type: "danger" });
        } finally {
            this.state.saving = false;
        }
    }
}

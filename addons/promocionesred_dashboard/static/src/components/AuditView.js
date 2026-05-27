/** @odoo-module **/
// ── PREMIOSRED — AuditView — Log de auditoría real desde pr.audit.log ─────
import { Component, useState, onMounted } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

const ACTION_LABELS = {
    create: "➕ Creación",
    write:  "✏️ Modificación",
    unlink: "🗑️ Eliminación",
    login:  "🔐 Sesión iniciada",
    logout: "🔓 Sesión cerrada",
    export: "📤 Exportación",
    custom: "⚙️ Acción personalizada",
};

const ACTION_COLORS = {
    create: "#16a34a",
    write:  "#4f46e5",
    unlink: "#dc2626",
    login:  "#0891b2",
    logout: "#6b7280",
    export: "#d97706",
    custom: "#7c3aed",
};

const MODEL_LABELS = {
    "pr.actor":    "🏪 Actores",
    "pr.cupon":    "🎟️ Cupones",
    "pr.pack":     "📦 Packs",
    "pr.donacion": "💝 Donaciones",
    "pr.lead":     "📋 Leads",
    "res.users":   "👤 Usuarios",
};

export class PrAuditView extends Component {
    static template = "promocionesred_dashboard.PrAuditView";
    static props = {};

    setup() {
        this.orm          = useService("orm");
        this.notification = useService("notification");

        this.state = useState({
            logs:         [],
            stats:        { total: 0, hoy: 0, por_accion: {} },
            loading:      true,
            filterModel:  "",
            filterAction: "",
            limit:        50,
            selectedLog:  null,
        });

        onMounted(() => this._loadLogs());
    }

    async _loadLogs() {
        this.state.loading = true;
        try {
            // Intentar cargar desde pr.audit.log
            const logs = await this.orm.call(
                "pr.audit.log",
                "get_audit_data",
                [],
                { limit: this.state.limit, model_filter: this.state.filterModel || false }
            );
            this.state.logs = logs;

            const stats = await this.orm.call("pr.audit.log", "get_audit_stats", []);
            this.state.stats = stats;
        } catch (e) {
            // Fallback: usar mail.message como log básico si pr.audit.log no existe aún
            try {
                const mailLogs = await this.orm.searchRead(
                    "mail.message",
                    [["message_type", "=", "notification"]],
                    ["id", "date", "author_id", "body", "subject"],
                    { limit: this.state.limit, order: "date desc" }
                );
                this.state.logs = mailLogs.map(m => ({
                    id:          m.id,
                    date:        m.date || "",
                    user_name:   m.author_id ? m.author_id[1] : "Sistema",
                    action:      "custom",
                    model:       "mail.message",
                    record_id:   0,
                    record_name: m.subject || "",
                    description: m.subject || m.body?.replace(/<[^>]*>/g, "") || "Notificación",
                    has_changes: false,
                }));
            } catch (e2) {
                this.state.logs = [];
            }
        } finally {
            this.state.loading = false;
        }
    }

    get filteredLogs() {
        let logs = this.state.logs;
        if (this.state.filterAction) {
            logs = logs.filter(l => l.action === this.state.filterAction);
        }
        return logs;
    }

    get modelOptions() {
        return Object.entries(MODEL_LABELS).map(([val, label]) => ({ val, label }));
    }

    getActionLabel(action) { return ACTION_LABELS[action] || action; }
    getActionColor(action) { return ACTION_COLORS[action] || "#6b7280"; }
    getModelLabel(model)   { return MODEL_LABELS[model] || model; }

    formatDate(dateStr) {
        if (!dateStr) return "—";
        return new Date(dateStr).toLocaleString("es-ES", {
            day: "2-digit", month: "2-digit", year: "numeric",
            hour: "2-digit", minute: "2-digit", second: "2-digit",
        });
    }

    setFilter(field, ev) {
        this.state[field] = ev.target.value;
        this._loadLogs();
    }

    setActionFilter(action) {
        this.state.filterAction = this.state.filterAction === action ? "" : action;
    }

    selectLog(log) {
        this.state.selectedLog = this.state.selectedLog?.id === log.id ? null : log;
    }

    async loadMore() {
        this.state.limit += 50;
        await this._loadLogs();
    }
}

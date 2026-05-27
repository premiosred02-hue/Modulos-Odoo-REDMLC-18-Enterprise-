/** @odoo-module **/
// PREMIOSRED -- MyQR View v4 (Producción)
// Sin datos MOCK — conectado 100% a pr.actor via ORM
import { Component, useState, onMounted } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";
import { session } from "@web/session";

// ── Tipos de portal (configuración estática del sistema) ──────────────────────
const PORTAL_TYPES = [
    { value: "standard",  label: "Standard",  color: "#111827", bg: "#f9fafb",  icon: "check" },
    { value: "premium",   label: "Premium",   color: "#2563eb", bg: "#eff6ff",  icon: "star"  },
    { value: "marketing", label: "Marketing", color: "#db2777", bg: "#fdf2f8",  icon: "bell"  },
];

// ── URL base del portal de validación ─────────────────────────────────────────
const PORTAL_BASE_URL = window.location.origin + "/verify";

// ── SHA-256 (replica generateSHA256 de crypto.js del sistema QR) ──────────────
async function sha256(str) {
    try {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    } catch (_) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) - hash) + str.charCodeAt(i);
            hash |= 0;
        }
        return Math.abs(hash).toString(16).padStart(16, "0");
    }
}

// ── Construir URL del QR ──────────────────────────────────────────────────────
function buildQRUrl(encryptedId, portalType, label, subId, sponsorId) {
    let url = `${PORTAL_BASE_URL}/${encryptedId}`;
    const params = new URLSearchParams();
    if (portalType && portalType !== "standard") params.append("type", portalType);
    if (label)     params.append("label", label);
    if (subId)     params.append("sub",   subId);
    if (sponsorId) params.append("spon",  sponsorId);
    const q = params.toString();
    return q ? `${url}?${q}` : url;
}

// ── URL imagen QR (qrserver.com como generador externo) ───────────────────────
function getQRImageUrl(text, size) {
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}&ecc=H&margin=2`;
}

export class PrMyQRView extends Component {
    static template = "promocionesred_dashboard.PrMyQRView";
    static props = {};

    setup() {
        this.orm          = useService("orm");
        this.notification = useService("notification");
        this.session      = session;
        this.PORTAL_TYPES = PORTAL_TYPES;

        this.state = useState({
            records:      [],
            loading:      true,
            error:        null,

            // Vista
            view:         "table",   // "table" | "my-qr"

            // Record seleccionado
            selected:     null,
            showQRModal:  false,
            copiedUrl:    false,
        });

        onMounted(() => this._init());
    }

    // ── Carga de actores desde pr.actor ───────────────────────────────────────
    async _init() {
        this.state.loading = true;
        this.state.error   = null;
        try {
            const actors = await this.orm.searchRead(
                "pr.actor",
                [["status", "!=", "BAJA"]],   // excluir dados de baja
                [
                    "id", "name", "actor_type", "status", "code",
                    "col_code", "sub_code", "sponsor_code",
                    "scan_count", "portal_type", "custom_label",
                ],
                { limit: 200, order: "name asc" }
            );

            // Enriquecer con SHA-256 para URL del QR
            const enriched = await Promise.all(actors.map(async a => {
                const seed  = `actor-${a.id}-${a.name}`;
                const encId = await sha256(seed);
                return {
                    id:           a.id,
                    name:         a.name,
                    actor_type:   a.actor_type,
                    col_code:     a.col_code     || a.code || `COL-${String(a.id).padStart(3, "0")}`,
                    sub_code:     a.sub_code     || "",
                    sponsor_code: a.sponsor_code || "",
                    portalType:   a.portal_type  || "standard",
                    customLabel:  a.custom_label || "PremiosRed 2026",
                    status:       a.status,
                    scanCount:    a.scan_count   || 0,
                    encryptedId:  encId,
                };
            }));

            this.state.records = enriched;
        } catch (err) {
            console.error("[MyQRView] Error cargando actores:", err);
            this.state.error = "No se pudo cargar la lista de actores. Verifica que el módulo pr.actor esté correctamente instalado.";
        } finally {
            this.state.loading = false;
        }
    }

    // ── Helpers ───────────────────────────────────────────────────────────────
    getPortal(type) { return PORTAL_TYPES.find(p => p.value === type) || PORTAL_TYPES[0]; }

    getQRUrl(record) {
        return buildQRUrl(
            record.encryptedId,
            record.portalType,
            record.customLabel,
            record.sub_code,
            record.sponsor_code
        );
    }

    getQRImg(record, size = 240) {
        return getQRImageUrl(this.getQRUrl(record), size);
    }

    getShortId(enc) {
        if (!enc) return "---";
        return enc.substring(0, 12) + "...";
    }

    // ── Navegación ────────────────────────────────────────────────────────────
    setView(v) { this.state.view = v; }

    // ── Modal QR ──────────────────────────────────────────────────────────────
    openQR(record) {
        this.state.selected    = record;
        this.state.showQRModal = true;
    }
    closeQR() {
        this.state.showQRModal = false;
        this.state.selected    = null;
        this.state.copiedUrl   = false;
    }

    async copyUrl(record) {
        const url = this.getQRUrl(record);
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(url);
            } else {
                const ta = document.createElement("textarea");
                ta.value = url;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand("copy");
                document.body.removeChild(ta);
            }
            this.state.copiedUrl = true;
            this.notification.add("URL copiada al portapapeles.", { type: "success" });
            setTimeout(() => { this.state.copiedUrl = false; }, 2000);
        } catch (_) {
            this.notification.add("Copia manual: " + url, { type: "warning" });
        }
    }

    downloadQR(record) {
        const url = this.getQRImg(record, 600);
        const a   = document.createElement("a");
        a.href     = url;
        a.download = `QR_${record.name.replace(/\s+/g, "_")}.png`;
        a.target   = "_blank";
        a.click();
    }

    printQR(record) {
        const url    = this.getQRImg(record, 400);
        const qrUrl  = this.getQRUrl(record);
        const portal = this.getPortal(record.portalType);
        const win = window.open("", "_blank");
        win.document.write(`
            <html><head><title>QR - ${record.name}</title>
            <style>body{font-family:Arial,sans-serif;text-align:center;padding:2rem;background:#fff;}
            img{border:1px solid #e5e7eb;border-radius:12px;padding:1rem;}
            code{display:block;font-size:10px;color:#6b7280;word-break:break-all;margin-top:1rem;border:1px solid #e5e7eb;padding:.5rem;border-radius:6px;}
            h2{color:#111827;margin-bottom:.25rem}p{color:#6b7280;margin:.25rem 0 1.5rem}
            </style></head><body>
            <h2>${record.customLabel || "PremiosRed QR"}</h2>
            <p>${record.name} · COL: ${record.col_code}${record.sub_code ? " · SUB: " + record.sub_code : ""}${record.sponsor_code ? " · SPP: " + record.sponsor_code : ""}</p>
            <img src="${url}" width="300" height="300"/>
            <code>${qrUrl}</code>
            <p style="margin-top:1rem;font-size:.75rem;color:#9ca3af">Portal: ${portal.label} · PremiosRed 2026</p>
            <script>window.onload=()=>{window.print();window.close();}<\/script>
            </body></html>
        `);
        win.document.close();
    }

    // ── Recargar ──────────────────────────────────────────────────────────────
    async refresh() { await this._init(); }

    // ── KPIs globales ─────────────────────────────────────────────────────────
    get kpi() {
        const r = this.state.records;
        return {
            total:   r.length,
            activos: r.filter(x => x.status === "ACTIVO").length,
            scans:   r.reduce((s, x) => s + (x.scanCount || 0), 0),
            topScan: r.reduce((m, x) => x.scanCount > m ? x.scanCount : m, 0),
        };
    }
}

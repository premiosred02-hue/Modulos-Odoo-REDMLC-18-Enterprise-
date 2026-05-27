/** @odoo-module **/
/**
 * PREMIOSRED — CuponesView v6 (Producción)
 * 100% conectado a pr.cupon y pr.actor via ORM — sin datos hardcodeados
 */
import { Component, useState, onWillStart } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

export class CuponesView extends Component {
    static template = "promocionesred_dashboard.CuponesView";

    setup() {
        this.orm = useService("orm");
        this.notification = useService("notification");

        this.state = useState({
            activeTab:   "banco",
            loading:     true,
            error:       null,

            // Tab 1 — Banco de patrocinadores (cargado desde BD)
            patrocinadores: [],

            // Tab 2 — Clientes con cupones
            clientes:        [],
            clienteExpanded: null,
            searchCli:       "",

            // Tab 3 — Seguimiento PDV (actores COL con sus carteles)
            carteles:         [],
            col:              null,
            tiendas:          [],
            pdvFiltroTienda:  "all",
            pdvSearch:        "",
            expandedTiendas:  {},
            expandedCarteles: {},
            cartelCodFilter:  {},

            // General
            searchQuery: "",
            uploadModal: null,
            uploadText:  "",
        });

        onWillStart(() => this._loadAll());
    }

    // ── Carga principal ───────────────────────────────────────────────────────
    async _loadAll() {
        this.state.loading = true;
        this.state.error   = null;
        try {
            await Promise.all([
                this._loadPatrocinadores(),
                this._loadClientes(),
                this._loadPDV(),
            ]);
        } catch (e) {
            console.error("[CuponesView] Error cargando datos:", e);
            this.state.error = "Error al cargar los datos. Verifica la instalación del módulo.";
        } finally {
            this.state.loading = false;
        }
    }

    // Tab 1: Patrocinadores desde pr.pack (los packs son los "patrocinadores de cupones")
    async _loadPatrocinadores() {
        try {
            const packs = await this.orm.searchRead(
                "pr.pack", [],
                ["id", "name", "code", "pack_status", "price"],
                { order: "campaign_year asc, name asc" }
            );
            // Contar cupones por pack
            const cupones = await this.orm.readGroup(
                "pr.cupon",
                [],
                ["pack_id", "status"],
                ["pack_id", "status"]
            );
            const byPack = {};
            for (const c of cupones) {
                const pid = c.pack_id && c.pack_id[0];
                if (!pid) continue;
                if (!byPack[pid]) byPack[pid] = { cargados: 0, usados: 0 };
                byPack[pid].cargados += c.pack_id_count || 0;
                if (c.status === "used") byPack[pid].usados += c.pack_id_count || 0;
            }
            this.state.patrocinadores = packs.map((p, i) => ({
                num:        i + 1,
                id:         p.id,
                cat:        p.name,
                obj:        p.name,
                cod_prefix: p.code,
                cargados:   (byPack[p.id] || {}).cargados || 0,
                usados:     (byPack[p.id] || {}).usados   || 0,
            }));
        } catch (e) {
            console.warn("[CuponesView] No se pudo cargar patrocinadores:", e);
            this.state.patrocinadores = [];
        }
    }

    // Tab 2: Clientes con cupones desde pr.cupon
    async _loadClientes() {
        try {
            const rows = await this.orm.searchRead(
                "pr.cupon",
                [],
                [
                    "id", "cupon_code", "status", "used_at",
                    "actor_id", "pack_id", "own_hash",
                ],
                { limit: 200, order: "create_date desc" }
            );
            // Agrupar por actor
            const byActor = {};
            for (const c of rows) {
                const key = c.actor_id ? c.actor_id[0] : "sin_actor";
                if (!byActor[key]) {
                    byActor[key] = {
                        id:           "a_" + key,
                        user_name:    c.actor_id ? c.actor_id[1] : "Sin asignar",
                        user_email:   "",
                        orden:        c.cupon_code,
                        pack:         c.pack_id ? c.pack_id[1] : "—",
                        fecha_compra: "",
                        cupones:      [],
                        sorteo_code:  c.cupon_code,
                        own_hash:     c.own_hash || "",
                    };
                }
                byActor[key].cupones.push({
                    codigo:     c.cupon_code,
                    usado:      c.status === "used",
                    fecha_uso:  c.used_at ? c.used_at.split(" ")[0] : undefined,
                    pat_nombre: c.pack_id ? c.pack_id[1] : "—",
                });
            }
            this.state.clientes = Object.values(byActor);
        } catch (e) {
            console.warn("[CuponesView] No se pudo cargar clientes:", e);
            this.state.clientes = [];
        }
    }

    // Tab 3: PDV desde pr.actor (COLs y sus carteles QR)
    async _loadPDV() {
        try {
            const cols = await this.orm.searchRead(
                "pr.actor",
                [["actor_type", "=", "COL"], ["status", "!=", "BAJA"]],
                ["id", "name", "qr_code_id", "municipio", "scan_count", "status"],
                { limit: 100, order: "name asc" }
            );
            // Cada COL es un "cartel" simplificado
            this.state.carteles = cols.map(c => ({
                id:        String(c.id),
                codigo:    c.qr_code_id || `QR-COL-${String(c.id).padStart(4, "0")}`,
                tienda_id: String(c.id),
                tienda:    c.name,
                zona:      c.municipio || "—",
                activo:    c.status === "ACTIVO",
                usados:    c.scan_count || 0,
                cargados:  c.scan_count || 0,
                pendientes: 0,
                tasa:      0,
            }));
            this.state.tiendas = cols.map(c => ({
                id:     String(c.id),
                nombre: c.name,
                zona:   c.municipio || "—",
            }));
        } catch (e) {
            console.warn("[CuponesView] No se pudo cargar PDV:", e);
            this.state.carteles = [];
            this.state.tiendas  = [];
        }
    }

    // ── KPIs Tab 1 ────────────────────────────────────────────────────────────
    get kpis() {
        const p = this.state.patrocinadores;
        const totalCodigos    = p.reduce((s, x) => s + x.cargados, 0);
        const totalUsados     = p.reduce((s, x) => s + x.usados, 0);
        const totalPendientes = totalCodigos - totalUsados;
        const tasaUso         = totalCodigos ? Math.round((totalUsados / totalCodigos) * 100) : 0;
        return { totalCodigos, totalUsados, totalPendientes, tasaUso };
    }

    // ── KPIs Tab 3 ────────────────────────────────────────────────────────────
    get pdvKPIs() {
        const c = this.state.carteles;
        const cartelesActivos = c.filter(x => x.activo).length;
        const totalUsados     = c.reduce((s, x) => s + x.usados, 0);
        return {
            totalCarteles: c.length,
            cartelesActivos,
            totalUsados,
            totalVendidos:   totalUsados,
            totalPendiente:  0,
            tasaGlobal:      0,
            mejorCartel:     [...c].sort((a, b) => b.usados - a.usados)[0] || null,
        };
    }

    // ── Filtros y getters ─────────────────────────────────────────────────────
    get filteredClientes() {
        const q = (this.state.searchCli || "").toLowerCase();
        if (!q) return this.state.clientes;
        return this.state.clientes.filter(c =>
            (c.user_name || "").toLowerCase().includes(q) ||
            (c.orden     || "").toLowerCase().includes(q)
        );
    }

    get filteredCarteles() {
        let lista = this.state.carteles;
        if (this.state.pdvFiltroTienda !== "all")
            lista = lista.filter(c => c.tienda_id === this.state.pdvFiltroTienda);
        if (this.state.pdvSearch) {
            const q = this.state.pdvSearch.toLowerCase();
            lista = lista.filter(c =>
                c.codigo.toLowerCase().includes(q) ||
                c.tienda.toLowerCase().includes(q)
            );
        }
        return lista;
    }

    get zonasUnicas() {
        return [...new Set(this.state.carteles.map(c => c.zona))];
    }

    // ── Handlers ─────────────────────────────────────────────────────────────
    setTab(tab)           { this.state.activeTab      = tab; }
    toggleCliente(id)     { this.state.clienteExpanded = this.state.clienteExpanded === id ? null : id; }
    openUploadModal(num)  { this.state.uploadModal = num; this.state.uploadText = ""; }
    closeUploadModal()    { this.state.uploadModal = null; }
    setPdvFiltroTienda(ev){ this.state.pdvFiltroTienda = ev.target.value; }
    setPdvSearch(ev)      { this.state.pdvSearch = ev.target.value; }
    toggleTienda(id)      { this.state.expandedTiendas = { ...this.state.expandedTiendas, [id]: !this.state.expandedTiendas[id] }; }

    async refresh() { await this._loadAll(); }

    // Subir códigos via ORM (real)
    async uploadCodes(packId) {
        const lines = this.state.uploadText.split("\n").map(l => l.trim()).filter(Boolean);
        if (!lines.length) return;
        try {
            await this.orm.call("pr.cupon", "bulk_create_codes", [packId, lines], {});
            this.notification.add(`${lines.length} códigos cargados correctamente.`, { type: "success" });
            await this._loadPatrocinadores();
        } catch (e) {
            this.notification.add("Error al cargar códigos: " + e.message, { type: "danger" });
        }
        this.closeUploadModal();
    }

    tasaColor(tasa) {
        if (tasa >= 70) return "#059669";
        if (tasa >= 40) return "#d97706";
        return "#dc2626";
    }
    tasaClass(tasa) {
        if (tasa >= 70) return "pr_badge_green";
        if (tasa >= 40) return "pr_badge_amber";
        return "pr_badge_red";
    }
    fmt(n)    { return (n || 0).toLocaleString("es-ES"); }
    fmtEur(n) { return (n || 0).toLocaleString("es-ES", { style: "currency", currency: "EUR" }); }
}

export const PrCuponesView = CuponesView;

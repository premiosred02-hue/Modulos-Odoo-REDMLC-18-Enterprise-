/** @odoo-module **/
// PREMIOSRED -- FinanceView v4 -- Datos reales desde BD (pr.finance.config)
// Vault 60.01 + 85.08 — Modelo 55/45 v1.2
import { Component, useState, onMounted } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

// ── Constantes del Vault (reglas de negocio fijas — NO son datos de BD) ────
// El split financiero es una regla legal/contractual del Vault v2.0 — NO cambia
const ACTORES_DIRECTA = [
    { actor: 'COL (directo)',       pct: 45, col: '#15803d' },
    { actor: 'CCP (captador)',      pct: 3,  col: '#d97706' },
    { actor: 'Donaciones',          pct: 2,  col: '#7c3aed' },
    { actor: 'REDROYAL disponible', pct: 50, col: '#4f46e5' },
];
const ACTORES_ASISTIDA = [
    { actor: 'COL (asistida)',      pct: 20, col: '#15803d' },
    { actor: 'SUB',                 pct: 25, col: '#059669' },
    { actor: 'ASE (captador)',      pct: 2,  col: '#d97706' },
    { actor: 'Donaciones',          pct: 2,  col: '#7c3aed' },
    { actor: 'REDROYAL disponible', pct: 51, col: '#4f46e5' },
];

// Escenarios de proyección (calculados dinámicamente desde cupones reales cuando hay datos)
// PVP Base: 6€ (Pack PTK activo 2026)
const PVP_BASE = 6;
const ESCENARIOS_PLANTILLA = [
    { ico: 'Pesimista',  packs: 20000,  col: '#dc2626' },
    { ico: 'Moderado',   packs: 50000,  col: '#d97706' },
    { ico: 'Objetivo',   packs: 100000, col: '#15803d' },
    { ico: 'Optimo',     packs: 200000, col: '#4f46e5' },
];

// Calendario fiscal (datos legales fijos — NO son de BD)
const FISCAL = [
    { fecha:'Antes lanzamiento',  accion:'Modelo 685 (IAJ 2.000EUR)',                             responsable:'REDROYAL SL',          importe:2000, tipo:'pago'      },
    { fecha:'2026-07 / 10',       accion:'IVA trimestral packs digitales 21%',                    responsable:'Gestoría',             importe:0,    tipo:'trimestral'},
    { fecha:'2026-07 / 10',       accion:'IRPF retenciones autónomos Mod.111',                    responsable:'Gestoría',             importe:0,    tipo:'trimestral'},
    { fecha:'2026-12-22',         accion:'Sorteo notarial ante notario ABACO',                    responsable:'Luis Miguel Cantero',  importe:0,    tipo:'evento'    },
    { fecha:'Post-sorteo +20d',   accion:'IRPF ingreso cuenta ganadores Mod.111',                 responsable:'REDROYAL SL',          importe:3800, tipo:'pago'      },
    { fecha:'Enero 2027',         accion:'Declaración anual consolidada + Mod.190',               responsable:'Gestoría',             importe:0,    tipo:'anual'     },
    { fecha:'Enero 2027',         accion:'Certificados fiscales actores COL/SUB/CCP',             responsable:'REDROYAL SL',          importe:0,    tipo:'anual'     },
];

// Cuentas bancarias (datos operativos fijos del Vault)
const CUENTAS = [
    { id:'A', nombre:'COBROS',   banco:'CaixaBank',         funcion:'Recibe pagos Stripe/Redsys/Bizum',             exposicion:'Internet',          color:'#dc2626', bg:'#fef2f2' },
    { id:'B', nombre:'GASTOS',   banco:'CaixaBank',         funcion:'Nóminas, impuestos AEAT, provisión IRPF',      exposicion:'Interna',           color:'#d97706', bg:'#fffbeb' },
    { id:'C', nombre:'REMESAS',  banco:'CaixaBank',         funcion:'SEPA masivo a COL/SUB/CCP/COM/ASE',            exposicion:'Interna saldo 0',   color:'#7c3aed', bg:'#faf5ff' },
    { id:'D', nombre:'RESERVAS', banco:'Banco secundario',  funcion:'Beneficio neto + fondo de maniobra',           exposicion:'Sin tarjetas',      color:'#15803d', bg:'#f0fdf4' },
];

// Provisiones fiscales (datos legales fijos)
const PROVISION_ITEMS = [
    { desc:'IAJ Modelo 685 (10% × 40.000EUR)',        val:'4.000EUR', cuando:'Antes del lanzamiento', col:'#dc2626' },
    { desc:'IRPF ingreso a cuenta ganadores 19%',     val:'9.383EUR', cuando:'Enero 2027',            col:'#dc2626' },
    { desc:'Provisión extra seguridad',               val:'1.740EUR', cuando:'Margen contingencia',   col:'#d97706' },
];

// Helpers
function fmtEur(n) { return n.toLocaleString('es-ES', { minimumFractionDigits: 2 }) + '€'; }
function fmtNum(n) { return n.toLocaleString('es-ES'); }
function fmtFixed(n, d=2) { return n.toFixed(d); }

export class PrFinanceView extends Component {
    static template = "promocionesred_dashboard.PrFinanceView";
    static props = {};

    setup() {
        this.orm = useService("orm");
        this.notification = useService("notification");

        // Constantes del Vault (no datos de BD)
        this.ACTORES_DIRECTA  = ACTORES_DIRECTA;
        this.ACTORES_ASISTIDA = ACTORES_ASISTIDA;
        this.FISCAL           = FISCAL;
        this.CUENTAS          = CUENTAS;
        this.PROVISION_ITEMS  = PROVISION_ITEMS;
        this.CATEGORIAS       = ['infraestructura', 'personal', 'operativo', 'licencias', 'pagos', 'legal'];
        this.CASH_SWEEP       = [
            { paso:'Paso 1', flujo:'A → C', desc:'Transferir comisiones COL/SUB/CCP al mismo día', col:'#7c3aed' },
            { paso:'Paso 2', flujo:'A → B', desc:'Transferir gastos fijos + provisión IRPF',       col:'#d97706' },
            { paso:'Paso 3', flujo:'A → D', desc:'Resto = beneficio neto a reservas',              col:'#15803d' },
        ];

        this.state = useState({
            tab:          'reparto',   // 'reparto'|'proyecciones'|'costes'|'bancos'|'fiscal'
            pvpSel:       PVP_BASE,
            tipoVenta:    'directa',
            // Datos reales desde BD
            costesData:   [],
            costesResumen: { total_fijo_mes: 0, total_variable_mes: 0, total_mes: 0, total_anual: 0, por_categoria: {} },
            cuponesVendidos: 0,
            totalRevenue:    0,
            donacionHistorico: 0,
            loading:      true,
        });

        onMounted(() => this._loadFinanceData());
    }

    async _loadFinanceData() {
        this.state.loading = true;
        try {
            // ── 1. Costes desde BD (pr.finance.config) ─────────────────
            const costesData = await this.orm.call("pr.finance.config", "get_costes_data", []);
            this.state.costesData = costesData;

            const costesResumen = await this.orm.call("pr.finance.config", "get_costes_resumen", []);
            this.state.costesResumen = costesResumen;

            // ── 2. KPIs de ventas reales (pr.cupon) ────────────────────
            const cuponStats = await this.orm.call("pr.cupon", "get_cupones_stats", []);
            this.state.cuponesVendidos = cuponStats.total || 0;
            this.state.totalRevenue    = cuponStats.total_revenue || 0;

            // ── 3. KPIs de donaciones reales (pr.donacion) ─────────────
            const donStats = await this.orm.call("pr.donacion", "get_donaciones_stats", []);
            this.state.donacionHistorico = donStats.total_historico || 0;

        } catch (e) {
            this.notification.add("Error al cargar finanzas: " + e.message, { type: "warning" });
        } finally {
            this.state.loading = false;
        }
    }

    // ── Escenarios calculados dinámicamente ──────────────────────────────
    get escenarios() {
        return ESCENARIOS_PLANTILLA.map(e => ({
            ...e,
            ingreso:  e.packs * PVP_BASE,
            rr_bruto: Math.round(e.packs * PVP_BASE * 0.55),
            rr_neto:  Math.round(e.packs * PVP_BASE * 0.55 - this.state.costesResumen.total_anual),
        }));
    }

    // ── Break-even calculado desde costes reales ─────────────────────────
    get breakEven() {
        const costeFijo = this.state.costesResumen.total_fijo_mes || 6560;
        const umbralPacks = [500, 1000, 2000, 5000, 10000];
        return umbralPacks.map(packs => {
            const ingreso = packs * PVP_BASE;
            const pool = ingreso * 0.55;             // 55% REDROYAL
            const captadores = ingreso * 0.05;       // ~5% captadores CCP/COM/ASE estimado
            const donaciones = ingreso * 0.02;       // 2% donaciones
            const disponible = pool - captadores - donaciones;
            const margen = disponible - costeFijo;
            return { packs, ingreso, pool: Math.round(pool), captadores: Math.round(captadores), donaciones: Math.round(donaciones), disponible: Math.round(disponible), aeat: costeFijo, margen: Math.round(margen) };
        });
    }

    // ── Helpers reactivos ────────────────────────────────────────────────
    get actores()    { return this.state.tipoVenta === 'directa' ? ACTORES_DIRECTA : ACTORES_ASISTIDA; }

    // Lista de packs activos para el selector de PVP (Vault v2.0 — 4 packs campaña 2026)
    get packsList() {
        return [
            { id: 'PTK',  pvp: 6  },
            { id: 'PTK+', pvp: 12 },
            { id: 'PTK+B',pvp: 18 },
            { id: 'PREM', pvp: 30 },
        ];
    }

    // Stats de costes reales
    get totalFijo()  { return this.state.costesResumen.total_fijo_mes || 0; }
    get totalVar()   { return this.state.costesResumen.total_variable_mes || 0; }
    get totalMes()   { return this.state.costesResumen.total_mes || 0; }

    costePorCat(cat) {
        return this.state.costesData.filter(c => c.categoria === cat);
    }
    totalCat(cat) {
        return this.costePorCat(cat).reduce((s, c) => s + c.mes, 0);
    }

    eurosActor(actor) { return fmtFixed(this.state.pvpSel * actor.pct / 100) + '€'; }
    eurosPack(pvp, actor) { return fmtFixed(pvp * actor.pct / 100) + '€'; }

    // KPIs de cabecera con datos reales
    get kpiInfra()    { return fmtFixed(this.totalCat('infraestructura'), 2) + '€/mes'; }
    get kpiPersonal() { return fmtFixed(this.totalCat('personal'), 0) + '€/mes'; }
    get kpiVar()      { return fmtFixed(this.totalVar, 2) + '€/mes'; }

    // KPIs de ventas reales
    get kpiRevenue()  { return fmtEur(this.state.totalRevenue); }
    get kpiCupones()  { return fmtNum(this.state.cuponesVendidos); }
    get kpiDonacion() { return fmtEur(this.state.donacionHistorico); }

    // Colores
    estadoColor(e) { return e==='activo'?'#16a34a':e==='pendiente'?'#dc2626':e==='variable'?'#7c3aed':'#d97706'; }
    estadoBg(e)    { return e==='activo'?'#f0fdf4':e==='pendiente'?'#fef2f2':e==='variable'?'#faf5ff':'#fffbeb'; }
    tipoColor(t)   { return t==='pago'?'#dc2626':t==='trimestral'?'#d97706':t==='evento'?'#4f46e5':'#6b7280'; }
    tipoBg(t)      { return t==='pago'?'#fef2f2':t==='trimestral'?'#fffbeb':t==='evento'?'#eff6ff':'#f9fafb'; }
    margenColor(m) { return m >= 0 ? '#16a34a' : '#dc2626'; }
    margenFmt(m)   { return (m>=0?'+':'') + fmtNum(m) + '€'; }

    // --- Handlers de tabs y selectores (patrón data-attr para OWL 2) ------
    onTabClick(ev)  { this.state.tab       = ev.currentTarget.dataset.tab; }
    onTipoClick(ev) { this.state.tipoVenta = ev.currentTarget.dataset.tipo; }
    onPvpClick(ev)  { this.state.pvpSel    = Number(ev.currentTarget.dataset.pvp); }

    // Métodos legacy (usados desde código JS interno)
    setTab(t)   { this.state.tab = t; }
    setPvp(pvp) { this.state.pvpSel = pvp; }
    setTipo(t)  { this.state.tipoVenta = t; }

    fmtNum(n)       { return fmtNum(n); }
    fmtEur(n)       { return fmtEur(n); }
    fmtFixed(n, d=2){ return fmtFixed(n, d); }
}

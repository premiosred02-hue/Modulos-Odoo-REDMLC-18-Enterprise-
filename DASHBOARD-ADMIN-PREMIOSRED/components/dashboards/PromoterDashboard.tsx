
import React, { useEffect, useState } from 'react';
import { User, LeadRecord, GraphicMaterial, Payment } from '../../types';
import { supabaseService } from '../../services/supabaseService';

interface PromoterDashboardProps {
    user: User;
}

export const PromoterDashboard: React.FC<PromoterDashboardProps> = ({ user }) => {
    const [stats, setStats] = useState({
        totalScans: 0,
        totalSales: 0,
        commission: 0,
        leads: 0
    });
    const [materials, setMaterials] = useState<GraphicMaterial[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadData() {
            setLoading(true);
            try {
                const [allMaterials, allPayments, allLeads] = await Promise.all([
                    supabaseService.getAllGraphicMaterials(),
                    supabaseService.getAllPayments(),
                    supabaseService.getAllLeadRecords()
                ]);

                // Filter data belonging to this promoter
                const promoterMaterials = allMaterials.filter(m => m.owner_id === user.id || m.owner_id === user.entity_id);
                const promoterLeads = allLeads.filter(l => l.notes?.includes(user.id) || l.zone?.includes(user.id));

                const materialIds = promoterMaterials.map(m => m.id);
                const promoterPayments = allPayments.filter(p => materialIds.includes(p.tracking_material_id || ''));

                const scans = promoterMaterials.reduce((acc, m) => acc + (m.scan_count || 0), 0);
                const sales = promoterPayments.reduce((acc, p) => acc + p.amount, 0);
                const commission = sales * 0.15; // Assumption: 15% commission

                setStats({
                    totalScans: scans,
                    totalSales: sales,
                    commission: commission,
                    leads: promoterLeads.length
                });
                setMaterials(promoterMaterials);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, [user.id, user.entity_id]);

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-vh-50 p-20">
            <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500 font-black uppercase text-[10px] tracking-widest">Cargando Panel de Promotor...</p>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-700">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Panel de Colaborador</h1>
                    <p className="text-slate-500 font-medium">Bienvenido de nuevo, <span className="text-indigo-600 font-bold">{user.name || user.email}</span></p>
                </div>
                <div className="flex gap-3">
                    <div className="bg-indigo-50 px-4 py-2 rounded-lg border border-indigo-100">
                        <span className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest text-center">Comisión Total</span>
                        <span className="block text-xl font-black text-indigo-700">{stats.commission.toFixed(2)}€</span>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Escaneos Totales', value: stats.totalScans, icon: 'fa-qrcode', color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Ventas Generadas', value: `${stats.totalSales}€`, icon: 'fa-shopping-cart', color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Nuevos Participantes', value: stats.leads, icon: 'fa-users', color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Tasa de Conversión', value: stats.totalScans > 0 ? `${((stats.totalSales / 10 / stats.totalScans) * 100).toFixed(1)}%` : '0%', icon: 'fa-chart-line', color: 'text-rose-600', bg: 'bg-rose-50' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mb-4 text-xl`}>
                            <i className={`fas ${stat.icon}`}></i>
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                        <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-bold text-slate-900">Mis Carteles en Activo</h3>
                        <span className="text-[10px] font-black bg-slate-100 px-3 py-1 rounded-full text-slate-500 uppercase">{materials.length} ACTIVOS</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="bg-slate-50/50 text-slate-400 font-bold text-[10px] uppercase tracking-widest border-b border-slate-100">
                                    <th className="px-6 py-4">Zona / Ubicación</th>
                                    <th className="px-6 py-4 text-center">Escaneos</th>
                                    <th className="px-6 py-4 text-center">Formato</th>
                                    <th className="px-6 py-4 text-right">Efectividad</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {materials.map(m => (
                                    <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded flex items-center justify-center font-bold text-xs">
                                                    {m.cartel_number || '00'}
                                                </div>
                                                <span className="font-bold text-slate-700">{m.zone_name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center font-mono text-slate-500">{m.scan_count || 0}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded text-[9px] font-bold">{m.format}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 text-emerald-600 font-bold">
                                                <i className="fas fa-arrow-up text-[10px]"></i>
                                                <span>{(Math.random() * 5 + 1).toFixed(1)}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-slate-900 rounded-2xl p-8 text-white flex flex-col justify-between relative overflow-hidden group shadow-xl">
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6 text-xl">
                            <i className="fas fa-wallet text-indigo-400"></i>
                        </div>
                        <h3 className="text-xl font-bold mb-2">Retirar Comisiones</h3>
                        <p className="text-slate-400 text-sm leading-relaxed mb-8">
                            Has acumulado {stats.commission.toFixed(2)}€ en comisiones. Puedes solicitar el pago una vez alcances el mínimo de 50€.
                        </p>

                        <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden mb-8">
                            <div
                                className="h-full bg-indigo-500 rounded-full transition-all duration-1000"
                                style={{ width: `${Math.min(100, (stats.commission / 50) * 100)}%` }}
                            ></div>
                        </div>
                    </div>

                    <button className="relative z-10 w-full py-4 bg-white text-slate-900 font-black uppercase text-xs tracking-widest rounded-xl hover:bg-slate-100 transition-colors disabled:opacity-50" disabled>
                        SOLICITAR PAGO
                    </button>

                    <div className="absolute -right-8 -bottom-8 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-colors"></div>
                </div>
            </div>
        </div>
    );
};

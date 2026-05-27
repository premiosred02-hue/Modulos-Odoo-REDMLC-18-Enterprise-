
import React, { useEffect, useState } from 'react';
import { User, Company, CompanyCoupon, Coupon, Payment, ExtendedPack } from '../../types';
import { supabaseService } from '../../services/supabaseService';

import { CompanyStockModal } from '../../pages/admin/modals/CompanyStockModal';

interface CompanyDashboardProps {
    user: User;
}

export const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ user }) => {
    const [company, setCompany] = useState<Company | null>(null);
    const [stock, setStock] = useState<CompanyCoupon[]>([]);
    const [redemptions, setRedemptions] = useState<Coupon[]>([]);
    const [packs, setPacks] = useState<ExtendedPack[]>([]);
    const [stats, setStats] = useState({
        totalCoupons: 0,
        usedCoupons: 0,
        availableCoupons: 0,
        conversionRate: 0
    });
    const [loading, setLoading] = useState(true);
    const [isStockModalOpen, setIsStockModalOpen] = useState(false);

    const loadData = async () => {
        setLoading(true);
        try {
            const [allCompanies, allPacks, allCoupons] = await Promise.all([
                supabaseService.getAllCompanies(),
                supabaseService.getAllPacks(),
                supabaseService.getAllCoupons()
            ]);

            // Find company linked to this user
            const userCompany = allCompanies.find(c => c.id === user.entity_id || c.email === user.email);
            if (userCompany) {
                setCompany(userCompany);
                const companyStock = await supabaseService.getCompanyStock(userCompany.id);
                setStock(companyStock);

                const companyPacks = allPacks.filter(p => p.brand?.toLowerCase() === userCompany.name.toLowerCase());
                setPacks(companyPacks);

                const packIds = companyPacks.map(p => p.id);
                const companyRedemptions = allCoupons.filter(c => packIds.includes(c.pack_id));
                setRedemptions(companyRedemptions);

                const used = companyRedemptions.filter(c => c.status === 'used').length;
                const total = companyRedemptions.length;

                setStats({
                    totalCoupons: total,
                    usedCoupons: used,
                    availableCoupons: total - used,
                    conversionRate: total > 0 ? (used / total) * 100 : 0
                });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [user.id, user.entity_id, user.email]);

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-vh-50 p-20">
            <div className="w-10 h-10 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500 font-black uppercase text-[10px] tracking-widest">Cargando Panel de Empresa...</p>
        </div>
    );

    if (!company) return (
        <div className="max-w-4xl mx-auto py-20 px-4 text-center">
            <div className="bg-white p-12 rounded-3xl border border-slate-200 shadow-xl">
                <i className="fas fa-building text-6xl text-slate-100 mb-6"></i>
                <h2 className="text-2xl font-black text-slate-900 mb-2">No se encontró perfil de empresa</h2>
                <p className="text-slate-500 mb-8">Debes estar vinculado a una empresa autorizada para acceder a este panel.</p>
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 text-amber-700 text-sm font-medium">
                    Contacte con el Administrador CMR Master para vincular su cuenta.
                </div>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-in fade-in duration-700">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="relative z-10 flex items-center gap-6">
                    <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-white text-2xl font-black">
                        {company.name.charAt(0)}
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">{company.name}</h1>
                        <p className="text-slate-500 font-medium">Gestión Oficial de Marcas y Canjes</p>
                    </div>
                </div>
                <div className="relative z-10 flex gap-4">
                    <div className="bg-emerald-50 px-6 py-3 rounded-xl border border-emerald-100 text-center">
                        <span className="block text-[10px] font-black text-emerald-400 uppercase tracking-widest">Canjes Hoy</span>
                        <span className="block text-2xl font-black text-emerald-600">0</span>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Cupones Emitidos', value: stats.totalCoupons, icon: 'fa-ticket-alt', color: 'text-orange-600', bg: 'bg-orange-50' },
                    { label: 'Canjes Realizados', value: stats.usedCoupons, icon: 'fa-check-circle', color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Stock de Códigos', value: stock.filter(s => !s.is_used).length, icon: 'fa-database', color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Conversión de Marca', value: `${stats.conversionRate.toFixed(1)}%`, icon: 'fa-bullseye', color: 'text-indigo-600', bg: 'bg-indigo-50' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-lg flex items-center justify-center mb-4 text-sm`}>
                            <i className={`fas ${stat.icon}`}></i>
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                        <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-bold text-slate-900">Historial de Canjes</h3>
                        <div className="flex gap-2">
                            <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">{stats.usedCoupons} TOTAL</span>
                        </div>
                    </div>
                    <div className="flex-grow overflow-auto max-h-[400px]">
                        {redemptions.filter(r => r.status === 'used').length === 0 ? (
                            <div className="p-12 text-center text-slate-300">
                                <i className="fas fa-history text-4xl mb-4 opacity-20"></i>
                                <p className="text-sm font-bold uppercase tracking-widest">No hay canjes registrados</p>
                            </div>
                        ) : (
                            <table className="w-full text-left text-sm">
                                <thead className="sticky top-0 bg-white/80 backdrop-blur-sm shadow-sm">
                                    <tr className="text-slate-400 font-bold text-[10px] uppercase tracking-widest border-b border-slate-100">
                                        <th className="px-6 py-4">Código</th>
                                        <th className="px-6 py-4">Fecha Canje</th>
                                        <th className="px-6 py-4 text-right">Pack</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {redemptions.filter(r => r.status === 'used').reverse().map(r => {
                                        const pack = packs.find(p => p.id === r.pack_id);
                                        return (
                                            <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4 font-mono font-bold text-slate-900">{r.code}</td>
                                                <td className="px-6 py-4 text-slate-500">{new Date(r.created_at).toLocaleDateString()}</td>
                                                <td className="px-6 py-4 text-right">
                                                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[10px] font-black uppercase text-nowrap">{pack?.name || 'Pack Especial'}</span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
                        <h3 className="font-bold text-slate-900 mb-6">Mis Packs en Campaña</h3>
                        <div className="space-y-4">
                            {packs.map(p => (
                                <div key={p.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 transition-transform hover:scale-[1.02]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-xs uppercase">
                                            {p.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900">{p.name}</p>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{p.price}€ / {p.coupons_quantity} Cupones</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-black text-slate-900">{redemptions.filter(r => r.pack_id === p.id && r.status === 'used').length}</p>
                                        <p className="text-[10px] font-black text-slate-400 uppercase">CANJES</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-2xl p-8 text-white shadow-xl">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-xl">
                                <i className="fas fa-upload"></i>
                            </div>
                            <h3 className="text-xl font-bold">Gestión de Inventario</h3>
                        </div>
                        <p className="text-indigo-100 text-sm mb-6 leading-relaxed">
                            Cargue nuevos códigos de descuento para sus campañas activas o limpie el stock antiguo. Los clientes recibirán estos códigos al adquirir sus packs.
                        </p>
                        <button
                            onClick={() => setIsStockModalOpen(true)}
                            className="w-full py-4 bg-white text-indigo-700 font-black uppercase text-xs tracking-widest rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                        >
                            GESTIONAR CÓDIGOS (CSV / TEXTO)
                        </button>
                    </div>
                </div>
            </div>

            {isStockModalOpen && (
                <CompanyStockModal
                    view={{ company, stock }}
                    onClose={() => setIsStockModalOpen(false)}
                    onRefresh={() => {
                        loadData();
                    }}
                />
            )}
        </div>
    );
};

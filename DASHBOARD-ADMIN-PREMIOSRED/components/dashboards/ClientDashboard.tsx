import React, { useEffect, useState } from 'react';
import { User, Coupon, Payment, ExtendedPack } from '../../types';
import { supabaseService } from '../../services/supabaseService';
import { PurchaseInvoiceModal } from './PurchaseInvoiceModal';

interface ClientDashboardProps {
    user: User;
}

export const ClientDashboard: React.FC<ClientDashboardProps> = ({ user }) => {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [packs, setPacks] = useState<ExtendedPack[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(null);
    const [redeeming, setRedeeming] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

    // New state for Invoice Modal
    const [selectedInvoice, setSelectedInvoice] = useState<{ payment: Payment, pack: ExtendedPack | undefined } | null>(null);

    useEffect(() => {
        async function loadAllData() {
            try {
                const [userCoupons, userPayments, allPacks] = await Promise.all([
                    supabaseService.getUserCoupons(user.id),
                    supabaseService.getUserPayments(user.id),
                    supabaseService.getAllPacks()
                ]);

                setCoupons(userCoupons);
                setPayments(userPayments);
                setPacks(allPacks);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        loadAllData();
    }, [user.id]);

    const handleRedeem = async (coupon: Coupon) => {
        setActiveCoupon(coupon);
    };

    const confirmRedemption = async () => {
        if (!activeCoupon) return;
        setRedeeming(true);
        try {
            const updated = await supabaseService.redeemCoupon(activeCoupon.id, '127.0.0.1');
            setCoupons(prev => prev.map(c => c.id === updated.id ? updated : c));
            setActiveCoupon(null);
        } catch (err: any) {
            alert(err.message);
        } finally {
            setRedeeming(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPassword.trim()) return;
        setPasswordLoading(true);
        try {
            await supabaseService.changePassword(user.id, newPassword);
            setPasswordMessage({ type: 'success', text: '¡Contraseña actualizada!' });
            setNewPassword('');
            setTimeout(() => {
                setShowPasswordModal(false);
                setPasswordMessage({ type: '', text: '' });
            }, 2000);
        } catch (err: any) {
            setPasswordMessage({ type: 'error', text: err.message });
        } finally {
            setPasswordLoading(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[50vh]">
            <div className="w-10 h-10 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500 font-black uppercase text-xs">Cargando Bóveda...</p>
        </div>
    );

    const available = coupons.filter(c => c.status === 'available');
    const used = coupons.filter(c => c.status === 'used');

    // Calculate Raffle participations
    const totalRaffles = payments.reduce((acc, pay) => {
        const pack = packs.find(p => p.id === pay.pack_id);
        return acc + (pack?.raffles_quantity || 0);
    }, 0);

    // Calculate Charity Impact
    const totalDonated = payments.reduce((acc, pay) => acc + (pay.amount * 0.02), 0);

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in duration-700 space-y-12">
            {/* Header Stats */}
            <div className="bg-slate-900 border-2 border-slate-900 shadow-[16px_16px_0px_0px_rgba(0,0,0,0.05)] text-white p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-8 rounded-sm relative overflow-hidden">
                <div className="relative z-10">
                    <div className="inline-block px-3 py-1 bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest mb-4">
                        Usuario Verificado
                    </div>
                    <h1 className="text-4xl md:text-5xl font-[1000] uppercase italic tracking-tighter leading-none">Mi Bóveda</h1>
                    <p className="text-slate-400 font-bold uppercase text-[10px] mt-4 flex items-center gap-2 tracking-[0.2em]">
                        <i className="fas fa-envelope text-orange-500"></i> {user.email}
                    </p>
                    <button
                        onClick={() => setShowPasswordModal(true)}
                        className="mt-8 flex items-center gap-2 text-[10px] font-black uppercase bg-white/5 hover:bg-orange-600 hover:text-white border border-white/10 px-6 py-3 rounded-full transition-all group"
                    >
                        <i className="fas fa-shield-alt text-orange-500 group-hover:text-white transition-colors"></i> Configurar Seguridad
                    </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10">
                    {[
                        { label: 'Disponibles', value: available.length, color: 'text-orange-500' },
                        { label: 'Canjeados', value: used.length, color: 'text-slate-400' },
                        { label: 'Participaciones', value: totalRaffles, color: 'text-indigo-400' },
                        { label: 'Donado (2%)', value: `${totalDonated.toFixed(2)}€`, color: 'text-emerald-400' },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white/5 px-4 py-6 rounded-sm text-center border border-white/10 min-w-[100px]">
                            <span className={`block text-3xl font-black ${stat.color} leading-none mb-2`}>{stat.value}</span>
                            <span className="text-[9px] uppercase font-black text-white/30 tracking-widest block">{stat.label}</span>
                        </div>
                    ))}
                </div>

                {/* Decoration */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-orange-600/10 rounded-full blur-[100px] -mr-48 -mt-48"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[80px] -ml-32 -mb-32"></div>
            </div>

            <div className="grid lg:grid-cols-[1fr,350px] gap-12">
                <div className="space-y-12">
                    {/* Active Coupons Section */}
                    <section>
                        <div className="flex items-center gap-4 mb-8">
                            <h2 className="text-3xl font-[1000] uppercase italic text-slate-900 tracking-tighter">
                                Mis Cupones Activos
                            </h2>
                            <div className="h-1 flex-grow bg-slate-100"></div>
                        </div>

                        {available.length === 0 ? (
                            <div className="bg-white border-2 border-dashed border-slate-200 p-20 text-center rounded-xl">
                                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
                                    <i className="fas fa-ticket-alt text-3xl"></i>
                                </div>
                                <p className="text-slate-400 font-black uppercase text-xs tracking-widest">No tienes cupones disponibles.</p>
                                <button onClick={() => window.location.href = '/#/'} className="mt-6 text-indigo-600 font-bold text-xs uppercase hover:underline">Ir a la tienda</button>
                            </div>
                        ) : (
                            <div className="grid sm:grid-cols-2 gap-6">
                                {available.map(coupon => {
                                    const pack = packs.find(p => p.id === coupon.pack_id);
                                    const features = pack?.features?.slice(0, 3) || [];

                                    return (
                                        <div key={coupon.id} className="bg-white border-2 border-slate-900 p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all group relative overflow-hidden">
                                            <div className="flex justify-between items-start mb-6">
                                                <span className="text-[9px] font-black bg-slate-900 text-white px-3 py-1 uppercase tracking-widest z-10">VENCE {new Date(coupon.expires_at).toLocaleDateString()}</span>
                                                <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center text-orange-500">
                                                    <i className={`fas ${pack?.logo || 'fa-gift'}`}></i>
                                                </div>
                                            </div>

                                            {/* Pack Info */}
                                            <h3 className="text-xl font-black text-slate-900 uppercase italic mb-1">{pack?.name || 'Cupón PremiosRed'}</h3>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                                                {coupon.description || 'Código Especial de Canje'}
                                            </p>

                                            {features.length > 0 && (
                                                <ul className="mb-6 space-y-2 bg-slate-50 p-4 rounded-lg">
                                                    {features.map((feature, idx) => (
                                                        <li key={idx} className="flex items-start gap-2 text-[10px] font-bold text-slate-600 leading-tight">
                                                            <i className="fas fa-check text-orange-500 mt-0.5"></i>
                                                            <span>{feature}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}

                                            <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-6 mb-8 font-mono font-black text-center text-2xl text-slate-900 tracking-[0.3em]">
                                                {coupon.code}
                                            </div>
                                            <button
                                                onClick={() => handleRedeem(coupon)}
                                                className="w-full bg-slate-900 text-white font-black py-5 uppercase hover:bg-orange-600 transition tracking-widest text-xs"
                                            >
                                                CANJEAR EN TIENDA
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {/* Logic Changes from 1707: Redeem History & Mis Compras */}
                    <section>
                        <div className="flex items-center gap-4 mb-8">
                            <h2 className="text-2xl font-[1000] uppercase italic text-slate-400 tracking-tighter">
                                Historial de Canjes
                            </h2>
                            <div className="h-0.5 flex-grow bg-slate-50"></div>
                        </div>
                        <div className="bg-white border-2 border-slate-100 rounded-xl overflow-hidden divide-y divide-slate-50 mb-12">
                            {used.length === 0 ? (
                                <div className="p-8 text-center text-slate-300 text-[10px] font-black uppercase tracking-widest">Sin actividad reciente</div>
                            ) : (
                                used.slice(0, 5).map(coupon => (
                                    <div key={coupon.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-emerald-50 text-emerald-500 items-center justify-center flex rounded-full border border-emerald-100">
                                                <i className="fas fa-check text-xs"></i>
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-900 uppercase text-sm">{coupon.code}</p>
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Canjeado el {new Date(coupon.created_at).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest">COMPLETADO</span>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* PURCHASE HISTORY & INVOICES */}
                        <div className="flex items-center gap-4 mb-8">
                            <h2 className="text-2xl font-[1000] uppercase italic text-slate-900 tracking-tighter">
                                Mis Compras
                            </h2>
                            <div className="h-0.5 flex-grow bg-slate-900"></div>
                        </div>
                        <div className="bg-slate-50 border-2 border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
                            {payments.length === 0 ? (
                                <div className="p-8 text-center text-slate-400 text-[10px] font-black uppercase tracking-widest">No hay compras registradas</div>
                            ) : (
                                payments.map(pay => {
                                    const pack = packs.find(p => p.id === pay.pack_id);
                                    return (
                                        <div key={pay.id} className="p-6 flex flex-wrap items-center justify-between gap-4 hover:bg-white transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-slate-900 text-white items-center justify-center flex rounded-xl shadow-lg shadow-slate-200">
                                                    <i className="fas fa-shopping-bag text-lg"></i>
                                                </div>
                                                <div>
                                                    <p className="font-[1000] text-slate-900 uppercase text-sm">{pack?.name || 'Pack Desconocido'}</p>
                                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                                                        {new Date(pay.created_at).toLocaleDateString()} • ID: {pay.id.slice(0, 8)}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-6">
                                                <span className="font-black text-slate-900 text-lg">{pack?.price}€</span>
                                                <button
                                                    onClick={() => setSelectedInvoice({ payment: pay, pack })}
                                                    className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all shadow-sm"
                                                >
                                                    <i className="fas fa-file-invoice mr-2"></i> Ver Factura
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                </div>

                <div className="space-y-8">
                    <div className="bg-indigo-600 rounded-sm p-8 text-white relative overflow-hidden shadow-xl shadow-indigo-200">
                        <div className="relative z-10">
                            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-xl mb-6">
                                <i className="fas fa-trophy"></i>
                            </div>
                            <h3 className="text-2xl font-[1000] uppercase italic tracking-tighter mb-2">Rifas Activas</h3>
                            <p className="text-indigo-100 text-xs font-medium leading-relaxed mb-6">
                                Tienes <span className="font-black text-white px-1 underline">{totalRaffles}</span> participaciones acumuladas para los próximos sorteos de PremiosRed.
                            </p>
                            <div className="bg-indigo-500/30 p-4 rounded-lg border border-indigo-400/30">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Próximo Sorteo</span>
                                    <span className="text-[9px] font-black uppercase tracking-widest">En 12 días</span>
                                </div>
                                <div className="h-1.5 w-full bg-indigo-900/20 rounded-full overflow-hidden">
                                    <div className="h-full bg-white w-2/3"></div>
                                </div>
                            </div>
                        </div>
                        <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
                    </div>

                    <div className="bg-white border-2 border-slate-900 p-8 relative overflow-hidden">
                        <div className="relative z-10 text-center">
                            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-2xl mx-auto mb-6 border-2 border-emerald-100">
                                <i className="fas fa-hand-holding-heart"></i>
                            </div>
                            <h3 className="text-xl font-[1000] uppercase italic tracking-tighter text-slate-900 mb-2">Tu Impacto</h3>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-6">
                                Ayuda Solidaria Acumulada
                            </p>
                            <div className="text-4xl font-[1000] text-emerald-600 tracking-tighter mb-6">
                                {totalDonated.toFixed(2)}€
                            </div>
                            <p className="text-[9px] text-slate-400 font-medium leading-relaxed italic">
                                "El 2% de cada una de tus compras se destina directamente a nuestras ONGs colaboradoras."
                            </p>
                        </div>
                    </div>

                    <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl">
                        <div className="flex items-center gap-3 mb-4">
                            <i className="fas fa-info-circle text-slate-400"></i>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900">Ayuda al Cliente</h4>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-relaxed mb-4">
                            ¿Problemas con un cupón o una rifa? Nuestro equipo de soporte está disponible 24/7.
                        </p>
                        <a href="mailto:info@premiosred.com" className="text-[10px] font-black text-indigo-600 uppercase hover:underline flex items-center gap-2">
                            CONTACTAR SOPORTE <i className="fas fa-arrow-right text-[8px]"></i>
                        </a>
                    </div>
                </div>
            </div>

            {activeCoupon && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center px-4 bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white p-10 max-w-sm w-full shadow-2xl border-t-8 border-orange-500 rounded-sm">
                        <div className="text-center mb-10">
                            <div className="w-16 h-16 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">
                                <i className="fas fa-store"></i>
                            </div>
                            <h3 className="text-2xl font-[1000] uppercase italic text-slate-900 tracking-tighter">Confirmar Canje</h3>
                            <p className="text-slate-500 font-bold text-[10px] mt-4 uppercase leading-relaxed tracking-widest">
                                Muestra este código al personal autorizado para validar tu ahorro.
                            </p>
                        </div>
                        <div className="bg-slate-50 p-8 mb-10 text-center border-2 border-dashed border-slate-200 font-mono font-[1000] text-4xl text-slate-900 tracking-[0.2em]">
                            {activeCoupon.code}
                        </div>
                        <div className="flex flex-col gap-4">
                            <button onClick={confirmRedemption} disabled={redeeming} className="w-full py-6 bg-slate-900 text-white font-[1000] uppercase hover:bg-orange-600 transition shadow-2xl tracking-[0.2em] text-xs">
                                {redeeming ? "PROCESANDO..." : 'VALIDAR AHORA'}
                            </button>
                            <button onClick={() => setActiveCoupon(null)} className="py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">CANCELAR</button>
                        </div>
                    </div>
                </div>
            )}

            {showPasswordModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center px-4 bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-sm p-10 shadow-2xl border-t-8 border-slate-900">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-slate-50 text-slate-900 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">
                                <i className="fas fa-key"></i>
                            </div>
                            <h3 className="text-2xl font-[1000] uppercase italic tracking-tighter">Seguridad</h3>
                            <p className="text-slate-400 text-[10px] font-black uppercase mt-2">Nueva Contraseña de Acceso</p>
                        </div>
                        <form onSubmit={handleChangePassword} className="space-y-6">
                            <input type="password" required value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full p-5 bg-slate-50 border-2 border-slate-100 focus:border-slate-900 outline-none text-center font-black text-xl tracking-widest transition-all" placeholder="••••••••" />
                            {passwordMessage.text && <p className={`text-center text-[10px] font-black uppercase ${passwordMessage.type === 'success' ? 'text-emerald-600' : 'text-rose-600'}`}>{passwordMessage.text}</p>}
                            <button type="submit" disabled={passwordLoading} className="w-full py-6 bg-slate-900 text-white font-[1000] uppercase hover:bg-orange-600 transition shadow-2xl tracking-widest text-xs">
                                {passwordLoading ? 'ACTUALIZANDO...' : 'GUARDAR CAMBIOS'}
                            </button>
                            <button type="button" onClick={() => setShowPasswordModal(false)} className="w-full text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors">CERRAR</button>
                        </form>
                    </div>
                </div>
            )}

            {selectedInvoice && (
                <PurchaseInvoiceModal
                    payment={selectedInvoice.payment}
                    pack={selectedInvoice.pack}
                    user={user}
                    onClose={() => setSelectedInvoice(null)}
                />
            )}
        </div>
    );
};

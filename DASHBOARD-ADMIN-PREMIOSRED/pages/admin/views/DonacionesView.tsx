
import React, { useState } from 'react';
import { User, Payment, Coupon, Campaign, Charity } from '../../../types';

interface DonacionesViewProps {
    totalDonated: number;
    payments: Payment[];
    users: User[];
    coupons: Coupon[];
    campaigns: Campaign[];
    onSaveCampaign: (campaign: Campaign) => void;
}

export const DonacionesView: React.FC<DonacionesViewProps> = ({
    totalDonated, payments, users, coupons, campaigns, onSaveCampaign
}) => {
    const [editingCharity, setEditingCharity] = useState<Charity | null>(null);
    const [selectedCampaignId, setSelectedCampaignId] = useState<string>(campaigns[0]?.id || '');

    const activeCampaign = campaigns.find(c => c.id === selectedCampaignId) || campaigns[0];
    const charities = activeCampaign?.charities || [
        { id: '1', name: '🎗️ CÁNCER', cause: 'Investigación Oncológica', icon: 'fa-ribbon', color: 'bg-rose-50 text-rose-600' },
        { id: '2', name: '🏠 SOCIAL', cause: 'Ayuda a Familias', icon: 'fa-house', color: 'bg-indigo-50 text-indigo-600' },
        { id: '3', name: '🥣 HAMBRE', cause: 'Bancos de Alimentos', icon: 'fa-bowl-food', color: 'bg-amber-50 text-amber-600' },
        { id: '4', name: '⛪ IGLESIA', cause: 'Obra Social Cristiana', icon: 'fa-church', color: 'bg-slate-50 text-slate-600' }
    ];

    const handleSaveCharity = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCharity || !activeCampaign) return;

        const newCharities = charities.map(c => c.id === editingCharity.id ? editingCharity : c);
        onSaveCampaign({
            ...activeCampaign,
            charities: newCharities
        });
        setEditingCharity(null);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Main Stats Card */}
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden border border-white/10">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
                        <div className="space-y-2">
                            <p className="text-indigo-400 font-black uppercase tracking-[0.3em] text-[10px]">Impacto Social Total</p>
                            <h2 className="text-6xl md:text-7xl font-black tracking-tighter italic">{totalDonated.toFixed(2)}€</h2>
                            <p className="text-lg text-slate-400 font-medium italic">"Transparencia en cada céntimo que ahorras"</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 backdrop-blur-xl p-5 rounded-2xl border border-white/10 w-40">
                                <p className="text-[9px] font-black text-indigo-300 uppercase mb-1">Tickets Emitidos</p>
                                <p className="text-2xl font-black">{payments.length}</p>
                            </div>
                            <div className="bg-white/5 backdrop-blur-xl p-5 rounded-2xl border border-white/10 w-40">
                                <p className="text-[9px] font-black text-indigo-300 uppercase mb-1">Ratio Donación</p>
                                <p className="text-2xl font-black">{(activeCampaign?.charity_percentage || 2)}%</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Organizations Management Section */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6 bg-slate-50/50">
                    <div>
                        <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter leading-none mb-2">Gestión de Organizaciones Beneficiarias</h3>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Personaliza las entidades a las que se destinan los fondos solidarios</p>
                    </div>
                    {campaigns.length > 1 && (
                        <select
                            value={selectedCampaignId}
                            onChange={(e) => setSelectedCampaignId(e.target.value)}
                            className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            {campaigns.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    )}
                </div>

                <div className="p-8 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {charities.map((charity) => (
                        <div key={charity.id} className="group bg-white p-6 rounded-[2rem] border border-slate-200 hover:border-indigo-400 hover:shadow-xl transition-all duration-500 relative">
                            <div className={`w-14 h-14 ${charity.color || 'bg-slate-50 text-slate-600'} rounded-2xl flex items-center justify-center text-xl mb-4 shadow-sm transition-transform group-hover:scale-110`}>
                                <i className={`fas ${charity.icon}`}></i>
                            </div>
                            <h4 className="text-sm font-black text-slate-900 uppercase italic tracking-tighter mb-1">{charity.name}</h4>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4">{charity.cause}</p>

                            <button
                                onClick={() => setEditingCharity(charity)}
                                className="w-full py-3 bg-slate-50 text-indigo-600 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] hover:bg-indigo-600 hover:text-white transition-all shadow-sm"
                            >
                                <i className="fas fa-edit mr-2"></i> Personalizar
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Donation History Table */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden text-left">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h4 className="font-black text-slate-900 uppercase italic tracking-tighter">Historial de Donaciones por Usuario</h4>
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Listado verificado de compromisos solidarios</p>
                    </div>
                    <button className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-600 transition shadow-lg">Descargar Auditoría</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="bg-white text-slate-400 font-black text-[10px] uppercase tracking-widest">
                                <th className="p-6">Donador</th>
                                <th className="p-6">Localización</th>
                                <th className="p-6 text-center">Cupones</th>
                                <th className="p-6 text-right">Impacto Neto</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 italic">
                            {users.filter(u => payments.some(p => p.user_id === u.id)).map(u => {
                                const uPayments = payments.filter(p => p.user_id === u.id);
                                const uDonation = uPayments.reduce((acc, p) => acc + p.amount, 0) * ((activeCampaign?.charity_percentage || 2) / 100);
                                const uUsedCoupons = coupons.filter(c => c.user_id === u.id && c.status === 'used').length;
                                return (
                                    <tr key={u.id} className="hover:bg-indigo-50/30 transition-colors">
                                        <td className="p-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 font-black text-xs">
                                                    {u.name ? u.name.charAt(0).toUpperCase() : u.email.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-black text-slate-900 uppercase italic tracking-tight">{u.name || 'Anónimo'}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold lowercase">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-6 pr-0 text-slate-500 font-black uppercase text-[10px] tracking-widest">{u.city || 'Sede Central'}</td>
                                        <td className="p-6 text-center">
                                            <span className="bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg font-black text-[10px] border border-indigo-100">
                                                {uUsedCoupons} <i className="fas fa-ticket-alt ml-1 opacity-50"></i>
                                            </span>
                                        </td>
                                        <td className="p-6 text-right font-black text-emerald-600 text-lg">{uDonation.toFixed(2)}€</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Charity Editor Modal */}
            {editingCharity && (
                <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
                        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h4 className="font-black text-xl uppercase italic tracking-tighter text-slate-900 leading-none">Editar Organización</h4>
                                <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mt-1">Configura la visibilidad en el portal</p>
                            </div>
                            <button onClick={() => setEditingCharity(null)} className="text-slate-400 hover:text-slate-900 transition-colors"><i className="fas fa-times text-lg"></i></button>
                        </div>
                        <form onSubmit={handleSaveCharity} className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Nombre de la Entidad</label>
                                <input
                                    value={editingCharity.name}
                                    onChange={e => setEditingCharity({ ...editingCharity, name: e.target.value })}
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-black uppercase italic tracking-tighter outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 transition-all text-sm"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Causa Humanitaria</label>
                                <input
                                    value={editingCharity.cause}
                                    onChange={e => setEditingCharity({ ...editingCharity, cause: e.target.value })}
                                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 transition-all"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Icono FontAwesome</label>
                                    <div className="relative">
                                        <i className={`fas ${editingCharity.icon} absolute left-4 top-1/2 -translate-y-1/2 text-slate-400`}></i>
                                        <input
                                            value={editingCharity.icon}
                                            onChange={e => setEditingCharity({ ...editingCharity, icon: e.target.value })}
                                            className="w-full p-4 pl-12 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[10px] outline-none"
                                            placeholder="fa-heart"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Estilo CSS (Color)</label>
                                    <input
                                        value={editingCharity.color}
                                        onChange={e => setEditingCharity({ ...editingCharity, color: e.target.value })}
                                        className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-mono text-[10px] outline-none"
                                        placeholder="bg-indigo-50 text-indigo-600"
                                    />
                                </div>
                            </div>
                            <div className="pt-4 flex gap-4">
                                <button type="submit" className="flex-grow bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-slate-900 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-2">
                                    <i className="fas fa-save"></i> Guardar Cambios
                                </button>
                                <button type="button" onClick={() => setEditingCharity(null)} className="px-8 bg-slate-50 border border-slate-200 text-slate-400 rounded-2xl font-black uppercase tracking-widest text-[9px] hover:bg-slate-100 transition-colors">Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

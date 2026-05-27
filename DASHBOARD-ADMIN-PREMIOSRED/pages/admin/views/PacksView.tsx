
import React from 'react';
import { ExtendedPack, Campaign } from '../../../types';

interface PacksViewProps {
    packs: ExtendedPack[];
    campaigns: Campaign[];
    setEditingPack: (pack: ExtendedPack | null) => void;
    handleDeletePack: (id: string) => void;
}

export const PacksView: React.FC<PacksViewProps> = ({ packs, campaigns, setEditingPack, handleDeletePack }) => {
    return (
        <div className="animate-in fade-in duration-500 space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg">Catálogo de Ofertas</h3>
                <button onClick={() => {
                    const newId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
                        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                        return v.toString(16);
                    });
                    setEditingPack({
                        id: newId,
                        campaign_id: campaigns[0]?.id || '',
                        name: 'NUEVO PACK',
                        price: 10,
                        coupons_quantity: 1,
                        raffles_quantity: 1,
                        active: true,
                        description: 'Descripción básica',
                        brand: 'MARCA',
                        color: '#4F46E5',
                        logo: 'fas fa-gift',
                        features: ['Beneficio 1...'],
                        image_url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&q=80&w=800'
                    } as ExtendedPack)
                }} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition">+ Crear Pack</button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {packs.map(p => (
                    <div key={p.id} className="group bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col hover:border-indigo-300 hover:shadow-xl transition-all duration-300">
                        <div className="h-44 bg-slate-100 relative overflow-hidden">
                            <img src={p.image_url} alt={p.name} className="w-full h-full object-cover transition duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="absolute top-4 left-4 flex gap-2">
                                <span className="bg-white/90 backdrop-blur px-3 py-1.5 rounded-xl font-black text-sm shadow-lg border border-white/20">{p.price}€</span>
                            </div>
                            <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center translate-y-10 group-hover:translate-y-0 transition-transform duration-300">
                                <button onClick={() => setEditingPack(p)} className="bg-white text-slate-900 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-slate-50 transition-colors">Configurar</button>
                                <button onClick={() => handleDeletePack(p.id)} className="bg-rose-500/90 text-white p-2 rounded-xl shadow-xl hover:bg-rose-600 transition-colors"><i className="fas fa-trash text-xs"></i></button>
                            </div>
                        </div>
                        <div className="p-6 flex-grow flex flex-col gap-5">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="font-black text-lg tracking-tight group-hover:text-indigo-600 transition-colors">{p.name}</h4>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{p.brand}</p>
                                </div>
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg shadow-current" style={{ backgroundColor: p.color }}>
                                    <i className={p.logo}></i>
                                </div>
                            </div>
                            <div className="space-y-2 flex-grow">
                                {(p.features || []).slice(0, 3).map((f, i) => (
                                    <div key={i} className="flex gap-2 items-start text-[10px] font-medium text-slate-500">
                                        <i className="fas fa-check-circle text-emerald-400 mt-0.5 shrink-0"></i>
                                        <span className="line-clamp-2">{f}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="grid grid-cols-2 gap-3 pt-2">
                                <div className="bg-slate-50 p-2 rounded-xl text-center">
                                    <p className="text-xs font-black text-slate-800 leading-none">{p.coupons_quantity}</p>
                                    <p className="text-[8px] font-bold text-slate-400 uppercase">Cupones</p>
                                </div>
                                <div className="bg-slate-50 p-2 rounded-xl text-center">
                                    <p className="text-xs font-black text-slate-800 leading-none">{p.raffles_quantity}</p>
                                    <p className="text-[8px] font-bold text-slate-400 uppercase">Sorteos</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

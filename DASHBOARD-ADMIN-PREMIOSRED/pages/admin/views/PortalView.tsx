import React from 'react';
import { Campaign, ExtendedPack } from '../../../types';

interface PortalViewProps {
    campaigns: Campaign[];
    setEditingCampaign: (campaign: Campaign | null) => void;
    packs: ExtendedPack[];
    setEditingPack: (pack: ExtendedPack | null) => void;
    handleDeletePack: (id: string) => void;
}

export const PortalView: React.FC<PortalViewProps> = ({ campaigns, setEditingCampaign, packs, setEditingPack, handleDeletePack }) => {
    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm animate-in fade-in duration-500">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                    <h3 className="font-bold text-lg">Configuración del Portal Público</h3>
                    <p className="text-xs text-slate-500 font-medium">Personaliza la experiencia, diseño y branding del portal de premios.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition">Vista Previa</button>
                </div>
            </div>
            <div className="p-8 space-y-8">
                {campaigns.map(c => (
                    <div key={c.id} className="grid md:grid-cols-[350px,1fr] gap-12 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="space-y-6">
                            <div className="relative group overflow-hidden rounded-2xl shadow-lg border border-slate-100">
                                <img src={c.image_url} alt={c.name} className="w-full aspect-video object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                                    <p className="text-white text-[10px] font-black uppercase tracking-tighter">Imagen Principal del Portal</p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <button onClick={() => setEditingCampaign(c)} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black uppercase tracking-widest text-[11px] shadow-indigo-100 shadow-xl hover:bg-slate-900 transition-all flex items-center justify-center gap-2">
                                    <i className="fas fa-magic"></i> Personalizar Diseño
                                </button>
                                <p className="text-[9px] text-center text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                                    Haz clic para editar colores, textos, <br /> y secciones del portal.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="p-5 bg-slate-50 rounded-xl border border-slate-100">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <i className="fas fa-tag"></i> Nombre del Portal
                                    </p>
                                    <p className="text-xl font-black text-slate-900 italic tracking-tighter uppercase">{c.name}</p>
                                </div>
                                <div className="p-5 bg-slate-50 rounded-xl border border-slate-100">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                        <i className="fas fa-link"></i> URL Pública (Slug)
                                    </p>
                                    <p className="text-sm font-mono text-indigo-600 font-bold bg-white px-3 py-1.5 rounded-lg inline-block border border-indigo-100 shadow-sm">
                                        premiosred.com/#/portal/{c.slug}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                        <i className="fas fa-quote-left"></i> Mensaje de Cabecera (Hero)
                                    </p>
                                    <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded">Visible en Desktop/Móvil</span>
                                </div>
                                <div className="p-6 bg-slate-900 text-white rounded-2xl border border-slate-800 shadow-inner relative overflow-hidden group">
                                    <div className="relative z-10">
                                        <p className="text-lg font-black italic tracking-tighter leading-tight mb-2 uppercase">
                                            {c.hero_title || '¡Gana Premios Increíbles!'}
                                        </p>
                                        <p className="text-xs text-slate-400 font-medium max-w-xl">
                                            {c.hero_subtitle || 'Participa ahora y ayuda a causas solidarias.'}
                                        </p>
                                    </div>
                                    <i className="fas fa-eye absolute -right-4 -bottom-4 text-white/5 text-6xl group-hover:text-white/10 transition-colors"></i>
                                </div>
                            </div>

                            <div className="p-6 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <i className="fas fa-heart text-rose-500"></i> Sección Solidaria
                                </p>
                                <p className="text-xs text-slate-600 leading-relaxed font-medium italic">
                                    "{c.solidarity_text}"
                                </p>
                            </div>
                        </div>

                        {/* --- PACKS SECTION (NEW) --- */}
                        <div className="col-span-1 md:col-span-2 border-t border-slate-100 pt-8 mt-4">
                            <div className="flex justify-between items-center mb-6">
                                <h4 className="font-black text-sm uppercase italic tracking-tighter text-slate-800 flex items-center gap-2">
                                    <i className="fas fa-box-open text-indigo-500"></i> Packs de la Oferta
                                </h4>
                                <button
                                    onClick={() => {
                                        // Simple UUID v4 generator
                                        const newId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
                                            var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                                            return v.toString(16);
                                        });

                                        setEditingPack({
                                            id: newId,
                                            campaign_id: c.id,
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
                                        } as ExtendedPack);
                                    }}
                                    className="bg-slate-900 text-white px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 transition shadow-lg"
                                >
                                    + Añadir Pack
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {packs.filter(p => p.campaign_id === c.id).map(p => (
                                    <div key={p.id} className="relative group bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300">
                                        <div className="h-24 bg-slate-100 relative">
                                            <img src={p.image_url} alt={p.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                                            <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-transparent transition-colors"></div>
                                        </div>
                                        <div className="p-4 relative">
                                            <div className="absolute -top-6 right-4 w-10 h-10 rounded-lg flex items-center justify-center text-white shadow-lg shadow-current transform group-hover:-translate-y-1 transition-transform" style={{ backgroundColor: p.color }}>
                                                <i className={p.logo}></i>
                                            </div>
                                            <h5 className="font-black text-sm text-slate-800 leading-none mb-1">{p.name}</h5>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{p.price}€</p>

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => setEditingPack(p)}
                                                    className="flex-grow py-2 bg-slate-50 text-indigo-600 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-colors"
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    onClick={() => handleDeletePack(p.id)}
                                                    className="px-3 py-2 bg-rose-50 text-rose-500 rounded-lg hover:bg-rose-500 hover:text-white transition-colors"
                                                >
                                                    <i className="fas fa-trash text-xs"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {packs.filter(p => p.campaign_id === c.id).length === 0 && (
                                    <div className="col-span-full py-8 text-center border-2 border-dashed border-slate-100 rounded-xl">
                                        <p className="text-xs font-bold text-slate-400 uppercase">Sin packs configurados</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-6 bg-indigo-900 text-white flex items-center justify-between rounded-b-xl">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
                        <i className="fas fa-circle-info"></i>
                    </div>
                    <div>
                        <p className="text-[11px] font-black uppercase tracking-widest leading-none">Configuración Avanzada</p>
                        <p className="text-[9px] text-white/60 font-medium">Los cambios realizados aquí se reflejan instantáneamente en el entorno de producción.</p>
                    </div>
                </div>
                <button className="px-6 py-3 bg-white text-indigo-900 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-orange-500 hover:text-white transition-all">Sincronizar Portal</button>
            </div>
        </div>
    );
};

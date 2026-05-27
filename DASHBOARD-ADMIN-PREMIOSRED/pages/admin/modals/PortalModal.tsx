
import React from 'react';
import { Campaign } from '../../../types';

interface PortalModalProps {
    campaign: Campaign;
    onClose: () => void;
    onSave: (e: React.FormEvent) => void;
    setCampaign: (c: Campaign) => void;
}

export const PortalModal: React.FC<PortalModalProps> = ({ campaign, onClose, onSave, setCampaign }) => {
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[95vh]">
                {/* Header */}
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg shadow-indigo-100">
                            <i className="fas fa-desktop"></i>
                        </div>
                        <div>
                            <h4 className="font-black text-xl uppercase italic tracking-tighter text-slate-900 leading-none">Editor Maestro del Portal</h4>
                            <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mt-1">Personalización visual y de contenido en tiempo real</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-900 transition-colors">
                        <i className="fas fa-times text-lg"></i>
                    </button>
                </div>

                <div className="flex-grow overflow-y-auto px-10 py-10 bg-slate-50/50">
                    <form id="campaign-form" onSubmit={onSave} className="grid md:grid-cols-2 gap-12 pb-12">
                        {/* Left Column: Design & Identity */}
                        <div className="space-y-10">
                            <div>
                                <h5 className="text-[11px] font-black uppercase text-indigo-600 tracking-[0.2em] mb-6 flex items-center gap-2">
                                    <span className="w-6 h-0.5 bg-indigo-600"></span> Identidad Visual
                                </h5>
                                <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="block text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Color Principal Portal</label>
                                            <div className="flex gap-2">
                                                <input type="color" value={campaign.primary_color || '#4f46e5'} onChange={e => setCampaign({ ...campaign, primary_color: e.target.value })} className="h-12 w-12 rounded-lg border-2 border-white shadow-sm cursor-pointer" />
                                                <input value={campaign.primary_color || '#4f46e5'} onChange={e => setCampaign({ ...campaign, primary_color: e.target.value })} className="flex-grow p-3 bg-white border border-slate-200 rounded-xl font-mono text-xs uppercase" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="block text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Color Secundario</label>
                                            <div className="flex gap-2">
                                                <input type="color" value={campaign.secondary_color || '#f97316'} onChange={e => setCampaign({ ...campaign, secondary_color: e.target.value })} className="h-12 w-12 rounded-lg border-2 border-white shadow-sm cursor-pointer" />
                                                <input value={campaign.secondary_color || '#f97316'} onChange={e => setCampaign({ ...campaign, secondary_color: e.target.value })} className="flex-grow p-3 bg-white border border-slate-200 rounded-xl font-mono text-xs uppercase" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Imagen de Portada (Hero URL)</label>
                                        <input value={campaign.image_url} onChange={e => setCampaign({ ...campaign, image_url: e.target.value })} className="w-full p-4 bg-white border border-slate-200 rounded-xl text-xs font-medium shadow-sm" placeholder="https://..." />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Etiqueta Mini (Badge)</label>
                                        <input value={campaign.hero_badge || ''} onChange={e => setCampaign({ ...campaign, hero_badge: e.target.value })} className="w-full p-4 bg-white border border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest shadow-sm" placeholder="Sorteo Extraordinario" />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h5 className="text-[11px] font-black uppercase text-indigo-600 tracking-[0.2em] mb-6 flex items-center gap-2">
                                    <span className="w-6 h-0.5 bg-indigo-600"></span> Configuración Solidaria
                                </h5>
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Título Sección Solidaria</label>
                                        <input value={campaign.charity_title || ''} onChange={e => setCampaign({ ...campaign, charity_title: e.target.value })} className="w-full p-4 bg-white border border-slate-200 rounded-xl text-xs font-bold shadow-sm" placeholder="Orgullosos de Ayudar" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Mensaje Solidario Principal</label>
                                        <textarea value={campaign.solidarity_text || ''} onChange={e => setCampaign({ ...campaign, solidarity_text: e.target.value })} className="w-full h-32 p-5 bg-white border border-slate-200 rounded-2xl text-xs font-medium shadow-sm leading-relaxed" placeholder="Explica cómo se ayuda..." />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Descripción de la Causa (Charity Description)</label>
                                        <textarea value={campaign.charity_description || ''} onChange={e => setCampaign({ ...campaign, charity_description: e.target.value })} className="w-full h-24 p-4 bg-white border border-slate-200 rounded-xl text-xs font-medium shadow-sm" placeholder="Breve texto sobre las fundaciones que apoyamos..." />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Porcentaje de Donación</label>
                                        <div className="relative">
                                            <input type="number" value={campaign.charity_percentage || 0} onChange={e => setCampaign({ ...campaign, charity_percentage: Number(e.target.value) })} className="w-full p-4 bg-white border border-slate-200 rounded-xl text-xs font-black shadow-sm" />
                                            <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-slate-300">%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Content & Hook */}
                        <div className="space-y-10">
                            <div>
                                <h5 className="text-[11px] font-black uppercase text-indigo-600 tracking-[0.2em] mb-6 flex items-center gap-2">
                                    <span className="w-6 h-0.5 bg-indigo-600"></span> Textos del Portal (Copy)
                                </h5>
                                <div className="space-y-8">
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Título de Impacto (Hero Title)</label>
                                        <textarea value={campaign.hero_title || ''} onChange={e => setCampaign({ ...campaign, hero_title: e.target.value })} className="w-full h-28 p-6 bg-white border border-slate-200 rounded-3xl font-black text-2xl tracking-tighter shadow-sm focus:border-indigo-500 outline-none transition-all uppercase leading-tight italic" placeholder="Título que atrapara al usuario..." />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Subtítulo Descriptivo (Hook)</label>
                                        <textarea value={campaign.hero_subtitle || ''} onChange={e => setCampaign({ ...campaign, hero_subtitle: e.target.value })} className="w-full h-24 p-5 bg-white border border-slate-200 rounded-2xl font-bold text-sm shadow-sm focus:border-indigo-500 outline-none transition-all" placeholder="Frase que explique el beneficio..." />
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 bg-indigo-50 rounded-[2rem] border-2 border-dashed border-indigo-200">
                                <h6 className="text-[10px] font-black uppercase text-indigo-500 tracking-widest mb-4 flex items-center gap-2">
                                    <i className="fas fa-circle-check text-xs"></i> Tips de Optimización
                                </h6>
                                <ul className="space-y-4">
                                    <li className="flex gap-3 items-start">
                                        <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center text-[8px] font-black text-indigo-600 shrink-0 shadow-sm">1</div>
                                        <p className="text-[10px] text-indigo-900 font-bold leading-relaxed uppercase">Usa un título de menos de 10 palabras para máxima retención.</p>
                                    </li>
                                    <li className="flex gap-3 items-start">
                                        <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center text-[8px] font-black text-indigo-600 shrink-0 shadow-sm">2</div>
                                        <p className="text-[10px] text-indigo-900 font-bold leading-relaxed uppercase">La imagen hero debe tener un formato panorámico (16:9).</p>
                                    </li>
                                    <li className="flex gap-3 items-start">
                                        <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center text-[8px] font-black text-indigo-600 shrink-0 shadow-sm">3</div>
                                        <p className="text-[10px] text-indigo-900 font-bold leading-relaxed uppercase">El texto solidario aumenta la conversión un 15%.</p>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Footer Controls */}
                <div className="p-8 border-t border-slate-100 flex gap-4 bg-white">
                    <button type="submit" form="campaign-form" className="flex-grow bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-indigo-600 transition-all shadow-2xl shadow-slate-200 flex items-center justify-center gap-3">
                        <i className="fas fa-save"></i> Guardar y Sincronizar Portal
                    </button>
                    <button type="button" onClick={onClose} className="px-12 bg-slate-50 border border-slate-200 text-slate-400 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-100 transition-colors">
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};


import React from 'react';
import { ExtendedPack } from '../../../types';

interface PackModalProps {
    pack: ExtendedPack;
    onClose: () => void;
    onSave: (e: React.FormEvent) => void;
    setPack: (p: ExtendedPack) => void;
}

export const PackModal: React.FC<PackModalProps> = ({ pack, onClose, onSave, setPack }) => {
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h4 className="font-bold">Configurar Pack de Ofertas</h4>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-900"><i className="fas fa-times"></i></button>
                </div>
                <form onSubmit={onSave} className="p-8 space-y-6 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nombre</label>
                            <input value={pack.name} onChange={e => setPack({ ...pack, name: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Precio (€)</label>
                            <input type="number" value={pack.price} onChange={e => setPack({ ...pack, price: parseFloat(e.target.value) })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Cupones</label>
                            <input type="number" value={pack.coupons_quantity} onChange={e => setPack({ ...pack, coupons_quantity: parseInt(e.target.value) })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Sorteos</label>
                            <input type="number" value={pack.raffles_quantity} onChange={e => setPack({ ...pack, raffles_quantity: parseInt(e.target.value) })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Marca / Partner</label>
                        <input value={pack.brand || ''} onChange={e => setPack({ ...pack, brand: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Descripción</label>
                        <textarea rows={3} value={pack.description} onChange={e => setPack({ ...pack, description: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium" placeholder="Descripción comercial del pack..." />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Imagen de Fondo (URL)</label>
                            <input value={pack.image_url} onChange={e => setPack({ ...pack, image_url: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs" placeholder="https://..." />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Color de Marca</label>
                            <div className="flex gap-2">
                                <input type="color" value={pack.color} onChange={e => setPack({ ...pack, color: e.target.value })} className="h-[42px] w-[50px] rounded cursor-pointer" />
                                <input value={pack.color} onChange={e => setPack({ ...pack, color: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono uppercase" />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Icono (FontAwesome)</label>
                            <div className="flex gap-2 items-center">
                                <div className="w-10 h-10 bg-slate-100 rounded flex items-center justify-center text-slate-600">
                                    <i className={pack.logo}></i>
                                </div>
                                <input value={pack.logo} onChange={e => setPack({ ...pack, logo: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono" placeholder="fas fa-gift" />
                            </div>
                        </div>
                        <div className="flex items-end pb-2">
                            <label className="flex items-center gap-3 cursor-pointer select-none">
                                <input type="checkbox" checked={pack.active} onChange={e => setPack({ ...pack, active: e.target.checked })} className="w-5 h-5 accent-indigo-600 rounded" />
                                <span className="text-xs font-bold uppercase text-slate-600">Pack Activo / Visible</span>
                            </label>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-2">Características (Beneficios)</label>
                        <div className="space-y-2 mb-3">
                            {(pack.features || []).map((feature, idx) => (
                                <div key={idx} className="flex gap-2">
                                    <input
                                        value={feature}
                                        onChange={(e) => {
                                            const newFeatures = [...(pack.features || [])];
                                            newFeatures[idx] = e.target.value;
                                            setPack({ ...pack, features: newFeatures });
                                        }}
                                        className="flex-grow p-2 bg-white border border-slate-200 rounded text-xs"
                                        placeholder="Ventaja del pack..."
                                    />
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const newFeatures = (pack.features || []).filter((_, i) => i !== idx);
                                            setPack({ ...pack, features: newFeatures });
                                        }}
                                        className="w-8 h-8 flex items-center justify-center text-rose-500 hover:bg-rose-50 rounded"
                                    >
                                        <i className="fas fa-trash text-xs"></i>
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={() => setPack({ ...pack, features: [...(pack.features || []), ''] })}
                            className="text-[10px] font-bold uppercase text-indigo-600 hover:text-indigo-800 flex items-center gap-2"
                        >
                            <i className="fas fa-plus-circle"></i> Añadir Característica
                        </button>
                    </div>

                    <div className="flex gap-4 pt-4 border-t border-slate-100">
                        <button type="submit" className="flex-grow bg-indigo-600 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-indigo-100 hover:bg-slate-900 transition-all">Guardar Pack</button>
                        <button type="button" onClick={onClose} className="px-6 bg-slate-50 border border-slate-200 text-slate-400 rounded-xl font-bold text-xs hover:bg-slate-100">Cancelar</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

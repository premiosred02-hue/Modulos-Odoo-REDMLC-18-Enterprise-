
import React from 'react';
import { Promoter } from '../../../types';

interface PromoterModalProps {
    promoter: Promoter;
    onClose: () => void;
    onSave: (e: React.FormEvent) => void;
    setPromoter: (p: Promoter) => void;
}

export const PromoterModal: React.FC<PromoterModalProps> = ({ promoter, onClose, onSave, setPromoter }) => {
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <h4 className="font-bold">Ficha de Promotor</h4>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-900"><i className="fas fa-times"></i></button>
                </div>
                <form onSubmit={onSave} className="p-8 space-y-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nombre Completo</label>
                            <input value={promoter.name} onChange={e => setPromoter({ ...promoter, name: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">DNI / NIE</label>
                                <input value={promoter.dni} onChange={e => setPromoter({ ...promoter, dni: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold uppercase" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Comisión (%)</label>
                                <input type="number" value={promoter.commission} onChange={e => setPromoter({ ...promoter, commission: parseFloat(e.target.value) })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Email</label>
                            <input value={promoter.email} onChange={e => setPromoter({ ...promoter, email: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Teléfono</label>
                            <input value={promoter.phone} onChange={e => setPromoter({ ...promoter, phone: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold" />
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <button type="submit" className="flex-grow bg-indigo-600 text-white py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-slate-900 transition-all">Guardar Promotor</button>
                        <button type="button" onClick={onClose} className="px-6 bg-slate-50 border border-slate-200 text-slate-400 rounded-xl font-bold text-xs hover:bg-slate-100">Cancelar</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

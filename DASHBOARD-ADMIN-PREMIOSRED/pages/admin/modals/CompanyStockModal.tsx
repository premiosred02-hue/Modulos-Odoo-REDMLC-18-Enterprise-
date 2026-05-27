
import React, { useState } from 'react';
import { Company, CompanyCoupon } from '../../../types';
import { supabaseService } from '../../../services/supabaseService';

interface CompanyStockModalProps {
    view: { company: Company, stock: CompanyCoupon[] };
    onClose: () => void;
    onRefresh: () => void;
}

export const CompanyStockModal: React.FC<CompanyStockModalProps> = ({ view, onClose, onRefresh }) => {
    const [newCodes, setNewCodes] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    const handleUpload = async () => {
        if (!newCodes.trim()) return;
        setIsUploading(true);
        const codes = newCodes.split('\n').filter(c => c.trim());
        await supabaseService.uploadCompanyCodes(view.company.id, codes);
        setNewCodes('');
        setIsUploading(false);
        onRefresh();
    };

    const handleClear = async () => {
        if (confirm('¿Vaciar todo el stock de esta empresa?')) {
            await supabaseService.clearCompanyStock(view.company.id);
            onRefresh();
        }
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <div>
                        <h4 className="font-bold text-xl">{view.company.name}</h4>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1">Inventario de Códigos de Canje</p>
                    </div>
                    <button onClick={onClose} className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-rose-500 transition-all shadow-sm"><i className="fas fa-times"></i></button>
                </div>

                <div className="flex-grow grid md:grid-cols-[1fr,350px] overflow-hidden">
                    {/* Main List */}
                    <div className="p-8 overflow-y-auto bg-white border-r border-slate-50">
                        <div className="flex justify-between items-center mb-6">
                            <h5 className="text-xs font-black uppercase text-slate-400 tracking-widest">Stock Actual ({view.stock.length})</h5>
                            <button onClick={handleClear} className="text-xs font-bold text-rose-500 hover:underline">Vaciar Inventario</button>
                        </div>

                        {view.stock.length === 0 ? (
                            <div className="h-64 flex flex-col items-center justify-center text-slate-300 gap-4">
                                <i className="fas fa-barcode text-4xl opacity-20"></i>
                                <p className="font-bold italic text-sm">Sin códigos cargados</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {view.stock.map(c => (
                                    <div key={c.id} className={`p-3 rounded-xl border text-[10px] font-mono font-bold text-center ${c.is_used ? 'bg-slate-50 text-slate-300 border-slate-100 line-through' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>
                                        {c.code}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Upload Sidebar */}
                    <div className="p-8 bg-slate-50/50 flex flex-col gap-6">
                        <div>
                            <h5 className="text-xs font-black uppercase text-slate-900 tracking-widest mb-4">Carga Masiva</h5>
                            <p className="text-[10px] text-slate-400 font-medium leading-relaxed mb-4">Pega los códigos uno por línea. Se añadirán al inventario actual de la empresa.</p>
                            <textarea
                                value={newCodes}
                                onChange={e => setNewCodes(e.target.value)}
                                placeholder="CODE123&#10;CODE456&#10;..."
                                className="w-full h-48 p-4 bg-white border border-slate-200 rounded-2xl text-xs font-mono focus:ring-2 focus:ring-indigo-500/10 placeholder:text-slate-200"
                            />
                        </div>
                        <button
                            onClick={handleUpload}
                            disabled={isUploading || !newCodes.trim()}
                            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl hover:bg-indigo-600 transition-all disabled:opacity-50"
                        >
                            {isUploading ? <i className="fas fa-circle-notch animate-spin"></i> : 'Importar Códigos'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

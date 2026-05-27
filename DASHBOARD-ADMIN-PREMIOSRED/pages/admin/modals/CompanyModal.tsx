
import React from 'react';
import { Company } from '../../../types';

interface CompanyModalProps {
    company: Company;
    onClose: () => void;
    onSave: (e: React.FormEvent) => void;
    setCompany: (c: Company) => void;
}

export const CompanyModal: React.FC<CompanyModalProps> = ({ company, onClose, onSave, setCompany }) => {
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-2xl max-h-[85vh] rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 flex-shrink-0">
                    <h4 className="font-bold">Datos de Empresa Colaboradora</h4>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-900"><i className="fas fa-times"></i></button>
                </div>
                <form onSubmit={onSave} className="p-8 space-y-6 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 md:col-span-1">
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Nombre Comercial</label>
                            <input value={company.name} onChange={e => setCompany({ ...company, name: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold" />
                        </div>
                        <div className="col-span-2 md:col-span-1">
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">CIF / TAX ID</label>
                            <input value={company.tax_id} onChange={e => setCompany({ ...company, tax_id: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold uppercase" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Email Principal</label>
                            <input value={company.email} onChange={e => setCompany({ ...company, email: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Teléfono</label>
                            <input value={company.phone} onChange={e => setCompany({ ...company, phone: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Dirección Física / Sede</label>
                        <textarea value={company.address} onChange={e => setCompany({ ...company, address: e.target.value })} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm h-20" />
                    </div>
                    <div className="flex gap-4">
                        <button type="submit" className="flex-grow bg-indigo-600 text-white py-3 rounded-xl font-bold text-sm shadow-lg hover:bg-slate-900 transition-all">Sincronizar Datos</button>
                        <button type="button" onClick={onClose} className="px-6 bg-slate-50 border border-slate-200 text-slate-400 rounded-xl font-bold text-xs hover:bg-slate-100">Cancelar</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

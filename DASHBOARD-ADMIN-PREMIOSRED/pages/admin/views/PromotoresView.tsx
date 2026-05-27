import React from 'react';
import { Promoter } from '../../../types';
import { supabaseService } from '../../../services/supabaseService';

interface PromotoresViewProps {
    filteredData: any[];
    setEditingPromoter: (promoter: Promoter | null) => void;
}

export const PromotoresView: React.FC<PromotoresViewProps> = ({ filteredData, setEditingPromoter }) => {

    const handleDelete = async (id: string) => {
        if (confirm('¿Seguro que deseas eliminar este promotor?')) {
            try {
                await supabaseService.deletePromoter(id);
                // Trigger reload via parent or state update would be ideal here
            } catch (error) {
                console.error("Error deleting promoter:", error);
                alert("Error al eliminar promotor. Verifique si tiene dependencias.");
            }
        }
    };

    return (
        <div className="animate-in fade-in duration-500 space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div>
                    <h3 className="font-bold text-lg text-slate-800">Red de Promotores</h3>
                    <p className="text-slate-500 text-xs mt-1">Gestión de agentes comerciales y comisiones.</p>
                </div>
                <button
                    onClick={() => setEditingPromoter({ id: `p-${Date.now()}`, name: '', dni: '', email: '', phone: '', commission: 10, active: true })}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-slate-900 transition flex items-center gap-2"
                >
                    <i className="fas fa-plus"></i> Nuevo Promotor
                </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                                <th className="p-4">Promotor / DNI</th>
                                <th className="p-4">Contacto</th>
                                <th className="p-4 text-center">Comisión</th>
                                <th className="p-4 text-center">Estado</th>
                                <th className="p-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {(filteredData as Promoter[]).length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center text-slate-400 italic">
                                        No hay promotores registrados.
                                    </td>
                                </tr>
                            ) : (
                                (filteredData as Promoter[]).map((p) => (
                                    <tr key={p.id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs shadow-sm uppercase">
                                                    {p.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-900">{p.name}</div>
                                                    <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">{p.dni || 'SIN DNI'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 text-xs text-slate-600">
                                                    <i className="fas fa-envelope w-4 text-slate-400"></i> {p.email}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-slate-600">
                                                    <i className="fas fa-phone w-4 text-slate-400"></i> {p.phone || '-'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded-md text-xs font-bold font-mono border border-indigo-100">
                                                {p.commission}%
                                            </span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wide border ${p.active ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                                {p.active ? 'ACTIVO' : 'PAUSA'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => setEditingPromoter(p)}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg"
                                                    title="Editar"
                                                >
                                                    <i className="fas fa-pencil-alt"></i>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(p.id)}
                                                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg"
                                                    title="Eliminar"
                                                >
                                                    <i className="fas fa-trash-alt"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-400 text-right font-medium">
                    {(filteredData as Promoter[]).length} promotores registrados
                </div>
            </div>
        </div>
    );
};

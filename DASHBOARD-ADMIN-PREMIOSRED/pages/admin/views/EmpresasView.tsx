
import React from 'react';
import { Company, CompanyCoupon } from '../../../types';
import { supabaseService } from '../../../services/supabaseService';

interface EmpresasViewProps {
    filteredData: any[];
    setEditingCompany: (company: Company | null) => void;
    setCompanyStockView: (view: { company: Company, stock: CompanyCoupon[] } | null) => void;
    onRefresh: () => void;
}

export const EmpresasView: React.FC<EmpresasViewProps> = ({ filteredData, setEditingCompany, setCompanyStockView, onRefresh }) => {

    const handleDelete = async (id: string) => {
        if (confirm('¿Seguro que deseas eliminar esta empresa? Esta acción no se puede deshacer.')) {
            try {
                await supabaseService.deleteCompany(id);
                onRefresh();
            } catch (error: any) {
                alert('Error al eliminar empresa: ' + error.message);
            }
        }
    };

    return (
        <div className="animate-in fade-in duration-500 space-y-6">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div>
                    <h3 className="font-bold text-lg text-slate-800">Empresas Colaboradoras</h3>
                    <p className="text-slate-500 text-xs mt-1">Gestión de partners y puntos de venta asociados.</p>
                </div>
                <button
                    onClick={() => setEditingCompany({ id: `c-${Date.now()}`, name: '', tax_id: '', email: '', phone: '', address: '', active: true })}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-slate-900 transition flex items-center gap-2"
                >
                    <i className="fas fa-plus"></i> Registrar Empresa
                </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                                <th className="p-4">Empresa / CIF</th>
                                <th className="p-4">Contacto</th>
                                <th className="p-4">Ubicación</th>
                                <th className="p-4 text-center">Estado</th>
                                <th className="p-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {(filteredData as Company[]).length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-12 text-center text-slate-400 italic">
                                        No hay empresas registradas.
                                    </td>
                                </tr>
                            ) : (
                                (filteredData as Company[]).map((c) => (
                                    <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg shadow-sm">
                                                    {c.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-900">{c.name}</div>
                                                    <div className="text-[10px] font-mono text-slate-400 uppercase">{c.tax_id || 'SIN CIF'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-2 text-xs text-slate-600">
                                                    <i className="fas fa-envelope w-4 text-slate-400"></i> {c.email}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs text-slate-600">
                                                    <i className="fas fa-phone w-4 text-slate-400"></i> {c.phone || '-'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 max-w-xs truncate text-xs text-slate-500" title={c.address}>
                                            <i className="fas fa-map-marker-alt text-slate-300 mr-1"></i>
                                            {c.address || 'Sin dirección'}
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wide border ${c.active ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-100 text-slate-400 border-slate-200'}`}>
                                                {c.active ? 'ACTIVO' : 'INACTIVO'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={async () => { const stock = await supabaseService.getCompanyStock(c.id); setCompanyStockView({ company: c, stock }); }}
                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg tooltip"
                                                    title="Gestionar Stock"
                                                >
                                                    <i className="fas fa-ticket-alt"></i>
                                                </button>
                                                <button
                                                    onClick={() => setEditingCompany(c)}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg"
                                                    title="Editar"
                                                >
                                                    <i className="fas fa-pencil-alt"></i>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(c.id)}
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
                    {(filteredData as Company[]).length} empresas registradas
                </div>
            </div>
        </div>
    );
};

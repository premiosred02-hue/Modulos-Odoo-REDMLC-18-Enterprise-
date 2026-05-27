
import React from 'react';
import { Payment, User, ExtendedPack } from '../../../types';

interface VentasViewProps {
    filteredData: any[];
    users: User[];
    packs: ExtendedPack[];
}

export const VentasView: React.FC<VentasViewProps> = ({ filteredData, users, packs }) => {
    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                            <th className="p-5">Orden</th>
                            <th className="p-5">Usuario</th>
                            <th className="p-5">Pack</th>
                            <th className="p-5">Importe</th>
                            <th className="p-5">Origen (QR)</th>
                            <th className="p-5">Fecha</th>
                            <th className="p-5">Estado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {(filteredData as Payment[]).map(p => (
                            <tr key={p.id} className="hover:bg-slate-50/50 group transition-colors">
                                <td className="p-5 font-mono text-xs text-slate-400 uppercase">{p.id.substring(0, 12)}...</td>
                                <td className="p-5">
                                    <div className="flex flex-col">
                                        <span className="font-bold text-slate-900">{users.find(u => u.id === p.user_id)?.email}</span>
                                        <span className="text-[10px] text-slate-400 font-bold">{users.find(u => u.id === p.user_id)?.phone}</span>
                                    </div>
                                </td>
                                <td className="p-5">
                                    <span className="text-xs font-bold text-indigo-600">{packs.find(pk => pk.id === p.pack_id)?.name}</span>
                                </td>
                                <td className="p-5 font-black text-slate-900 text-lg">{p.amount}€</td>
                                <td className="p-5">
                                    {p.tracking_material_id ? (
                                        <div className="flex flex-col gap-1">
                                            <span className="text-[10px] font-black text-indigo-500 uppercase">{p.tracking_zone}</span>
                                            <span className="text-[9px] text-slate-300 font-mono">{p.tracking_material_id}</span>
                                        </div>
                                    ) : <span className="text-slate-300 text-[10px] font-bold">DIRECTO / WEB</span>}
                                </td>
                                <td className="p-5 text-slate-500 font-medium">{new Date(p.created_at).toLocaleString()}</td>
                                <td className="p-5">
                                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase tracking-wider">Pagado</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredData.length === 0 && (
                    <div className="p-20 text-center flex flex-col items-center gap-3">
                        <i className="fas fa-search text-slate-200 text-4xl"></i>
                        <p className="text-slate-400 font-bold text-sm">No se encontraron ventas para esta búsqueda.</p>
                    </div>
                )}
            </div>
        </div>
    );
};


import React from 'react';
import { Coupon, User, ExtendedPack } from '../../../types';

interface CuponesViewProps {
    filteredData: any[];
    users: User[];
    packs: ExtendedPack[];
    filterStatus: string;
    setFilterStatus: (s: string) => void;
    coupons: Coupon[];
}

export const CuponesView: React.FC<CuponesViewProps> = ({ filteredData, users, packs, filterStatus, setFilterStatus, coupons }) => {
    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-500">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold">Listado General de Cupones</h3>
                <div className="flex gap-2">
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-full uppercase">
                        {coupons.filter(c => c.status === 'available').length} Disponibles
                    </span>
                    <span className="px-3 py-1 bg-amber-50 text-amber-600 text-[10px] font-bold rounded-full uppercase">
                        {coupons.filter(c => c.status === 'used').length} Utilizados
                    </span>
                    <select
                        value={filterStatus}
                        onChange={e => setFilterStatus(e.target.value)}
                        className="ml-4 text-[10px] font-bold uppercase p-1 border border-slate-200 rounded outline-none"
                    >
                        <option value="all">Todos</option>
                        <option value="available">Disponibles</option>
                        <option value="used">Utilizados</option>
                    </select>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                            <th className="p-5">Código</th>
                            <th className="p-5">Cliente</th>
                            <th className="p-5">Pack</th>
                            <th className="p-5">Estado</th>
                            <th className="p-5">Fecha Creación</th>
                            <th className="p-5">Expiración</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {(filteredData as Coupon[]).map(c => {
                            const u = users.find(u => u.id === c.user_id);
                            const p = packs.find(pk => pk.id === c.pack_id);
                            return (
                                <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-5 font-mono font-bold text-indigo-600">{c.code}</td>
                                    <td className="p-5">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-900">{u?.email}</span>
                                            <span className="text-[10px] text-slate-400 font-bold">{u?.phone}</span>
                                        </div>
                                    </td>
                                    <td className="p-5">
                                        <span className="text-xs font-medium text-slate-600">{p?.name}</span>
                                    </td>
                                    <td className="p-5">
                                        <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest ${c.status === 'used' ? 'bg-amber-100 text-amber-700' :
                                            c.status === 'available' ? 'bg-emerald-100 text-emerald-700' :
                                                'bg-rose-100 text-rose-700'
                                            }`}>
                                            {c.status === 'used' ? 'UTILIZADO' : c.status === 'available' ? 'DISPONIBLE' : 'EXPIRADO'}
                                        </span>
                                    </td>
                                    <td className="p-5 text-slate-400 text-xs">{new Date(c.created_at).toLocaleDateString()}</td>
                                    <td className="p-5 text-slate-400 text-xs">{new Date(c.expires_at).toLocaleDateString()}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {filteredData.length === 0 && (
                    <div className="p-20 text-center flex flex-col items-center gap-3">
                        <i className="fas fa-ticket-alt text-slate-200 text-4xl"></i>
                        <p className="text-slate-400 font-bold text-sm">No se encontraron cupones.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

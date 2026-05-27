
import React from 'react';
import { User, Coupon, Payment } from '../../../types';


interface ClientesViewProps {
    filteredData: any[];
    coupons: Coupon[];
    payments: Payment[];
    setActiveTab: (tab: any) => void;
    setSearchQuery: (query: string) => void;
    onEditUser: (user: User) => void;
    onDeleteUser: (id: string) => void;
    onAddUser: () => void;
}

export const ClientesView: React.FC<ClientesViewProps> = ({
    filteredData, coupons, payments, setActiveTab, setSearchQuery,
    onEditUser, onDeleteUser, onAddUser
}) => {
    return (
        <div className="space-y-4 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">Gestión de Usuarios</h2>
                    <p className="text-xs text-slate-500 font-medium">Administra accesos, roles y estados de cuenta.</p>
                </div>
                <button
                    onClick={onAddUser}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-100"
                >
                    <i className="fas fa-plus"></i>
                    AGREGAR USUARIO
                </button>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                                <th className="p-5">Usuario / Rol</th>
                                <th className="p-5">Contacto</th>
                                <th className="p-5 text-center">Estado</th>
                                <th className="p-5 text-center">Cupones</th>
                                <th className="p-5 text-center">Inversión</th>
                                <th className="p-5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {(filteredData as User[]).map(u => {
                                const uCoupons = coupons.filter(c => c.user_id === u.id);
                                const uPayments = payments.filter(p => p.user_id === u.id);
                                const totalSpent = uPayments.reduce((acc, p) => acc + p.amount, 0);
                                return (
                                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="p-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-xs shadow-inner">
                                                    {u.email.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-900">{u.name || u.email.split('@')[0]}</span>
                                                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{u.role}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-5">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-slate-600">{u.email}</span>
                                                <span className="text-[10px] font-mono text-slate-400">{u.phone}</span>
                                            </div>
                                        </td>
                                        <td className="p-5 text-center">
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${u.status === 'active' ? 'bg-emerald-50 text-emerald-600' :
                                                    u.status === 'suspended' ? 'bg-rose-50 text-rose-600' :
                                                        'bg-amber-50 text-amber-600'
                                                }`}>
                                                {u.status || 'active'}
                                            </span>
                                        </td>
                                        <td className="p-5 text-center">
                                            <button
                                                onClick={() => { setActiveTab('cupones'); setSearchQuery(u.email); }}
                                                className="inline-flex gap-2 group"
                                            >
                                                <span className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-bold text-[10px] group-hover:bg-indigo-600 group-hover:text-white transition-colors">{uCoupons.filter(c => c.status === 'available').length} DISP</span>
                                                <span className="text-slate-300 font-bold text-[10px] group-hover:text-slate-600 transition-colors">{uCoupons.length} TOT</span>
                                            </button>
                                        </td>
                                        <td className="p-5 text-center font-black text-slate-900">{totalSpent}€</td>
                                        <td className="p-5">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => onEditUser(u)}
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-indigo-600 transition-all"
                                                    title="Editar Usuario"
                                                >
                                                    <i className="fas fa-edit text-xs"></i>
                                                </button>
                                                <button
                                                    onClick={() => onDeleteUser(u.id)}
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all"
                                                    title="Eliminar Usuario"
                                                >
                                                    <i className="fas fa-trash text-xs"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

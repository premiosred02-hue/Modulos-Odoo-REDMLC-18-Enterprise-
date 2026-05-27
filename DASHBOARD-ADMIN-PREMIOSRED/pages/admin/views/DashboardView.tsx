
import React from 'react';
import { User, Payment, GraphicMaterial } from '../../../types';

interface DashboardViewProps {
    totalSales: number;
    users: User[];
    totalScans: number;
    qrConversion: string;
    payments: Payment[];
    materialHistory: GraphicMaterial[];
    setActiveTab: (tab: any) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
    totalSales,
    users,
    totalScans,
    qrConversion,
    payments,
    materialHistory,
    setActiveTab
}) => {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {[
                    { label: 'Ventas Totales', value: `${totalSales}€`, trend: '+12.5%', color: 'text-emerald-600' },
                    { label: 'Leads Cualificados', value: users.length, trend: '+4.2%', color: 'text-indigo-600' },
                    { label: 'Escaneos QR', value: totalScans, trend: '+28%', color: 'text-amber-600' },
                    { label: 'Conversión QR', value: `${qrConversion}%`, trend: '+1.5%', color: 'text-rose-600' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-5 md:p-6 rounded-xl border border-slate-200 shadow-sm">
                        <p className="text-[10px] md:text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{stat.label}</p>
                        <div className="flex items-end justify-between">
                            <span className="text-2xl md:text-3xl font-bold">{stat.value}</span>
                            <span className={`text-[10px] md:text-xs font-bold px-2 py-1 rounded-full bg-slate-50 ${stat.color}`}>{stat.trend}</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-bold">Ventas Recientes</h3>
                        <button onClick={() => setActiveTab('ventas')} className="text-xs font-bold text-indigo-600 hover:underline">Ver todas</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 font-semibold">
                                    <th className="p-4">Usuario</th>
                                    <th className="p-4">Importe</th>
                                    <th className="p-4">Fecha</th>
                                    <th className="p-4">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {payments.slice().reverse().slice(0, 5).map(p => (
                                    <tr key={p.id} className="hover:bg-slate-50/50">
                                        <td className="p-4 font-medium">{users.find(u => u.id === p.user_id)?.email}</td>
                                        <td className="p-4 font-bold text-slate-900">{p.amount}€</td>
                                        <td className="p-4 text-slate-500">{new Date(p.created_at).toLocaleDateString()}</td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase tracking-wider">Completado</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col">
                    <h3 className="font-bold mb-6">Ubicaciones Top</h3>
                    <div className="space-y-6 flex-grow">
                        {materialHistory.slice(0, 5).sort((a, b) => (b.scan_count || 0) - (a.scan_count || 0)).map((m, i) => (
                            <div key={i} className="flex flex-col gap-2">
                                <div className="flex justify-between text-xs font-bold">
                                    <span>{m.zone_name}</span>
                                    <span className="text-slate-400">{m.scan_count} scans</span>
                                </div>
                                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${Math.min(100, (m.scan_count || 0) / (totalScans || 1) * 100)}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

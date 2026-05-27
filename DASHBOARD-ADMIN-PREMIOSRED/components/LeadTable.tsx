
import React, { useState } from 'react';
import { LeadRecord } from '../types';

interface LeadTableProps {
    records: LeadRecord[];
    onShowQR: (record: LeadRecord) => void;
    onEdit: (record: LeadRecord) => void;
    onDelete: (id: number) => void;
    onResetScans: (id: number) => void;
    onChangeStatus: (id: number, status: string) => void;
    onRegenerateId: (record: LeadRecord) => void;
}

export const LeadTable: React.FC<LeadTableProps> = ({
    records, onShowQR, onEdit, onDelete, onResetScans, onChangeStatus, onRegenerateId
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [expandedId, setExpandedId] = useState<number | null>(null);

    const filteredRecords = records.filter(record => {
        const matchesSearch = (record.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (record.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (record.zone || '').toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
                <div className="relative flex-grow max-w-md w-full">
                    <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
                    <input
                        type="text"
                        placeholder="Buscar por nombre, email o zona..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-medium text-sm"
                    />
                </div>
                <div className="flex gap-4 w-full md:w-auto">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="flex-grow md:flex-none px-4 py-3 bg-white border border-slate-200 rounded-lg font-bold text-xs uppercase tracking-widest appearance-none bg-[url('https://cdn0.iconfinder.com/data/icons/font-awesome-solid-vol-1/512/chevron-down-512.png')] bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10"
                    >
                        <option value="all">TODOS LOS ESTADOS</option>
                        <option value="Active">ACTIVOS</option>
                        <option value="Pending">PENDIENTES</option>
                        <option value="Inactive">INACTIVOS</option>
                    </select>
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Empresa / Org</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Zona</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Token Seguro</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Estado</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] text-center">Escaneos</th>
                            <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredRecords.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-20 text-center">
                                    <i className="fas fa-folder-open text-4xl text-slate-200 mb-4 block"></i>
                                    <p className="text-slate-400 font-black uppercase text-xs">No se encontraron registros</p>
                                </td>
                            </tr>
                        ) : (
                            filteredRecords.map(record => (
                                <React.Fragment key={record.id}>
                                    <tr className={`hover:bg-slate-50/50 transition-colors ${expandedId === record.id ? 'bg-indigo-50/30' : ''}`}>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => setExpandedId(expandedId === record.id ? null : record.id)}
                                                    className="w-6 h-6 flex items-center justify-center text-slate-400 hover:text-indigo-600 transition"
                                                >
                                                    <i className={`fas fa-chevron-${expandedId === record.id ? 'down' : 'right'} text-[10px]`}></i>
                                                </button>
                                                <div>
                                                    <p className="font-bold text-slate-900 leading-none mb-1">{record.name}</p>
                                                    <p className="text-[10px] text-slate-400 font-medium">{record.email || 'Sin email'}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-[10px] font-black uppercase">
                                                {record.zone || 'GLOBAL'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-mono text-[9px] text-slate-400">
                                            {record.encrypted_id.substring(0, 16)}...
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${record.status === 'Active' ? 'bg-green-100 text-green-700' :
                                                record.status === 'Pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {record.status === 'Active' ? 'ACTIVO' : record.status === 'Pending' ? 'PENDIENTE' : 'INACTIVO'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="font-black text-slate-900 bg-slate-100 px-3 py-1 rounded-lg text-xs">
                                                {record.scan_count || 0}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => onShowQR(record)}
                                                    className="w-10 h-10 bg-indigo-600 text-white rounded-lg flex items-center justify-center hover:bg-black transition shadow-sm"
                                                    title="Ver QR"
                                                >
                                                    <i className="fas fa-qrcode"></i>
                                                </button>
                                                <button
                                                    onClick={() => onEdit(record)}
                                                    className="w-10 h-10 bg-white border border-slate-200 text-slate-600 rounded-lg flex items-center justify-center hover:bg-slate-900 hover:text-white transition shadow-sm"
                                                    title="Editar"
                                                >
                                                    <i className="fas fa-edit"></i>
                                                </button>
                                                <button
                                                    onClick={() => { if (confirm('¿Eliminar registro?')) onDelete(record.id) }}
                                                    className="w-10 h-10 bg-white border border-slate-200 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-600 hover:text-white transition shadow-sm"
                                                    title="Eliminar"
                                                >
                                                    <i className="fas fa-trash-alt"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                    {expandedId === record.id && (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-4 bg-slate-50/50 border-b border-slate-100">
                                                <div className="bg-white border border-slate-200 p-6 rounded-xl shadow-inner text-center">
                                                    <div className="flex items-center justify-center gap-4 mb-4">
                                                        <button
                                                            onClick={() => onResetScans(record.id)}
                                                            className="text-[10px] font-black uppercase text-indigo-600 hover:text-black transition"
                                                        >
                                                            <i className="fas fa-undo-alt mr-2"></i> Reiniciar Contador
                                                        </button>
                                                        <button
                                                            onClick={() => onRegenerateId(record)}
                                                            className="text-[10px] font-black uppercase text-red-600 hover:text-black transition"
                                                        >
                                                            <i className="fas fa-shield-alt mr-2"></i> Regenerar SHA-256
                                                        </button>
                                                    </div>

                                                    {record.scans && (record.scans as any[]).length > 0 ? (
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                                            {(record.scans as any[]).slice(0, 6).map((scan, idx) => (
                                                                <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex items-center justify-between group hover:border-indigo-200 transition-colors">
                                                                    <div className="text-left">
                                                                        <div className="flex items-center gap-2 mb-1">
                                                                            <p className="text-[9px] font-black text-slate-900 uppercase">{new Date(scan.timestamp).toLocaleString()}</p>
                                                                            {scan.country && (
                                                                                <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded text-[7px] font-black uppercase ring-1 ring-indigo-200">
                                                                                    {scan.country}
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                        <p className="text-[8px] text-slate-400 font-bold uppercase truncate max-w-[150px]">{scan.userAgent || 'N/A'}</p>
                                                                    </div>
                                                                    <i className="fas fa-location-dot text-indigo-300 group-hover:text-indigo-500 transition-colors"></i>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase">Sin historial de escaneos detallado</p>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-center pt-4">
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                    Seguimiento de Leads QR v2.0 • Prototipo Activo
                </p>
            </div>
        </div>
    );
};

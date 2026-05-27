
import React, { useState, useEffect } from 'react';
import { AuditLog } from '../../../types';
import { supabaseService } from '../../../services/supabaseService';

export const AuditView: React.FC = () => {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterUser, setFilterUser] = useState('');
    const [filterAction, setFilterAction] = useState('ALL');

    useEffect(() => {
        loadLogs();
    }, []);

    const loadLogs = async () => {
        setLoading(true);
        const data = await supabaseService.getAuditLogs();
        setLogs(data);
        setLoading(false);
    };

    const filteredLogs = logs.filter(log => {
        const matchesUser = filterUser ? (log.user_email || '').toLowerCase().includes(filterUser.toLowerCase()) : true;
        const matchesAction = filterAction !== 'ALL' ? log.action.includes(filterAction) : true;
        return matchesUser && matchesAction;
    });

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'CRITICAL': return 'bg-rose-100 text-rose-700 border-rose-200';
            case 'WARN': return 'bg-amber-50 text-amber-700 border-amber-200';
            case 'INFO': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            default: return 'bg-slate-50 text-slate-600 border-slate-200';
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div>
                    <h2 className="text-xl font-bold flex items-center gap-3">
                        <i className="fas fa-shield-halved text-indigo-600"></i> Auditoría de Seguridad
                    </h2>
                    <p className="text-slate-500 text-xs mt-1">Historial completo de accesos y modificaciones del sistema.</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={loadLogs} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
                        <i className="fas fa-sync-alt"></i>
                    </button>
                    <div className="relative">
                        <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
                        <input
                            type="text"
                            placeholder="Buscar por usuario..."
                            value={filterUser}
                            onChange={(e) => setFilterUser(e.target.value)}
                            className="pl-9 pr-4 py-2 bg-slate-50 border-0 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 w-64"
                        />
                    </div>
                    <select
                        value={filterAction}
                        onChange={(e) => setFilterAction(e.target.value)}
                        className="px-4 py-2 bg-slate-50 border-0 rounded-lg text-sm font-bold text-slate-600 cursor-pointer hover:bg-slate-100 focus:ring-2 focus:ring-indigo-500/20"
                    >
                        <option value="ALL">Todas las Acciones</option>
                        <option value="LOGIN">Accesos (Login)</option>
                        <option value="UPDATE">Modificaciones (Update)</option>
                        <option value="DELETE">Eliminaciones (Delete)</option>
                        <option value="AUTH">Sesión</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                                <th className="p-4 w-48">Fecha / Hora</th>
                                <th className="p-4 w-32">Severidad</th>
                                <th className="p-4 w-64">Usuario / Email</th>
                                <th className="p-4 w-48">Acción</th>
                                <th className="p-4 w-32">Entidad</th>
                                <th className="p-4">Detalles Técnicos</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="p-12 text-center text-slate-400">
                                        <i className="fas fa-circle-notch fa-spin text-2xl mb-2"></i>
                                        <p>Cargando registros de auditoría...</p>
                                    </td>
                                </tr>
                            ) : filteredLogs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-12 text-center text-slate-400 italic">
                                        No se encontraron registros que coincidan con los filtros.
                                    </td>
                                </tr>
                            ) : (
                                filteredLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50 transition-colors font-medium">
                                        <td className="p-4 text-slate-500 font-mono text-xs">
                                            {new Date(log.created_at).toLocaleString()}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded text-[10px] font-black uppercase border ${getSeverityColor(log.severity)}`}>
                                                {log.severity}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-slate-400 text-xs">
                                                    <i className="fas fa-user"></i>
                                                </div>
                                                <span className="text-slate-700 font-bold text-xs truncate max-w-[200px]" title={log.user_email}>
                                                    {log.user_email || 'Desconocido'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4 font-mono text-xs font-bold text-slate-600">
                                            {log.action}
                                        </td>
                                        <td className="p-4 text-xs text-slate-500">
                                            {log.entity_type} <span className="text-slate-300">#{log.entity_id?.substring(0, 6)}</span>
                                        </td>
                                        <td className="p-4">
                                            <details className="group">
                                                <summary className="cursor-pointer text-xs text-indigo-600 hover:text-indigo-800 font-bold select-none list-none flex items-center gap-1">
                                                    <span className="group-open:hidden"><i className="fas fa-chevron-right"></i> Ver JSON</span>
                                                    <span className="hidden group-open:inline"><i className="fas fa-chevron-down"></i> Ocultar</span>
                                                </summary>
                                                <pre className="mt-2 text-[10px] bg-slate-900 text-emerald-400 p-2 rounded overflow-x-auto max-w-sm">
                                                    {JSON.stringify(log.details, null, 2)}
                                                </pre>
                                            </details>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-400 text-right">
                    Mostrando últimos {filteredLogs.length} eventos de seguridad.
                </div>
            </div>
        </div>
    );
};

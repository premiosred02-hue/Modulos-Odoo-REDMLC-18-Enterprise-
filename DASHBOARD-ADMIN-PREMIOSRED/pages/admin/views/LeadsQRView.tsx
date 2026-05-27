
import React from 'react';
import { LeadRecord } from '../../../types';
import { LeadTable } from '../../../components/LeadTable';

interface LeadsQRViewProps {
    leadRecords: LeadRecord[];
    setIsAddingLead: (val: boolean) => void;
    setSelectedLeadForQR: (record: LeadRecord) => void;
    setEditingLead: (record: LeadRecord) => void;
    handleDeleteLead: (id: number) => void;
    handleResetScans: (id: number) => void;
    handleRegenerateId: (record: LeadRecord) => void;
    handleSaveLead: (data: Partial<LeadRecord>) => void;
}

export const LeadsQRView: React.FC<LeadsQRViewProps> = ({
    leadRecords,
    setIsAddingLead,
    setSelectedLeadForQR,
    setEditingLead,
    handleDeleteLead,
    handleResetScans,
    handleRegenerateId,
    handleSaveLead
}) => {
    return (
        <div className="animate-in fade-in duration-500 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="font-bold text-lg">Seguimiento de Leads QR</h3>
                    <p className="text-xs text-slate-500">Gestión de accesos seguros y captación de clientes.</p>
                </div>
                <button
                    onClick={() => setIsAddingLead(true)}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-slate-900 transition flex items-center gap-2"
                >
                    <i className="fas fa-plus"></i> Nuevo Registro
                </button>
            </div>

            <LeadTable
                records={leadRecords}
                onShowQR={setSelectedLeadForQR}
                onEdit={setEditingLead}
                onDelete={handleDeleteLead}
                onResetScans={handleResetScans}
                onChangeStatus={(id, status) => {
                    const r = leadRecords.find(x => x.id === id);
                    if (r) handleSaveLead({ ...r, status });
                }}
                onRegenerateId={handleRegenerateId}
            />
        </div>
    );
};

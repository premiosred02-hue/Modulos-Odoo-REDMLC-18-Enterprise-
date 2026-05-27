
import React, { useEffect, useState } from 'react';
import { LeadRecord } from '../types';
import QRCode from 'qrcode';

interface LeadQRModalProps {
    record: LeadRecord | null;
    onClose: () => void;
}

export const LeadQRModal: React.FC<LeadQRModalProps> = ({ record, onClose }) => {
    const [qrDataUrl, setQrDataUrl] = useState<string>('');
    const [copied, setCopied] = useState(false);

    const getFullUrl = () => {
        if (!record) return '';
        const baseUrl = window.location.origin;

        // Robust check for properties (Snake Case vs Camel Case)
        // Explicitly casting to any to check both possibilities
        const r = record as any;
        const safeId = r.encrypted_id || r.encryptedId;
        const safeType = r.portal_type || r.portalType;
        const safeLabel = r.custom_label || r.customLabel;

        if (!safeId) {
            console.error("Critical: QR Record missing Encrypted ID", record);
            return `${baseUrl}/#/verify/ERROR_MISSING_ID`;
        }

        const url = `${baseUrl}/#/verify/${safeId}`;
        const params = new URLSearchParams();
        if (safeType) params.append('type', safeType);
        if (safeLabel) params.append('label', safeLabel);
        return params.toString() ? `${url}?${params.toString()}` : url;
    };

    const qrUrl = getFullUrl();

    useEffect(() => {
        if (record) {
            QRCode.toDataURL(qrUrl, {
                width: 1000,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#ffffff'
                },
                errorCorrectionLevel: 'H'
            }).then(setQrDataUrl).catch(console.error);
        }
    }, [record, qrUrl]);

    if (!record) return null;

    const handleCopy = () => {
        navigator.clipboard.writeText(qrUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        const link = document.createElement('a');
        link.download = `QR-${record.name.replace(/\s+/g, '_')}.png`;
        link.href = qrDataUrl;
        link.click();
    };

    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm">
            <div className="bg-white w-full max-w-sm shadow-2xl border-t-8 border-indigo-600 rounded-sm overflow-hidden flex flex-col relative">
                <div className="p-8 text-center">
                    <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 transition">
                        <i className="fas fa-times"></i>
                    </button>

                    <h3 className="text-xl font-black uppercase italic text-slate-900 tracking-tighter mb-1">Código QR Seguro</h3>
                    <p className="text-slate-500 font-bold text-[10px] uppercase mb-8">Identificador para: {record.name}</p>

                    <div className="bg-white border-2 border-slate-100 p-6 inline-block rounded-xl shadow-inner mb-8">
                        {qrDataUrl ? (
                            <img src={qrDataUrl} className="w-48 h-48 mx-auto" alt="QR Code" />
                        ) : (
                            <div className="w-48 h-48 flex items-center justify-center bg-slate-50">
                                <i className="fas fa-circle-notch animate-spin text-indigo-600 text-2xl"></i>
                            </div>
                        )}
                    </div>

                    <div className="space-y-4">
                        <div className="flex gap-3">
                            <button
                                onClick={handleDownload}
                                className="flex-1 py-3 bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest hover:bg-indigo-600 transition flex items-center justify-center gap-2"
                            >
                                <i className="fas fa-download text-xs"></i> DESCARGAR PNG
                            </button>
                            <button
                                onClick={() => window.print()}
                                className="flex-1 py-3 bg-slate-100 text-slate-900 font-black uppercase text-[10px] tracking-widest hover:bg-slate-200 transition flex items-center justify-center gap-2"
                            >
                                <i className="fas fa-print text-xs"></i> IMPRIMIR
                            </button>
                        </div>

                        <div className="bg-slate-50 p-4 border-2 border-slate-100 rounded-sm text-left relative group">
                            <p className="text-[8px] font-black uppercase text-slate-400 mb-1">URL de Destino</p>
                            <code className="text-[9px] text-slate-600 font-mono break-all line-clamp-2 block pr-8">
                                {qrUrl}
                            </code>
                            <button
                                onClick={handleCopy}
                                className={`absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center transition ${copied ? 'bg-green-500 text-white' : 'bg-white border border-slate-200 text-slate-400 hover:text-slate-900'}`}
                            >
                                <i className={`fas ${copied ? 'fa-check' : 'fa-copy'} text-xs`}></i>
                            </button>
                        </div>

                        <div className="bg-slate-50 p-4 border-2 border-slate-100 rounded-sm text-left">
                            <p className="text-[8px] font-black uppercase text-slate-400 mb-1">Token Seguro (SHA-256)</p>
                            <code className="text-[9px] text-indigo-600 font-mono break-all block">
                                {(record as any).encrypted_id || (record as any).encryptedId || 'ERROR-MISSING-ID'}
                            </code>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

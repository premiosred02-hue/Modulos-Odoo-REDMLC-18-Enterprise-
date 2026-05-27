
import React from 'react';
import { Payment, ExtendedPack, User } from '../../types';

interface PurchaseInvoiceModalProps {
    payment: Payment;
    pack: ExtendedPack | undefined;
    user: User;
    onClose: () => void;
}

export const PurchaseInvoiceModal: React.FC<PurchaseInvoiceModalProps> = ({ payment, pack, user, onClose }) => {

    const handlePrint = () => {
        window.print();
    };

    if (!pack) return null;

    // A4 dimensions roughly 210mm x 297mm
    // Tailwind classes for screen: w-full max-w-3xl aspect-[210/297]

    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-300 overflow-y-auto">
            <div className="relative w-full max-w-4xl bg-white shadow-2xl rounded-xl overflow-hidden flex flex-col max-h-[90vh]">

                {/* Modal Header (No Print) */}
                <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0 print:hidden">
                    <h3 className="font-bold uppercase tracking-widest text-sm">Vista Previa de Factura</h3>
                    <div className="flex gap-2">
                        <button
                            onClick={handlePrint}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-2"
                        >
                            <i className="fas fa-print"></i> Imprimir / Guardar PDF
                        </button>
                        <button
                            onClick={onClose}
                            className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded text-xs font-black uppercase tracking-widest transition-colors"
                        >
                            Cerrar
                        </button>
                    </div>
                </div>

                {/* Scrollable Content Area */}
                <div className="overflow-y-auto p-8 bg-slate-100 flex justify-center grow print:p-0 print:overflow-visible">

                    {/* INVOICE PAPER (Print Target) */}
                    <div
                        id="printable-poster"
                        className="bg-white shadow-lg p-16 w-full max-w-2xl min-h-[800px] text-slate-900 print:shadow-none print:w-full print:max-w-none print:min-h-0"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                    >
                        {/* Header */}
                        <div className="flex justify-between items-start mb-16 border-b-2 border-slate-900 pb-8">
                            <div>
                                <h1 className="text-4xl font-black uppercase tracking-tighter italic text-slate-900 leading-none mb-2">FACTURA</h1>
                                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Comprobante de Pago</p>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl font-black text-slate-900 uppercase tracking-tighter mb-1">PREMIOS RED</div>
                                <p className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">Red Global S.L.</p>
                                <p className="text-[10px] font-medium text-slate-500">info@premiosred.com</p>
                            </div>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-12 mb-16">
                            <div>
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-100 pb-2">Cliente</h4>
                                <p className="font-bold text-lg text-slate-900">{user.name || 'Cliente Registrado'}</p>
                                <p className="text-sm text-slate-600">{user.email}</p>
                                <p className="text-sm text-slate-600 mt-1">{user.city || 'Ubicación no especificada'}</p>
                            </div>
                            <div className="text-right">
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-100 pb-2">Detalles</h4>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-xs font-bold text-slate-500 uppercase">Nº Factura:</span>
                                        <span className="text-sm font-mono font-bold text-slate-900"> INV-{payment.id.slice(0, 8).toUpperCase()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs font-bold text-slate-500 uppercase">Fecha:</span>
                                        <span className="text-sm font-bold text-slate-900"> {new Date(payment.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-xs font-bold text-slate-500 uppercase">Estado:</span>
                                        <span className="text-xs font-black bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded uppercase tracking-widest">PAGADO</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Items Table */}
                        <div className="mb-12">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b-2 border-slate-900 text-left">
                                        <th className="py-3 text-[10px] font-black uppercase tracking-widest text-slate-900 w-2/3">Concepto / Pack</th>
                                        <th className="py-3 text-[10px] font-black uppercase tracking-widest text-slate-900 text-right">Importe</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    <tr>
                                        <td className="py-6">
                                            <p className="font-bold text-lg text-slate-900">{pack.name}</p>
                                            <p className="text-xs text-slate-500 mt-1">{pack.brand ? `Marca: ${pack.brand}` : 'Pack Promocional Generado'}</p>
                                        </td>
                                        <td className="py-6 text-right font-bold text-lg text-slate-900">
                                            {pack.price.toFixed(2)} €
                                        </td>
                                    </tr>
                                    {/* Donation Line Item */}
                                    <tr>
                                        <td className="py-4">
                                            <p className="font-bold text-sm text-slate-700">Donación Solidaria (Incluida)</p>
                                            <p className="text-[10px] text-slate-400 mt-0.5">2% destinado a causa benéfica seleccionada</p>
                                        </td>
                                        <td className="py-4 text-right font-mono text-sm text-emerald-600">
                                            - Included -
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Totals */}
                        <div className="flex justify-end border-t-2 border-slate-900 pt-8 mb-16">
                            <div className="w-1/2">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-bold text-slate-500 uppercase">Subtotal</span>
                                    <span className="text-sm font-bold text-slate-900">{(pack.price / 1.21).toFixed(2)} €</span>
                                </div>
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-xs font-bold text-slate-500 uppercase">IVA (21%)</span>
                                    <span className="text-sm font-bold text-slate-900">{(pack.price - (pack.price / 1.21)).toFixed(2)} €</span>
                                </div>
                                <div className="flex justify-between items-center border-t border-slate-200 pt-4">
                                    <span className="text-sm font-black text-slate-900 uppercase tracking-widest">Total Pagado</span>
                                    <span className="text-3xl font-black text-slate-900">{pack.price.toFixed(2)} €</span>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="text-center border-t border-slate-100 pt-8">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Premios Red Global S.L.</p>
                            <p className="text-[9px] text-slate-400 max-w-md mx-auto leading-relaxed">
                                Este documento sirve como comprobante de la transacción realizada en nuestra plataforma.
                                Para cualquier consulta, por favor contacte con soporte indicando el número de factura.
                            </p>
                            <div className="mt-8">
                                <i className="fas fa-barcode text-6xl text-slate-200"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

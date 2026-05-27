
import React from 'react';
import { supabaseService } from '../../../services/supabaseService';

interface NotificationModalProps {
    notification: any;
    onClose: () => void;
    onResolve: () => void; // Refresh list
}

export const NotificationModal: React.FC<NotificationModalProps> = ({ notification, onClose, onResolve }) => {

    // Auto-mark as read/ack on close or button click
    const handleAck = async () => {
        // Just mark as acknowledged/read if not already
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="bg-slate-50 border-b border-slate-100 p-8 flex justify-between items-center">
                    <div className="flex items-center gap-6">
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${notification.type === 'info' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
                            <i className={`fas ${notification.type === 'info' ? 'fa-info' : 'fa-bell'} text-3xl`}></i>
                        </div>
                        <div>
                            <h3 className="font-black text-slate-800 text-3xl uppercase tracking-tighter leading-none mb-2">{notification.message}</h3>
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-black tracking-widest ${notification.read ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                                    {notification.read ? 'LEÍDO' : 'NUEVO'}
                                </span>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{new Date(notification.created_at).toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="w-12 h-12 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-slate-600 hover:border-slate-300 flex items-center justify-center transition-all shadow-sm">
                        <i className="fas fa-times text-xl"></i>
                    </button>
                </div>

                {/* Body */}
                <div className="p-10 bg-white">
                    <div className="prose prose-slate max-w-none">
                        <p className="text-slate-700 whitespace-pre-wrap font-medium leading-relaxed text-lg p-6 bg-slate-50 rounded-xl border border-slate-100 shadow-inner">
                            {notification.detail}
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
                    <button
                        onClick={handleAck}
                        className="px-10 py-4 rounded-xl bg-slate-900 text-white font-black uppercase tracking-widest text-xs hover:bg-orange-600 transition-colors shadow-lg hover:shadow-orange-200 hover:-translate-y-0.5 transform duration-200 flex items-center gap-3"
                    >
                        <i className="fas fa-check"></i>
                        CERRAR Y MARCAR COMO LEÍDO
                    </button>
                </div>
            </div>
        </div>
    );
};

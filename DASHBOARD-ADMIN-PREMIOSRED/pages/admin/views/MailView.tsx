
import React, { useState } from 'react';
import { Email } from '../../../types';

interface MailViewProps {
    emails: Email[];
    onSendEmail?: (email: Partial<Email>) => void;
}

export const MailView: React.FC<MailViewProps> = ({ emails }) => {
    const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
    const [filter, setFilter] = useState<'all' | 'unread' | 'sent' | 'history'>('all');
    const [activeTag, setActiveTag] = useState<'all' | 'empresa' | 'promotor' | 'cliente'>('all');

    const filteredEmails = emails.filter(email => {
        const matchesTag = activeTag === 'all' || email.category === activeTag;
        if (filter === 'history') return matchesTag; // History shows all
        if (filter === 'unread') return email.status === 'unread' && matchesTag;
        if (filter === 'sent') return email.status === 'sent' && matchesTag;
        return matchesTag;
    });

    const getTagColor = (category: string) => {
        switch (category) {
            case 'empresa': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'promotor': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'cliente': return 'bg-green-100 text-green-700 border-green-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    return (
        <div className="grid lg:grid-cols-[300px,1fr] gap-6 animate-in fade-in duration-500">
            {/* Sidebar / Filters */}
            <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <button className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black uppercase tracking-widest text-[11px] hover:bg-slate-900 transition-all shadow-xl shadow-indigo-100 mb-8 flex items-center justify-center gap-2">
                        <i className="fas fa-plus"></i> Redactar Correo
                    </button>

                    <nav className="space-y-1">
                        {[
                            { id: 'all', icon: 'fa-inbox', label: 'Bandeja de Entrada' },
                            { id: 'unread', icon: 'fa-envelope', label: 'No leídos' },
                            { id: 'sent', icon: 'fa-paper-plane', label: 'Enviados' },
                            { id: 'history', icon: 'fa-clock-rotate-left', label: 'Historial Completo' },
                        ].map(item => (
                            <button
                                key={item.id}
                                onClick={() => setFilter(item.id as any)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${filter === item.id ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}
                            >
                                <i className={`fas ${item.icon} w-5`}></i>
                                {item.label}
                            </button>
                        ))}
                    </nav>

                    <div className="mt-8 pt-8 border-t border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 ml-4">Etiquetas de Cliente</p>
                        <div className="space-y-1">
                            {[
                                { id: 'all', label: 'Todos los contactos', color: 'bg-slate-100' },
                                { id: 'empresa', label: 'Empresas / Socios', color: 'bg-blue-500' },
                                { id: 'promotor', label: 'Promotores', color: 'bg-purple-500' },
                                { id: 'cliente', label: 'Clientes Naturales', color: 'bg-green-500' },
                            ].map(tag => (
                                <button
                                    key={tag.id}
                                    onClick={() => setActiveTag(tag.id as any)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${activeTag === tag.id ? 'bg-slate-50 text-slate-900' : 'text-slate-500 hover:bg-slate-50'}`}
                                >
                                    <span className={`w-2 h-2 rounded-full ${tag.color}`}></span>
                                    {tag.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Email List / Content */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[750px]">
                {!selectedEmail ? (
                    <>
                        <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <h4 className="font-black text-slate-900 uppercase italic tracking-tighter">Bandeja de Correo</h4>
                            <div className="flex gap-2">
                                <div className="relative">
                                    <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[10px]"></i>
                                    <input type="text" placeholder="Buscar correos..." className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500 w-64" />
                                </div>
                            </div>
                        </div>
                        <div className="flex-grow overflow-y-auto divide-y divide-slate-100">
                            {filteredEmails.length > 0 ? filteredEmails.map(email => (
                                <button
                                    key={email.id}
                                    onClick={() => setSelectedEmail(email)}
                                    className={`w-full p-6 text-left hover:bg-slate-50 transition-colors flex gap-6 ${email.status === 'unread' ? 'bg-indigo-50/20' : ''}`}
                                >
                                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold shrink-0">
                                        {email.sender_name.charAt(0)}
                                    </div>
                                    <div className="flex-grow min-w-0">
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="font-black text-slate-900 text-sm uppercase italic tracking-tight">{email.sender_name}</span>
                                            <span className="text-[10px] text-slate-400 font-bold">{new Date(email.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-xs font-bold text-slate-700 mb-2 truncate">{email.subject}</p>
                                        <div className="flex items-center gap-3">
                                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${getTagColor(email.category)}`}>
                                                {email.category}
                                            </span>
                                            <p className="text-[10px] text-slate-400 truncate font-medium">{email.content}</p>
                                        </div>
                                    </div>
                                </button>
                            )) : (
                                <div className="flex flex-col items-center justify-center h-full text-slate-300 py-32">
                                    <i className="fas fa-envelopes-bulk text-6xl mb-4 opacity-20"></i>
                                    <p className="font-black uppercase tracking-widest text-[10px]">No hay mensajes en esta categoría</p>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col h-full bg-white">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <button onClick={() => setSelectedEmail(null)} className="flex items-center gap-2 text-[10px] font-black uppercase text-slate-400 hover:text-indigo-600 transition-colors">
                                <i className="fas fa-arrow-left"></i> Volver a la lista
                            </button>
                            <div className="flex gap-2">
                                <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-400"><i className="fas fa-reply"></i></button>
                                <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-400"><i className="fas fa-trash-alt text-rose-400"></i></button>
                            </div>
                        </div>
                        <div className="p-10 flex-grow overflow-y-auto">
                            <div className="flex justify-between items-start mb-8">
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter mb-2">{selectedEmail.subject}</h3>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${getTagColor(selectedEmail.category)}`}>
                                            {selectedEmail.category}
                                        </span>
                                        <p className="text-[11px] font-bold text-slate-400">
                                            De: <span className="text-slate-900">{selectedEmail.sender_name}</span> &lt;{selectedEmail.sender_email}&gt;
                                        </p>
                                    </div>
                                </div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(selectedEmail.created_at).toLocaleString()}</span>
                            </div>
                            <div className="prose prose-slate max-w-none">
                                <p className="text-slate-600 leading-relaxed font-medium whitespace-pre-wrap">
                                    {selectedEmail.content}
                                </p>
                            </div>
                        </div>
                        <div className="p-8 border-t border-slate-100 bg-white">
                            <div className="flex gap-4">
                                <textarea placeholder="Escribe tu respuesta aquí..." className="flex-grow p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs outline-none focus:border-indigo-500 h-24 ring-0 focus:ring-4 focus:ring-indigo-50 shadow-inner" />
                                <button className="px-8 bg-indigo-600 text-white rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-slate-900 transition-all shadow-xl shadow-indigo-100">
                                    Enviar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

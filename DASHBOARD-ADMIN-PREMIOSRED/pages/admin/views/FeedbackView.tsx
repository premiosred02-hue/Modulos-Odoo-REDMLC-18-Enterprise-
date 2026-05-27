import React, { useState } from 'react';
import { Company, Promoter, LeadRecord } from '../../../types';

interface FeedbackViewProps {
    companies: Company[];
    promoters: Promoter[];
    leadRecords: LeadRecord[];
}

export const FeedbackView: React.FC<FeedbackViewProps> = ({ companies, promoters, leadRecords }) => {
    const [selectedEntity, setSelectedEntity] = useState<string>('admin');
    const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'tools'>('analytics');

    const baseUrl = window.location.origin + '/#/?ref=';
    const referralUrl = `${baseUrl}${selectedEntity}`;

    const htmlSnippet = `
<!-- PremiosRed Referral Widget -->
<div id="premiosred-referral"></div>
<script>
  (function() {
    var script = document.createElement('script');
    script.src = "${referralUrl}&embed=true";
    document.getElementById('premiosred-referral').appendChild(script);
  })();
</script>
  `.trim();

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        alert('Copiado al portapapeles');
    };

    const shareOnWhatsApp = () => {
        const text = encodeURIComponent(`¡Mucha suerte! Participa en los sorteos de PremiosRed y obtén ahorros únicos. Entra aquí: ${referralUrl}`);
        window.open(`https://wa.me/?text=${text}`, '_blank');
    };

    const shareOnFacebook = () => {
        const url = encodeURIComponent(referralUrl);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header & Entity Selector */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Feedback & Sistema de Referidos</h2>
                    <p className="text-slate-500 text-sm font-medium">Gestiona y controla el impacto de tus referidos y aliados.</p>
                </div>
                <div className="flex items-center gap-3">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Ver para:</label>
                    <select
                        value={selectedEntity}
                        onChange={(e) => setSelectedEntity(e.target.value)}
                        className="bg-slate-50 border-none text-sm font-bold rounded-xl px-4 py-2 focus:ring-2 focus:ring-indigo-500 transition-all"
                    >
                        <option value="admin">Administrador Global</option>
                        <optgroup label="Empresas">
                            {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </optgroup>
                        <optgroup label="Promotores">
                            {promoters.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </optgroup>
                    </select>
                </div>
            </div>

            {/* Internal Tabs */}
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
                <button
                    onClick={() => setActiveSubTab('analytics')}
                    className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeSubTab === 'analytics' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Resultados & Control
                </button>
                <button
                    onClick={() => setActiveSubTab('tools')}
                    className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeSubTab === 'tools' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Herramientas de Difusión
                </button>
            </div>

            {activeSubTab === 'analytics' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Stats Cards */}
                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-6">
                        {[
                            { label: 'Clics Totales', value: '1,240', icon: 'fa-mouse-pointer', color: 'text-blue-600', bg: 'bg-blue-50' },
                            { label: 'Conversiones', value: '86', icon: 'fa-user-check', color: 'text-green-600', bg: 'bg-green-50' },
                            { label: 'Tasa de Éxito', value: '6.9%', icon: 'fa-chart-line', color: 'text-indigo-600', bg: 'bg-indigo-50' },
                            { label: 'Ingresos Ref.', value: '€430.00', icon: 'fa-euro-sign', color: 'text-amber-600', bg: 'bg-amber-50' },
                        ].map((stat, i) => (
                            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center`}>
                                        <i className={`fas ${stat.icon}`}></i>
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hoy</span>
                                </div>
                                <h3 className="text-2xl font-black text-slate-900">{stat.value}</h3>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter mt-1">{stat.label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Detailed Table */}
                    <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-6 border-b border-slate-50">
                            <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Control Detallado por Empresa/Promotor</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                        <th className="px-6 py-4">Entidad</th>
                                        <th className="px-6 py-4">Tipo</th>
                                        <th className="px-6 py-4 text-center">Referidos</th>
                                        <th className="px-6 py-4 text-center">Conversiones</th>
                                        <th className="px-6 py-4 text-center">Efectividad</th>
                                        <th className="px-6 py-4 text-right">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {[...companies, ...promoters].map((item, i) => (
                                        <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center font-black text-slate-400 text-xs">
                                                        {item.name.charAt(0)}
                                                    </div>
                                                    <span className="font-bold text-slate-700 text-sm">{item.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-[9px] font-black px-2 py-1 rounded-full uppercase tracking-tighter ${'tax_id' in item ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                                                    {'tax_id' in item ? 'Empresa' : 'Promotor'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center font-bold text-slate-600">{(Math.random() * 500).toFixed(0)}</td>
                                            <td className="px-6 py-4 text-center font-bold text-slate-600">{(Math.random() * 50).toFixed(0)}</td>
                                            <td className="px-6 py-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                        <div className="h-full bg-indigo-500" style={{ width: `${Math.random() * 80 + 20}%` }}></div>
                                                    </div>
                                                    <span className="text-[10px] font-black text-slate-400">{(Math.random() * 20 + 5).toFixed(1)}%</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="w-2 h-2 rounded-full bg-green-500 inline-block mr-2"></span>
                                                <span className="text-[10px] font-black text-slate-400 uppercase">Activo</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {activeSubTab === 'tools' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Share Links */}
                    <div className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
                        <h3 className="text-xl font-black text-slate-900 mb-2">Difusión en Redes Sociales</h3>
                        <p className="text-slate-500 text-sm mb-8">Comparte tu enlace personalizado directamente en tus plataformas.</p>

                        <div className="space-y-4">
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between group">
                                <div className="flex flex-col overflow-hidden mr-4">
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Enlace de Referido</span>
                                    <span className="text-sm font-bold text-slate-600 truncate">{referralUrl}</span>
                                </div>
                                <button
                                    onClick={() => handleCopy(referralUrl)}
                                    className="p-3 bg-white text-slate-400 rounded-xl hover:text-indigo-600 hover:shadow-md transition-all shrink-0"
                                >
                                    <i className="fas fa-copy"></i>
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={shareOnWhatsApp}
                                    className="flex items-center justify-center gap-3 py-4 bg-green-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-green-500/20"
                                >
                                    <i className="fab fa-whatsapp text-lg"></i>
                                    WhatsApp
                                </button>
                                <button
                                    onClick={shareOnFacebook}
                                    className="flex items-center justify-center gap-3 py-4 bg-[#1877F2] text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-blue-500/20"
                                >
                                    <i className="fab fa-facebook-f text-lg"></i>
                                    Facebook
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Web Import Script */}
                    <div className="bg-[#0f172a] p-8 rounded-2xl border border-slate-800 shadow-xl overflow-hidden relative">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <i className="fas fa-code text-8xl text-white"></i>
                        </div>

                        <h3 className="text-xl font-black text-white mb-2 relative z-10">Integración en Sitio Web</h3>
                        <p className="text-slate-400 text-sm mb-8 relative z-10">Copia este fragmento de código HTML para mostrar el afiche de PremiosRed en tu propia web.</p>

                        <div className="bg-slate-900 rounded-xl p-6 font-mono text-[11px] text-indigo-300 leading-relaxed relative group">
                            <pre className="whitespace-pre-wrap">{htmlSnippet}</pre>
                            <button
                                onClick={() => handleCopy(htmlSnippet)}
                                className="absolute top-4 right-4 px-4 py-2 bg-white/10 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity border border-white/10 text-[9px] font-black uppercase tracking-widest"
                            >
                                Copiar Código
                            </button>
                        </div>

                        <div className="mt-8 flex items-center gap-4 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                            <span className="flex items-center gap-2"><i className="fas fa-check-circle text-green-500"></i> Seguimiento Real-time</span>
                            <span className="flex items-center gap-2"><i className="fas fa-check-circle text-green-500"></i> Responsive Design</span>
                        </div>
                    </div>

                    {/* Afiche Preview */}
                    <div className="lg:col-span-2 bg-white p-8 rounded-2xl border border-slate-100 shadow-sm">
                        <h3 className="text-xl font-black text-slate-900 mb-6 font-outfit uppercase tracking-tighter">Vista Previa del Afiche Digital</h3>
                        <div className="max-w-2xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-slate-100 relative group">
                            <div className="aspect-[16/9] bg-slate-900 flex items-center justify-center relative overflow-hidden">
                                {/* Simulated Flyer Content */}
                                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                                <div className="relative text-center p-12">
                                    <div className="bg-orange-500 text-white text-[10px] font-black px-4 py-1 rounded-full mb-6 inline-block">SORTEO ESPECIAL 2026</div>
                                    <h4 className="text-4xl font-extrabold text-white mb-4 tracking-tighter">EL AHORRO QUE CAMBIA VIDAS.</h4>
                                    <p className="text-slate-400 text-sm max-w-sm mx-auto mb-8 font-medium italic">Referencia: {selectedEntity}</p>
                                    <div className="flex justify-center gap-4">
                                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-slate-900">
                                            <i className="fas fa-qrcode text-2xl"></i>
                                        </div>
                                        <div className="text-left">
                                            <p className="text-white font-black text-sm">ESCANEÁ Y PARTICIPÁ</p>
                                            <p className="text-orange-500 text-[10px] font-black uppercase tracking-widest leading-none">PremiosRed.com</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="absolute inset-0 bg-indigo-600/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                <button className="px-8 py-3 bg-white text-indigo-700 rounded-full font-black text-[10px] uppercase tracking-widest shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                    <i className="fas fa-download mr-2"></i> Descargar Imagen
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

import { useState } from 'react';

interface AdminHeaderProps {
    activeTab: string;
    setActiveTab: (tab: any) => void;
    showNotifications: boolean;
    setShowNotifications: (show: boolean) => void;
    notifications: any[];
    loadAllData: () => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    supabaseService: any;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
    activeTab,
    setActiveTab,
    showNotifications,
    setShowNotifications,
    notifications,
    loadAllData,
    searchQuery,
    setSearchQuery,
    supabaseService
}) => {

    const handleNotificationClick = async (n: any) => {
        // 1. Mark as read
        if (!n.read) {
            // Ideally we mark only this one, but for now we rely on the bulk mark or assume it's read on interaction
            // Since we don't have a single read method exposed here, we might just proceed.
            // Let's assume the user wants to go to the section.
        }

        // 2. Determine target tab based on content
        const msg = (n.message || '').toUpperCase();
        let targetTab = 'dashboard';

        if (msg.includes('COMPRA') || msg.includes('PAGO')) targetTab = 'ventas';
        else if (msg.includes('CUPÓN') || msg.includes('CANJE')) targetTab = 'cupones';
        else if (msg.includes('MENSAJE') || msg.includes('CONTACTO')) targetTab = 'correo';
        else if (msg.includes('RESEÑA') || msg.includes('OPINIÓN')) targetTab = 'reseñas';
        else if (msg.includes('LEAD') || msg.includes('SCAN')) targetTab = 'leads_qr';
        else if (msg.includes('EMPRESA')) targetTab = 'empresas';
        else if (msg.includes('PROMOTOR')) targetTab = 'promotores';
        else if (msg.includes('USUARIO') || msg.includes('REGISTRO')) targetTab = 'usuarios';
        else if (msg.includes('DONACIÓN')) targetTab = 'donaciones';

        // 3. Switch Tab & Close Dropdown
        setActiveTab(targetTab);
        setShowNotifications(false);

        // Optional: Trigger a refresh if needed
        // loadAllData(); 
    };

    return (
        <header className={`flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 print:hidden ${activeTab === 'qr' ? 'hidden' : ''}`}>
            <div>
                <h1 className="text-xl md:text-2xl font-bold capitalize">
                    {activeTab === 'qr' ? 'Carteles QR' : activeTab === 'leads_qr' ? 'Seguimiento QR' : activeTab}
                </h1>
                <p className="text-xs md:text-sm text-slate-500">Gestión y análisis de datos en tiempo real.</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
                {['ventas', 'clientes', 'empresas', 'promotores', 'qr', 'leads_qr'].includes(activeTab) && (
                    <div className="relative">
                        <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
                        <input
                            type="text"
                            placeholder="Buscar..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 w-full md:w-64 shadow-sm"
                        />
                    </div>
                )}
                <div className="relative">
                    <button
                        onClick={() => {
                            setShowNotifications(!showNotifications);
                            if (!showNotifications) supabaseService.markNotificationsAsRead().then(() => loadAllData());
                        }}
                        className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-indigo-600 transition shadow-sm relative"
                    >
                        <i className="fas fa-bell"></i>
                        {notifications.some(n => !n.read) && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
                        )}
                    </button>

                    {showNotifications && (
                        <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">Notificaciones Recientes</span>
                                <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-600"><i className="fas fa-times text-xs"></i></button>
                            </div>
                            <div className="max-h-[400px] overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-8 text-center text-slate-400 text-xs italic">No hay notificaciones nuevas.</div>
                                ) : (
                                    <div className="divide-y divide-slate-50">
                                        {notifications.map(n => (
                                            <div
                                                key={n.id}
                                                onClick={() => handleNotificationClick(n)}
                                                className={`p-4 hover:bg-slate-50 transition-colors cursor-pointer group ${!n.read ? 'bg-indigo-50/40 border-l-4 border-indigo-500' : 'border-l-4 border-transparent'}`}
                                            >
                                                <div className="flex justify-between items-start mb-1">
                                                    <p className={`text-xs ${!n.read ? 'font-black text-slate-900' : 'font-bold text-slate-700 group-hover:text-indigo-600 transition-colors'}`}>{n.message}</p>
                                                    {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>}
                                                </div>
                                                <p className="text-[10px] text-slate-500 line-clamp-2 leading-relaxed">{n.detail}</p>
                                                <p className="text-[9px] text-slate-300 mt-2 font-mono uppercase tracking-wider">{new Date(n.created_at).toLocaleString()}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="p-2 border-t border-slate-100 bg-slate-50 text-center">
                                <button onClick={() => setShowNotifications(false)} className="text-[10px] font-bold text-indigo-600 hover:underline uppercase tracking-wide">Cerrar Panel</button>
                            </div>
                        </div>
                    )}
                </div>

                <button onClick={loadAllData} className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-indigo-600 transition shadow-sm">
                    <i className="fas fa-arrows-rotate"></i>
                </button>
            </div>
        </header>
    );
};

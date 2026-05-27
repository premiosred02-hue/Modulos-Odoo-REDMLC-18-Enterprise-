
import React from 'react';

interface SidebarItem {
    id: string;
    icon: string;
    label: string;
}

interface AdminSidebarProps {
    activeTab: string;
    setActiveTab: (tab: any) => void;
    isMobileMenuOpen: boolean;
    setIsMobileMenuOpen: (open: boolean) => void;
    handleLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
    activeTab,
    setActiveTab,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    handleLogout
}) => {
    const menuItems: SidebarItem[] = [
        { id: 'dashboard', icon: 'fa-chart-pie', label: 'Dashboard' },
        { id: 'portal', icon: 'fa-window-maximize', label: 'Portal' },
        { id: 'ventas', icon: 'fa-shopping-bag', label: 'Ventas' },
        { id: 'correo', icon: 'fa-envelope', label: 'Correo' },
        { id: 'reseñas', icon: 'fa-star', label: 'Reseñas' },
        { id: 'donaciones', icon: 'fa-heart', label: 'Donaciones' },
        { id: 'feedback', icon: 'fa-comments', label: 'Feedback' },
        { id: 'usuarios', icon: 'fa-user-group', label: 'Usuarios' },
        { id: 'seguridad', icon: 'fa-shield-halved', label: 'Seguridad' },
        { id: 'packs', icon: 'fa-tag', label: 'Ofertas' },
        { id: 'empresas', icon: 'fa-building', label: 'Empresas' },
        { id: 'promotores', icon: 'fa-id-badge', label: 'Promotores' },
        { id: 'leads_qr', icon: 'fa-users-viewfinder', label: 'Seguimiento QR' },
        { id: 'qr', icon: 'fa-qrcode', label: 'Carteles QR' },
        { id: 'cupones', icon: 'fa-ticket-alt', label: 'Cupones' },
    ];

    return (
        <aside className={`
      fixed inset-y-0 left-0 z-[150] w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 transform
      lg:relative lg:translate-x-0 print:hidden
      ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
    `}>
            <div className="p-6">
                <div className="flex items-center justify-between gap-3 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black italic">R</div>
                        <span className="font-bold text-lg tracking-tight">CMR Master</span>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden text-slate-400 hover:text-slate-900">
                        <i className="fas fa-times text-xl"></i>
                    </button>
                </div>

                <nav className="space-y-1">
                    {menuItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === item.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
                        >
                            <i className={`fas ${item.icon} w-5 text-center`}></i>
                            {item.label}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="mt-auto p-6 border-t border-slate-100">
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
                    <i className="fas fa-right-from-bracket w-5"></i>
                    Cerrar Sesión
                </button>
            </div>
        </aside>
    );
};

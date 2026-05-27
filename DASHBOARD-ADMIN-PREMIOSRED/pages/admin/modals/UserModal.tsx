
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../../../types';

interface UserModalProps {
    user: User | null;
    onClose: () => void;
    onSave: (user: User) => void;
}

export const UserModal: React.FC<UserModalProps> = ({ user, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<User>>({
        email: '',
        phone: '',
        name: '',
        city: '',
        role: 'client',
        status: 'active',
        password: '123456'
    });

    useEffect(() => {
        if (user) {
            setFormData(user);
        }
    }, [user]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            ...formData,
            id: user?.id || Math.random().toString(36).substr(2, 9),
            created_at: user?.created_at || new Date().toISOString()
        } as User);
    };

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h2 className="text-xl font-bold text-slate-900">
                        {user ? 'Editar Usuario' : 'Nuevo Usuario'}
                    </h2>
                    <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors">
                        <i className="fas fa-times text-slate-400"></i>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nombre Completo</label>
                            <input
                                required
                                type="text"
                                value={formData.name || ''}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium"
                                placeholder="Juan Pérez"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Población</label>
                            <input
                                type="text"
                                value={formData.city || ''}
                                onChange={e => setFormData({ ...formData, city: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium"
                                placeholder="Madrid"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email (Acceso)</label>
                        <input
                            required
                            type="email"
                            value={formData.email || ''}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium"
                            placeholder="juan@ejemplo.com"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Teléfono</label>
                            <input
                                required
                                type="tel"
                                value={formData.phone || ''}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium"
                                placeholder="+34 600 000 000"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Contraseña</label>
                            <input
                                required
                                type="password"
                                value={formData.password || ''}
                                onChange={e => setFormData({ ...formData, password: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-medium"
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rol de Sistema</label>
                            <select
                                value={formData.role}
                                onChange={e => setFormData({ ...formData, role: e.target.value as UserRole })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold text-indigo-600 bg-white"
                            >
                                <option value="client">Cliente Principal</option>
                                <option value="promoter-admin">Gestor Promotor</option>
                                <option value="company-admin">Admin Empresa</option>
                                <option value="super-admin">Súper Admin</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Estado de Cuenta</label>
                            <select
                                value={formData.status}
                                onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all font-bold bg-white"
                            >
                                <option value="active">Activa</option>
                                <option value="suspended">Suspendida</option>
                                <option value="pending">Pendiente</option>
                            </select>
                        </div>
                    </div>


                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-4">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Privilegios de Dashboard</label>
                            <span className="text-[10px] text-slate-400 font-bold">CMR MASTER v1.0</span>
                        </div>

                        <div className="flex items-center justify-between py-2">
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${(formData.permissions?.find(p => p.dashboard_id === 'user_main')?.enabled ?? true)
                                        ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-400'
                                    }`}>
                                    <i className="fas fa-lock-open text-xs"></i>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-bold text-slate-700">Acceso a Bóveda Principal</span>
                                    <span className="text-[9px] text-slate-400 font-medium">Habilitar/Deshabilitar panel de usuario</span>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    const currentPerms = formData.permissions || [{ dashboard_id: 'user_main', enabled: true, can_edit: true, can_delete: false }];
                                    const userMainIdx = currentPerms.findIndex(p => p.dashboard_id === 'user_main');
                                    const newPerms = [...currentPerms];
                                    if (userMainIdx !== -1) {
                                        newPerms[userMainIdx] = { ...newPerms[userMainIdx], enabled: !newPerms[userMainIdx].enabled };
                                    } else {
                                        newPerms.push({ dashboard_id: 'user_main', enabled: false, can_edit: true, can_delete: false });
                                    }
                                    setFormData({ ...formData, permissions: newPerms });
                                }}
                                className={`w-12 h-6 rounded-full relative transition-colors ${(formData.permissions?.find(p => p.dashboard_id === 'user_main')?.enabled ?? true)
                                        ? 'bg-emerald-500' : 'bg-slate-300'
                                    }`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${(formData.permissions?.find(p => p.dashboard_id === 'user_main')?.enabled ?? true)
                                        ? 'right-1' : 'left-1'
                                    }`} />
                            </button>
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-4 rounded-xl border-2 border-slate-100 font-bold text-slate-400 hover:bg-slate-50 transition-all"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            className="flex-[2] px-6 py-4 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"
                        >
                            {user ? 'Actualizar Datos' : 'Crear Usuario'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

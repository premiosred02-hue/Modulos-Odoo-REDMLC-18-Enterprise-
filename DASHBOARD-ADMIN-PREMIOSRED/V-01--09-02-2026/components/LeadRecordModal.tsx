
import React, { useState, useRef } from 'react';
import { LeadRecord } from '../types';

interface LeadRecordModalProps {
    onClose: () => void;
    onSave: (data: Partial<LeadRecord>) => void;
    initialData?: LeadRecord | null;
}

export const LeadRecordModal: React.FC<LeadRecordModalProps> = ({ onClose, onSave, initialData }) => {
    const [formData, setFormData] = useState<Partial<LeadRecord>>({
        name: initialData?.name || '',
        email: initialData?.email || '',
        phone: initialData?.phone || '',
        product: initialData?.product || '',
        notes: initialData?.notes || '',
        logoUrl: initialData?.logoUrl || '',
        logoAspect: initialData?.logoAspect || 1,
        logoSize: initialData?.logoSize || 48,
        status: initialData?.status || 'Active',
        zone: initialData?.zone || '',
        portalType: initialData?.portalType || 'standard',
        customLabel: initialData?.customLabel || 'Portal de Verificación'
    });

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) {
                alert("Archivo demasiado grande. El máximo es 2MB.");
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                const img = new Image();
                img.onload = () => {
                    const aspect = img.width / img.height;
                    setFormData({
                        ...formData,
                        logoUrl: reader.result as string,
                        logoAspect: aspect
                    });
                };
                img.src = reader.result as string;
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(initialData?.id ? { ...formData, id: initialData.id } : formData);
    };

    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm">
            <div className="bg-white w-full max-w-xl shadow-2xl border-t-8 border-indigo-600 rounded-sm overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-8 overflow-y-auto">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h3 className="text-2xl font-black uppercase italic text-slate-900 tracking-tighter">
                                {initialData ? 'Editar Registro' : 'Nuevo Registro QR'}
                            </h3>
                            <p className="text-slate-500 font-bold text-[10px] mt-1 uppercase">Gestión de acceso seguro y leads</p>
                        </div>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-900 transition">
                            <i className="fas fa-times text-xl"></i>
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="text-[10px] font-black uppercase text-slate-500 block mb-2">Nombre Comercial / Empresa</label>
                                <input
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 outline-none font-bold"
                                    placeholder="Ej. Medusa Labs"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-500 block mb-2">Email de Contacto</label>
                                <input
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 outline-none font-bold"
                                    placeholder="email@ejemplo.com"
                                />
                            </div>

                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-500 block mb-2">Teléfono</label>
                                <input
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 outline-none font-bold"
                                    placeholder="+34 600 000 000"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="text-[10px] font-black uppercase text-slate-500 block mb-2">Zona / Ubicación del QR</label>
                                <input
                                    value={formData.zone}
                                    onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 outline-none font-bold"
                                    placeholder="Ej. Entrada Principal, Planta 1..."
                                />
                            </div>
                        </div>

                        <div className="bg-slate-50 p-6 border-2 border-slate-100 rounded-sm">
                            <label className="text-[10px] font-black uppercase text-slate-500 block mb-4">Logo Personalizado</label>

                            <div className="flex items-center gap-6">
                                <div className="w-24 h-24 bg-white border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden">
                                    {formData.logoUrl ? (
                                        <img src={formData.logoUrl} className="max-w-full max-h-full object-contain" alt="Preview" />
                                    ) : (
                                        <i className="fas fa-image text-slate-200 text-2xl"></i>
                                    )}
                                </div>

                                <div className="flex-grow space-y-3">
                                    <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="text-[10px] font-black uppercase bg-white border-2 border-slate-900 px-4 py-2 hover:bg-slate-900 hover:text-white transition"
                                    >
                                        Subir Logo
                                    </button>
                                    {formData.logoUrl && (
                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center text-[8px] font-black uppercase text-slate-400">
                                                <span>Tamaño en Portal</span>
                                                <span>{formData.logoSize}px</span>
                                            </div>
                                            <input
                                                type="range" min="30" max="100"
                                                value={formData.logoSize}
                                                onChange={(e) => setFormData({ ...formData, logoSize: parseInt(e.target.value) })}
                                                className="w-full accent-indigo-600"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-500 block mb-2">Tipo de Portal</label>
                                <select
                                    value={formData.portalType}
                                    onChange={(e) => setFormData({ ...formData, portalType: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 outline-none font-bold appearance-none bg-[url('https://cdn0.iconfinder.com/data/icons/font-awesome-solid-vol-1/512/chevron-down-512.png')] bg-[length:12px] bg-[right_1rem_center] bg-no-repeat"
                                >
                                    <option value="standard">Estándar (Seguridad)</option>
                                    <option value="premium">Premium (VIP)</option>
                                    <option value="marketing">Marketing (Promo)</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase text-slate-500 block mb-2">Estado del Lead</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 outline-none font-bold appearance-none bg-[url('https://cdn0.iconfinder.com/data/icons/font-awesome-solid-vol-1/512/chevron-down-512.png')] bg-[length:12px] bg-[right_1rem_center] bg-no-repeat"
                                >
                                    <option value="Active">Activo</option>
                                    <option value="Pending">Pendiente</option>
                                    <option value="Inactive">Inactivo</option>
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-[10px] font-black uppercase text-slate-500 block mb-2">Etiqueta del Portal</label>
                                <input
                                    value={formData.customLabel}
                                    onChange={(e) => setFormData({ ...formData, customLabel: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 outline-none font-bold"
                                    placeholder="Ej. Portal de Verificación"
                                />
                            </div>
                        </div>

                        <div className="pt-6 border-t-2 border-slate-100 flex gap-4">
                            <button
                                type="submit"
                                className="flex-grow py-4 bg-slate-900 text-white font-black uppercase text-xs tracking-widest hover:bg-indigo-600 transition shadow-xl"
                            >
                                {initialData ? 'Guardar Cambios' : 'Crear Registro'}
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-8 py-4 bg-slate-100 text-slate-400 font-black uppercase text-xs tracking-widest hover:bg-slate-200 hover:text-slate-900 transition"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};


import React from 'react';

interface SidebarProps {
    design: any;
    updateContent: (field: string, value: any) => void;
    updateUI: (field: string, value: any) => void;
    updatePack: (index: number, field: string, value: any) => void;
    updatePackItem: (packIdx: number, itemIdx: number, value: any) => void;
    changeFormat: (id: string) => void;
    onExport: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ design, updateContent, updateUI, updatePack, updatePackItem, changeFormat, onExport }) => {
    return (
        <aside className="canva-sidebar no-print">
            <div className="sidebar-scroll">
                <div className="sidebar-section">
                    <div className="flex items-center gap-2 mb-3">
                        <i className="fas fa-th-large text-slate-400"></i>
                        <h3 className="m-0">Configuración General</h3>
                    </div>
                    <div className="input-group">
                        <label>Formato de Impresión</label>
                        <select
                            value={design.active_format}
                            onChange={(e) => changeFormat(e.target.value)}
                        >
                            {Object.entries(design.formats).map(([id, fmt]: [string, any]) => (
                                <option key={id} value={id}>{fmt.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="input-group">
                        <label>Color del Borde</label>
                        <div className="flex gap-2">
                            <input
                                type="color"
                                value={design.ui?.border_color || "#f37021"}
                                onChange={(e) => updateUI('border_color', e.target.value)}
                                className="w-10 h-10 p-1 cursor-pointer"
                            />
                            <input
                                type="text"
                                value={design.ui?.border_color || "#f37021"}
                                onChange={(e) => updateUI('border_color', e.target.value)}
                                className="flex-1"
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Espesor del Borde: {design.ui?.border_width || "0px"}</label>
                        <input
                            type="range"
                            min="0"
                            max="50"
                            value={parseInt(design.ui?.border_width || "0")}
                            onChange={(e) => updateUI('border_width', `${e.target.value}px`)}
                        />
                    </div>

                    <div className="flex items-center gap-2 mt-4 p-3 bg-slate-50 rounded-lg">
                        <input
                            type="checkbox"
                            id="security-border"
                            checked={design.ui?.show_security_border === true}
                            onChange={(e) => updateUI('show_security_border', e.target.checked)}
                        />
                        <label htmlFor="security-border" className="text-[10px] font-black uppercase text-orange-600 cursor-pointer">🛡️ Borde Anticopia Active</label>
                    </div>
                </div>

                <div className="sidebar-section">
                    <div className="flex items-center gap-2 mb-3">
                        <i className="fas fa-font text-slate-400"></i>
                        <h3 className="m-0">Contenido del Cartel</h3>
                    </div>
                    <div className="input-group">
                        <label>Título Principal</label>
                        <textarea
                            rows={2}
                            value={design.content.promo_title}
                            onChange={(e) => updateContent('promo_title', e.target.value)}
                        />
                    </div>
                </div>

                <div className="sidebar-section">
                    <div className="flex items-center gap-2 mb-3">
                        <i className="fas fa-box text-slate-400"></i>
                        <h3 className="m-0">Configuración de Packs</h3>
                    </div>
                    {design.content.packs.map((pack: any, idx: number) => (
                        <div key={idx} className="pack-editor-item" style={{ borderLeft: `4px solid ${pack.color}` }}>
                            <div className="input-group">
                                <label>Nombre del Pack</label>
                                <input
                                    type="text"
                                    value={pack.name}
                                    onChange={(e) => updatePack(idx, 'name', e.target.value)}
                                />
                            </div>
                            <div className="input-group">
                                <label>Precio (€)</label>
                                <input
                                    type="text"
                                    value={pack.price}
                                    onChange={(e) => updatePack(idx, 'price', e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase text-slate-400">Beneficios:</label>
                                {pack.items.map((item: string, itemIdx: number) => (
                                    <textarea
                                        key={itemIdx}
                                        rows={2}
                                        className="text-[10px] w-full p-2 border rounded"
                                        value={item}
                                        onChange={(e) => updatePackItem(idx, itemIdx, e.target.value)}
                                    />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;

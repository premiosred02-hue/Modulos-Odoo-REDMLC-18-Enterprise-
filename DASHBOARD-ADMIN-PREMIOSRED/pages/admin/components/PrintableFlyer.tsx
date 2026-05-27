
import React from 'react';
import { PrintFormat } from '../../../types';

interface PrintableFlyerProps {
    header: string;
    subhead: string;
    solidary: string;
    legal: string;
    zone: string;
    cartelNumber?: string;
    qrLink: string;
    packs: any[];
    selectedPacksIds: string[];
    format: PrintFormat;
    customWidth?: number;
    customHeight?: number;
    accentColor?: string;
    titleSize?: string;
    subheadSize?: string;
    showTopBar?: boolean;
    isPrintVersion?: boolean;
    borderColor?: string;
    borderWidth?: number;
}

export const PrintableFlyer: React.FC<PrintableFlyerProps> = ({
    header, subhead, solidary, legal, zone, cartelNumber, qrLink, packs, selectedPacksIds,
    format, customWidth, customHeight, accentColor = '#f97316',
    titleSize = 'text-6xl', subheadSize = 'text-5xl', showTopBar = true, isPrintVersion = false,
    borderColor = 'transparent', borderWidth = 0
}) => {
    const getContainerStyle = () => {
        if (format === 'A4') return { width: '210mm', height: '297mm' };
        if (format === '50x50') return { width: '500mm', height: '500mm' };
        if (format === '70x100') return { width: '700mm', height: '1000mm' };
        if (format === '50x150') return { width: '500mm', height: '1500mm' };
        if (format === 'custom' && customWidth && customHeight) return { width: `${customWidth}mm`, height: `${customHeight}mm` };
        return { width: '100%', height: '100%' };
    };

    const getResponsiveFontSize = (baseSize: string) => {
        // This is a simplified version of the responsive font size logic
        return baseSize;
    };

    return (
        <div
            className={`bg-white relative overflow-hidden flex flex-col ${isPrintVersion ? '' : 'shadow-2xl'}`}
            style={{
                ...getContainerStyle(),
                border: `${borderWidth}mm solid ${borderColor}`,
                boxSizing: 'border-box'
            }}
        >
            {/* Top Bar Label */}
            {showTopBar && (
                <div className="w-full bg-slate-900 text-white flex justify-between items-center px-[8%] py-[4%] relative z-10">
                    <div className="flex items-center gap-[4cqw]">
                        <div className="w-[10cqw] h-[10cqw] bg-white rounded-[2.5cqw] flex items-center justify-center text-slate-900 font-[1000] text-[6cqw] italic">R</div>
                        <span className="font-[900] text-[6cqw] tracking-tight">PremiosRed.com</span>
                    </div>
                    <div className="bg-white/10 px-[4cqw] py-[1cqw] rounded-full border border-white/20">
                        <span className="text-[3.5cqw] font-bold uppercase tracking-[0.2em]">Portal Oficial</span>
                    </div>
                </div>
            )}

            {/* Main Impact Hero */}
            <div className="flex-grow flex flex-col px-[8%] py-[10%] relative">
                <div className="space-y-[6cqw] relative z-10">
                    <h1 className={`${titleSize} font-[1000] text-slate-900 leading-[0.9] tracking-[-0.04em] uppercase italic`}>
                        {header}
                    </h1>
                    <p className={`${subheadSize} font-bold text-slate-500 leading-tight tracking-tight uppercase`}>
                        {subhead}
                    </p>
                </div>

                {/* Selected Packs Grid */}
                <div className="mt-[12cqw] grid grid-cols-2 gap-[4cqw] relative z-10">
                    {packs.filter(p => selectedPacksIds.includes(p.id)).map((p, i) => (
                        <div key={i} className="bg-slate-50 border-[0.5cqw] border-slate-200 p-[5cqw] rounded-[3cqw] flex flex-col gap-[3cqw] shadow-sm">
                            <div className="flex justify-between items-start">
                                <div className="w-[10cqw] h-[10cqw] rounded-[2cqw] flex items-center justify-center text-white" style={{ backgroundColor: p.color }}>
                                    <i className={`${p.logo} text-[5cqw]`}></i>
                                </div>
                                <span className="font-[1000] text-[6cqw] text-slate-900">{p.price}€</span>
                            </div>
                            <div>
                                <h4 className="font-black text-[4.5cqw] tracking-tight leading-none mb-[1cqw] uppercase italic">{p.name}</h4>
                                <p className="text-[2.5cqw] font-bold text-slate-400 uppercase tracking-widest">{p.brand}</p>
                            </div>
                            <div className="flex gap-[2cqw]">
                                <span className="bg-slate-200/50 px-[2cqw] py-[0.5cqw] rounded-[1cqw] text-[2.2cqw] font-black uppercase tracking-widest text-slate-500">
                                    {p.coupons_quantity} Cupones
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Social Proof / Solidarity Footer */}
                <div className="mt-auto pt-[10cqw] relative z-10">
                    <div className="flex items-center gap-[4cqw] p-[6cqw] bg-emerald-50 border-[0.5cqw] border-emerald-100 rounded-[4cqw]">
                        <div className="w-[12cqw] h-[12cqw] bg-emerald-500 rounded-full flex items-center justify-center text-white text-[6cqw]">
                            <i className="fas fa-hand-holding-heart"></i>
                        </div>
                        <div>
                            <p className="text-[3cqw] font-black uppercase text-emerald-600 tracking-widest mb-[1cqw]">Impacto Solidario</p>
                            <p className="text-[3.5cqw] font-bold text-emerald-800 leading-tight italic">
                                "{solidary}"
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* QR & CTA Section */}
            <div className="bg-slate-900 p-[10%] pt-[12%] text-white relative overflow-hidden min-h-[40%] flex flex-col justify-center">
                <div className="absolute top-0 right-0 w-[40%] h-full bg-indigo-600 -skew-x-12 translate-x-[20%] opacity-20"></div>
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-full flex justify-between items-end mb-[8cqw]">
                        <div className="space-y-[4cqw] max-w-[55%]">
                            <span className="text-[3cqw] font-black uppercase tracking-[0.3em] text-indigo-400">Escanea para activar</span>
                            <h3 className="text-[9cqw] font-[1000] leading-none uppercase italic tracking-tighter">
                                Activa tus <br /> <span className="text-[#ffee00]">Beneficios</span>
                            </h3>
                            <p className="text-[2.5cqw] font-bold text-slate-400 leading-relaxed uppercase tracking-widest">
                                {legal}
                            </p>
                        </div>
                        <div className="bg-white p-[2cqw] rounded-[3cqw] shadow-[0_20px_50px_rgba(0,0,0,0.3)]">
                            <div
                                className="w-[30cqw] h-[30cqw] bg-white flex items-center justify-center"
                                dangerouslySetInnerHTML={{ __html: qrLink }}
                            />
                        </div>
                    </div>
                    <div className="w-full bg-[#ffee00] text-black font-[1000] text-[3.5cqw] py-[2.5cqw] text-center uppercase tracking-[0.2em] rounded-sm italic shadow-xl">
                        {zone || 'ZONA 1'} {cartelNumber ? `#${cartelNumber}` : ''}
                    </div>
                </div>
            </div>
        </div>
    );
};

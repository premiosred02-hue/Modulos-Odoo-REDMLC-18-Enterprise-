
import * as React from 'react';
import { useRef, useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import { toPng } from 'html-to-image';
import { useDesign } from './hooks/useDesign';
import Sidebar from './components/Sidebar';
import TemplateA4V2 from './components/TemplateA4V2';
import './styles/CanvaEditor.css';

const CanvaEditorView: React.FC = () => {
    const { design, updateContent, updateUI, updatePack, updatePackItem, changeFormat, reorderPacks } = useDesign();
    const [isSidebarVisible, setIsSidebarVisible] = useState(true);
    const [zoom, setZoom] = useState(0.4);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPanning, setIsPanning] = useState(false);
    const canvasRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleInitialFit = () => {
            if (!viewportRef.current || !design?.formats || !design?.active_format) return;
            const viewport = viewportRef.current;
            const mmToPx = 3.7795;
            const format = design.formats[design.active_format];
            if (!format) return;

            const canvasW = parseFloat(format.width) * mmToPx;
            const canvasH = parseFloat(format.height) * mmToPx;

            const scaleX = (viewport.clientWidth - 60) / canvasW;
            const scaleY = (viewport.clientHeight - 60) / canvasH;
            setZoom(Math.min(scaleX, scaleY, 1));
        };
        handleInitialFit();
    }, [design?.active_format, design?.formats]);

    const handleWheel = (e: React.WheelEvent) => {
        if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 0.9 : 1.1;
            setZoom(prev => Math.min(Math.max(prev * delta, 0.1), 5));
        } else {
            setPan(prev => ({ ...prev, y: prev.y - e.deltaY }));
        }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        if (e.button === 1 || (e.button === 0 && e.altKey)) {
            setIsPanning(true);
            e.preventDefault();
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isPanning) {
            setPan(prev => ({
                x: prev.x + e.movementX,
                y: prev.y + e.movementY
            }));
        }
    };

    const handleMouseUp = () => setIsPanning(false);

    const handleFitToScreen = () => {
        if (!viewportRef.current) return;
        const viewport = viewportRef.current;
        const mmToPx = 3.7795;
        const format = design.formats[design.active_format];
        const canvasW = parseFloat(format.width) * mmToPx;
        const canvasH = parseFloat(format.height) * mmToPx;

        const scaleX = (viewport.clientWidth - 40) / canvasW;
        const scaleY = (viewport.clientHeight - 40) / canvasH;
        setZoom(Math.min(scaleX, scaleY));
        setPan({ x: 0, y: 0 });
    };

    const exportToPDF = async () => {
        if (!canvasRef.current) return;

        try {
            const dataUrl = await toPng(canvasRef.current, { quality: 1.0, pixelRatio: 2 });
            const format = design.formats[design.active_format];

            const pdf = new jsPDF({
                orientation: parseFloat(format.height) > parseFloat(format.width) ? 'p' : 'l',
                unit: 'mm',
                format: [parseFloat(format.width), parseFloat(format.height)]
            });

            pdf.addImage(dataUrl, 'PNG', 0, 0, parseFloat(format.width), parseFloat(format.height));
            pdf.save(`cartel-qr-${new Date().getTime()}.pdf`);
        } catch (err) {
            console.error('Error exporting PDF:', err);
            alert('Error al exportar. Intente de nuevo.');
        }
    };

    return (
        <div className="canva-wrapper animate-in fade-in duration-500">
            <header className="canva-header">
                <div className="flex items-center gap-4">
                    <div className="bg-orange-500 text-white w-8 h-8 rounded flex items-center justify-center">
                        <i className="fas fa-paint-brush text-xs"></i>
                    </div>
                    <div>
                        <h2 className="text-sm font-black uppercase m-0 leading-none">Editor de Carteles v2</h2>
                        <span className="text-[10px] text-slate-400 font-bold">PROXIMO NIVEL DE DISEÑO</span>
                    </div>
                </div>

                <div className="toolbar-group">
                    <div className="header-zoom-control">
                        <button className="btn-tool" onClick={() => setZoom(prev => Math.max(prev - 0.1, 0.1))}><i className="fas fa-minus"></i></button>
                        <span className="zoom-label" onClick={handleFitToScreen}>{Math.round(zoom * 100)}%</span>
                        <button className="btn-tool" onClick={() => setZoom(prev => Math.min(prev + 0.1, 3))}><i className="fas fa-plus"></i></button>
                    </div>

                    <div className="w-[1px] h-6 bg-slate-200 mx-2"></div>

                    <button className="btn-tool primary" onClick={exportToPDF}>
                        <i className="fas fa-file-pdf"></i> EXPORTAR PDF
                    </button>
                    <button className="btn-tool" onClick={() => window.print()}>
                        <i className="fas fa-print"></i> IMPRIMIR
                    </button>
                </div>

                <div className="text-[10px] font-black bg-slate-100 px-3 py-1 rounded-full text-slate-500">
                    {design.formats[design.active_format].name}
                </div>
            </header>

            <div className="canva-container">
                <div className={`canva-sidebar ${!isSidebarVisible ? 'collapsed' : ''}`}>
                    <Sidebar
                        design={design}
                        updateContent={updateContent}
                        updateUI={updateUI}
                        updatePack={updatePack}
                        updatePackItem={updatePackItem}
                        changeFormat={changeFormat}
                        onExport={exportToPDF}
                    />
                </div>

                <button
                    className={`sidebar-toggle ${!isSidebarVisible ? 'collapsed' : ''}`}
                    onClick={() => setIsSidebarVisible(!isSidebarVisible)}
                >
                    <i className={`fas fa-chevron-${isSidebarVisible ? 'left' : 'right'}`}></i>
                </button>

                <main
                    className="canvas-viewport"
                    ref={viewportRef}
                    onWheel={handleWheel}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    style={{ cursor: isPanning ? 'grabbing' : 'auto' }}
                >
                    <div className="canvas-container" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
                        <div
                            ref={canvasRef}
                            className="design-canvas overflow-hidden"
                            style={{
                                width: design?.formats?.[design?.active_format]?.width || '210mm',
                                height: design?.formats?.[design?.active_format]?.height || '297mm',
                                border: `${design?.ui?.border_width || '0px'} ${design?.ui?.border_style || 'solid'} ${design?.ui?.border_color || 'transparent'}`,
                                borderRadius: design?.ui?.border_radius || '0px',
                            }}
                        >
                            {design?.ui?.show_security_border && <div className="security-border-layer"></div>}
                            <TemplateA4V2 content={design?.content} ui={design?.ui} reorderPacks={reorderPacks} />
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default CanvaEditorView;

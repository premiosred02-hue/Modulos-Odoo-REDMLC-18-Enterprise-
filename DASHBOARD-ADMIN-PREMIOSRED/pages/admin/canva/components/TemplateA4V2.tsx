
import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import '../styles/TemplateA4.css';

interface TemplateProps {
    content: any;
    ui?: any;
    reorderPacks: (start: number, end: number) => void;
}

const TemplateA4V2: React.FC<TemplateProps> = ({ content, ui = {}, reorderPacks }) => {
    const handleDragStart = (e: React.DragEvent, index: number) => {
        e.dataTransfer.setData('text/plain', index.toString());
        (e.currentTarget as HTMLElement).classList.add('dragging');
    };

    const handleDragEnd = (e: React.DragEvent) => {
        (e.currentTarget as HTMLElement).classList.remove('dragging');
    };

    const handleDrop = (e: React.DragEvent, targetIndex: number) => {
        e.preventDefault();
        const sourceIndex = e.dataTransfer.getData('text/plain');
        if (sourceIndex !== '' && sourceIndex !== targetIndex.toString()) {
            reorderPacks(parseInt(sourceIndex), targetIndex);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    return (
        <div className="template-a4-v2">
            <header className="template-header">
                <div className="template-brand">Premios<span>Red</span>.com</div>
                <img src="https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg" alt="Amazon" className="amazon-header-logo" />
            </header>

            <div className="subtitle-top">VIVE EXPERIENCIAS PREMIUM CON LAS MEJORES MARCAS</div>
            <div className="promo-title-main">DESCUBRE NUESTRA SELECCIÓN EXCLUSIVA DE PACKS</div>
            <div className="highlight-bar">¡TÚ DECIDES QUÉ GANAR! HAY 20.000€ EN PREMIOS A REPARTIR</div>

            <div className="support-section">
                <div className="charity-grid">
                    <div className="charity-box cancer">
                        <div className="charity-icon pink">🎀</div>
                        <div className="charity-box-text">
                            <span>Tu suerte hoy puede salvar una vida mañana.</span>
                            CONTRA EL CANCER
                        </div>
                    </div>
                    <div className="charity-box caritas">
                        <div className="charity-icon red">❤️</div>
                        <div className="charity-box-text">
                            <span>Aquí ganamos todos.</span>
                            Nadie se queda atrás<br />CARITAS
                        </div>
                    </div>
                    <div className="charity-box manos">
                        <div className="charity-icon blue">🤝</div>
                        <div className="charity-box-text">
                            <span>Tus manos también cuentan.</span>
                            Combate el hambre.<br />MANOS UNIDAS
                        </div>
                    </div>
                    <div className="charity-box iglesia">
                        <div className="charity-icon purple">⛪</div>
                        <div className="charity-box-text">
                            <span>Que a nadie le falte el pan.</span>
                            IGLESIA
                        </div>
                    </div>
                </div>
            </div>

            <div className="packs-container">
                {content.packs.map((pack: any, idx: number) => (
                    <div
                        key={idx}
                        className="improved-pack-card"
                        style={{ borderColor: pack.color }}
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, idx)}
                        onDragEnd={handleDragEnd}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, idx)}
                    >
                        <div className="pack-top-label" style={{ backgroundColor: pack.color }}>
                            {pack.name} {pack.subtitle}
                        </div>
                        <div className="pack-main-content">
                            <div className="pack-logo-container">
                                <img src={pack.logo} alt="" style={{ maxWidth: '100%', maxHeight: '100%' }} />
                            </div>
                            <div className="pack-details">
                                <ul className="list-none p-0 m-0">
                                    {pack.items.slice(0, 3).map((item: string, i: number) => (
                                        <li key={i}>{item}</li>
                                    ))}
                                </ul>
                            </div>
                            <div className="pack-price-tag ml-auto">
                                <div className="price-small-label">PRECIO</div>
                                <div className="price-amount" style={{ color: pack.color }}>
                                    {pack.price}<span>€</span>
                                </div>
                            </div>
                        </div>
                        <div className="pack-footer-bar" style={{ backgroundColor: pack.color }}>
                            {pack.items[3]}
                        </div>
                    </div>
                ))}
            </div>

            <div className="bottom-section">
                <div className="legal-box">
                    {content.legal_text}
                </div>

                <div className="call-to-action">
                    <div className="cta-text uppercase">ESCANEA AQUÍ<br />PARA COMPRAR Y<br />PARTICIPAR</div>
                </div>

                <div className="qr-secure-box">
                    <div className="qr-header-label">CODIGO</div>
                    <div className="bg-white p-2">
                        <QRCodeSVG value={content.qr_url} size={90} />
                    </div>
                    <div className="qr-footer-label">ZONA 1</div>
                </div>
            </div>
        </div>
    );
};

export default TemplateA4V2;

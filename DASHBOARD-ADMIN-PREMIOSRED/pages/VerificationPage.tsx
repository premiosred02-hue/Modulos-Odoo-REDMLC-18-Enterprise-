
import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { supabaseService } from '../services/supabaseService';
import { LeadRecord } from '../types';

export const VerificationPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const hasRegistered = useRef(false);
    const [record, setRecord] = useState<LeadRecord | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadAndRegister() {
            if (!id) return;

            try {
                const data = await supabaseService.getLeadRecordByEncryptedId(id);
                setRecord(data);

                // Use sessionStorage to prevent double counting on same session/refresh
                const sessionKey = `scanned_${id}`;
                if (!sessionStorage.getItem(sessionKey)) {

                    // Fetch Geo-Location
                    let country = 'Unknown';
                    try {
                        const res = await fetch('https://ipapi.co/json/');
                        if (res.ok) {
                            const geo = await res.json();
                            country = geo.country_name || geo.country || 'Unknown';
                        }
                    } catch (geoErr) {
                        console.warn("Could not fetch country data:", geoErr);
                    }

                    await supabaseService.recordScan(id, {
                        userAgent: navigator.userAgent,
                        language: navigator.language,
                        path: location.pathname,
                        country: country
                    });
                    sessionStorage.setItem(sessionKey, 'true');
                }
            } catch (err) {
                console.error("Error loading verification data:", err);
            } finally {
                setLoading(false);
            }
        }

        loadAndRegister();
    }, [id, location.pathname]);

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
                <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-slate-500 font-black uppercase text-xs tracking-widest">Validando Código Seguro...</p>
            </div>
        );
    }

    if (!record) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
                    <i className="fas fa-times-circle text-4xl"></i>
                </div>
                <h1 className="text-2xl font-black text-slate-900 uppercase italic mb-2 tracking-tighter">Código no válido</h1>
                <p className="text-slate-500 max-w-xs mx-auto mb-8 font-bold text-sm">
                    El identificador que intentas verificar no existe en nuestra base de datos segura o ha sido revocado.
                </p>
                <Link to="/" className="bg-slate-900 text-white px-8 py-3 rounded-full font-black uppercase text-xs hover:bg-indigo-600 transition">
                    Regresar al Portal
                </Link>
            </div>
        );
    }

    const isPremium = record.portal_type === 'premium';
    const isMarketing = record.portal_type === 'marketing';

    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600"></div>
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-50"></div>
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-50"></div>

            <div className="max-w-md w-full bg-white border-2 border-slate-900 shadow-[16px_16px_0px_0px_rgba(0,0,0,0.05)] p-8 md:p-12 text-center relative z-10">
                <div className="mb-8">
                    {record.logo_url ? (
                        <div className="flex justify-center mb-6">
                            <img
                                src={record.logo_url}
                                alt="Logo"
                                style={{
                                    height: `${record.logo_size || 48}px`,
                                    aspectRatio: record.logo_aspect || 1,
                                    objectFit: 'contain'
                                }}
                            />
                        </div>
                    ) : (
                        <div className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-6 ${isPremium ? 'bg-orange-100 text-orange-600' :
                            isMarketing ? 'bg-indigo-100 text-indigo-600' : 'bg-green-100 text-green-600'
                            }`}>
                            <i className={`fas ${isPremium ? 'fa-star' :
                                isMarketing ? 'fa-bullhorn' : 'fa-check-shield'
                                } text-3xl`}></i>
                        </div>
                    )}

                    <h1 className="text-3xl font-[1000] text-slate-900 uppercase italic tracking-tighter leading-none mb-4">
                        {record.custom_label || 'Portal de Verificación'}
                    </h1>
                    <div className="inline-block px-4 py-1 bg-green-500 text-white text-[10px] font-black uppercase tracking-widest shadow-sm">
                        Acceso Verificado
                    </div>
                </div>

                <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-6 rounded-sm mb-8 text-left">
                    <div className="space-y-4">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Titular del Registro</p>
                            <p className="font-bold text-slate-900">{record.name}</p>
                        </div>
                        {record.product && (
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Producto / Servicio</p>
                                <p className="font-bold text-slate-900">{record.product}</p>
                            </div>
                        )}
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Token de Seguridad</p>
                            <p className="font-mono text-[10px] text-slate-500 break-all">{record.encrypted_id}</p>
                        </div>
                        <div className="pt-2 flex items-center gap-2 text-green-600">
                            <i className="fas fa-clock text-xs"></i>
                            <p className="text-[10px] font-black uppercase">{new Date().toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <p className="text-xs text-slate-500 font-medium leading-relaxed italic">
                        "Este documento digital certifica que el código escaneado es auténtico y pertenece a la base de datos de PremiosRed."
                    </p>

                    <button
                        onClick={() => window.location.href = 'https://premiosred.com'}
                        className="w-full py-4 bg-slate-900 text-white font-black uppercase text-xs tracking-widest hover:bg-orange-600 transition shadow-lg"
                    >
                        Visitar PremiosRed.com
                    </button>
                </div>
            </div>

            <div className="mt-12 text-slate-400 font-black uppercase text-[10px] tracking-[0.3em]">
                Secure Logic by Medusa Labs
            </div>
        </div>
    );
};


import React, { useState, useEffect } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Pack, User } from '../types';
import { ExtendedPack } from '../services/mockData';
import { resilientProcessPurchase, initResilienceListeners, getSystemStatus, SystemStatus } from '../services/ResilienceService';

interface CheckoutPageProps {
  selectedPack: Pack | null;
  onPurchaseComplete: (user: User) => void;
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: React.ReactNode;
}

const LegalModal: React.FC<ModalProps> = ({ isOpen, onClose, title, content }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-black uppercase tracking-tight text-slate-900">{title}</h3>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors">
            <i className="fas fa-times text-slate-400"></i>
          </button>
        </div>
        <div className="p-10 overflow-y-auto text-slate-600 text-sm leading-relaxed space-y-6">
          {content}
        </div>
        <div className="p-6 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="bg-slate-900 text-white px-8 py-3 rounded-full font-black uppercase text-[10px] tracking-widest hover:bg-orange-600 transition-colors"
          >
            ENTENDIDO
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Indicador de estado del sistema ─────────────────────────────────────
const SystemStatusBadge: React.FC<{ status: SystemStatus | null }> = ({ status }) => {
  if (!status) return null;
  const allOk = status.supabase && status.odoo;
  const partialOk = status.edge || status.supabase || status.odoo;
  const color = allOk ? 'bg-green-100 text-green-700' : partialOk ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700';
  const icon = allOk ? '🟢' : partialOk ? '🟡' : '🔴';
  const text = allOk ? 'Todos los sistemas operativos' : partialOk ? 'Modo respaldo activo — tu compra se guardará' : 'Modo offline — datos guardados localmente';

  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider ${color} mb-4`}>
      <span>{icon}</span>
      <span>{text}</span>
      {status.pending_offline > 0 && <span className="bg-orange-500 text-white rounded-full px-2 py-0.5 ml-1">{status.pending_offline} pendientes</span>}
    </div>
  );
};

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ selectedPack, onPurchaseComplete }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [checks, setChecks] = useState({ terms: false, age: false, noRefund: false });
  const [modalContent, setModalContent] = useState<{ title: string; content: React.ReactNode } | null>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [savedTo, setSavedTo] = useState<string[]>([]);

  // Inicializar resiliencia y verificar estado del sistema
  useEffect(() => {
    initResilienceListeners();
    getSystemStatus().then(setSystemStatus);
    // Actualizar estado cada 30 segundos
    const interval = setInterval(() => getSystemStatus().then(setSystemStatus), 30000);
    return () => clearInterval(interval);
  }, []);

  if (!selectedPack) return <Navigate to="/" />;
  const extendedPack = selectedPack as ExtendedPack;

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').substring(0, 16);
    const parts = value.match(/.{1,4}/g) || [];
    setCardNumber(parts.join(' '));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (value.length > 2) value = value.substring(0, 2) + '/' + value.substring(2);
    setExpiry(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !phone || !cardNumber || !expiry || !cvv || !checks.terms || !checks.age || !checks.noRefund) {
      setError("Por favor, completa todos los campos y acepta las condiciones legales.");
      return;
    }
    setIsProcessing(true);
    setError('');

    // Simular 2s de procesado visual
    await new Promise(r => setTimeout(r, 2000));

    try {
      // ── SISTEMA BLINDADO: 4 capas de resiliencia ────────────────────
      const result = await resilientProcessPurchase(
        email,
        phone,
        selectedPack.id,
        selectedPack.name,
        selectedPack.price,
      );

      if (result.success || result.saved_to.includes('indexeddb')) {
        // Éxito (incluso si solo se guardó offline)
        setSavedTo(result.saved_to);
        const user = result.user || { id: result.offline_id, email, phone };
        onPurchaseComplete(user as User);
        navigate('/success', {
          state: {
            saved_to: result.saved_to,
            offline: !result.saved_to.includes('supabase'),
            offline_id: result.offline_id,
          }
        });
      } else {
        throw new Error(result.error || 'Error al procesar la compra');
      }
    } catch (err: any) {
      setError(err.message || "Error al procesar la compra");
      setIsProcessing(false);
    }
  };

  const openLegalModal = (type: 'terms' | 'age' | 'noRefund') => {
    const contents = {
      terms: {
        title: "Términos, Privacidad y Bases Legales",
        content: (
          <div className="space-y-4">
            <p><strong>Bases Legales del Sorteo:</strong> Sorteo ante notario el 22/12/2026. Los participantes deben conservar su ticket digital en la Bóveda.</p>
            <p><strong>Privacidad:</strong> Sus datos son encriptados y utilizados exclusivamente para la gestión de sus cupones y la comunicación de premios.</p>
            <p><strong>Uso de Cupones:</strong> Los cupones RED tienen una validez de 30 días desde su activación. No son canjeables por dinero en efectivo.</p>
          </div>
        )
      },
      age: {
        title: "Confirmación de Edad Legal",
        content: (
          <div className="space-y-4 text-center py-6">
            <i className="fas fa-user-shield text-5xl text-orange-500 mb-4"></i>
            <p className="text-lg font-bold text-slate-900">Prohibida la participación a menores de 18 años.</p>
            <p>PremiosRed cumple estrictamente con la normativa de juego y sorteos. Al marcar esta casilla, declaras bajo tu responsabilidad ser mayor de edad.</p>
          </div>
        )
      },
      noRefund: {
        title: "Política de No Reembolso",
        content: (
          <div className="space-y-4">
            <p>Debido a la naturaleza digital del servicio (entrega inmediata de cupones de ahorro y participaciones en el sorteo), <strong>no se admiten devoluciones</strong> una vez procesado el pago.</p>
            <p>Al adquirir este pack, el usuario solicita expresamente la ejecución del servicio de forma inmediata.</p>
          </div>
        )
      }
    };
    setModalContent(contents[type]);
  };

  const allChecked = checks.terms && checks.age && checks.noRefund;
  const isFormComplete = email && phone && cardNumber && expiry && cvv && allChecked;

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div className="bg-white rounded-[2.5rem] shadow-[0_48px_96px_-16px_rgba(0,0,0,0.1)] overflow-hidden border border-slate-100">
        <div className="p-10">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Checkout Seguro</h2>
            <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Finaliza tu adquisición encriptada</p>
          </div>

          <div className="bg-slate-900 rounded-3xl p-8 mb-10 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/20 rounded-full -mr-24 -mt-24 blur-3xl"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-orange-500 mb-1">Producto Seleccionado</p>
                  <h3 className="text-3xl font-black tracking-tight leading-none">{selectedPack.name}</h3>
                </div>
                <div className="text-right">
                  <p className="text-4xl font-black">{selectedPack.price}€</p>
                  <p className="text-[9px] font-bold text-white/40 uppercase">IVA Incluido</p>
                </div>
              </div>
              <div className="space-y-2 pt-6 border-t border-white/10">
                {extendedPack.features?.slice(0, 2).map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-[11px] font-medium text-white/70">
                    <i className="fas fa-check text-orange-500 text-[8px]"></i> {f}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[8px]">1</span> Datos de Usuario
              </h4>
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-orange-500 outline-none transition-all font-bold text-sm"
                  placeholder="Tu Correo"
                />
                <input
                  type="tel" required value={phone} onChange={e => setPhone(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-orange-500 outline-none transition-all font-bold text-sm"
                  placeholder="Tu Teléfono"
                />
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[8px]">2</span> Detalles de Pago
              </h4>
              <div className="space-y-4">
                <input
                  type="text" required value={cardName} onChange={e => setCardName(e.target.value.toUpperCase())}
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-orange-500 outline-none transition-all font-bold text-sm uppercase"
                  placeholder="Titular de la Tarjeta"
                />
                <input
                  type="text" required value={cardNumber} onChange={handleCardNumberChange}
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-orange-500 outline-none transition-all font-bold text-sm"
                  placeholder="Número de Tarjeta"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text" required value={expiry} onChange={handleExpiryChange}
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-orange-500 outline-none transition-all font-bold text-sm"
                    placeholder="MM/YY"
                  />
                  <input
                    type="password" required maxLength={3} value={cvv} onChange={e => setCvv(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-orange-500 outline-none transition-all font-bold text-sm"
                    placeholder="CVC"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 py-8 border-y border-slate-50">
              {['terms', 'age', 'noRefund'].map((key) => (
                <div key={key} className="flex items-start gap-4 group">
                  <input
                    type="checkbox"
                    id={`check-${key}`}
                    checked={(checks as any)[key]}
                    onChange={e => setChecks({ ...checks, [key]: e.target.checked })}
                    className="mt-1 w-5 h-5 rounded-lg accent-orange-500 cursor-pointer"
                  />
                  <div className="flex-grow">
                    <label htmlFor={`check-${key}`} className="text-[11px] font-bold text-slate-500 uppercase leading-snug cursor-pointer group-hover:text-slate-900 transition-colors">
                      {key === 'terms' ? 'Acepto los términos, privacidad y bases legales' :
                        key === 'age' ? 'Confirmo que soy mayor de 18 años' :
                          'Acepto política de no reembolso por servicio digital inmediato'}
                    </label>
                    <button
                      type="button"
                      onClick={() => openLegalModal(key as any)}
                      className="ml-2 text-[9px] font-black text-orange-600 hover:text-orange-700 underline underline-offset-2 tracking-widest uppercase"
                    >
                      (Ver detalles)
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 text-center">
              {error && <div className="bg-rose-50 text-rose-600 p-4 rounded-2xl font-black text-[10px] uppercase mb-6">{error}</div>}

              <button
                type="submit" disabled={isProcessing || !isFormComplete}
                className="w-full bg-orange-600 text-white font-black py-6 rounded-3xl hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 disabled:opacity-30 disabled:cursor-not-allowed uppercase tracking-widest text-lg flex items-center justify-center gap-4 relative overflow-hidden"
              >
                {isProcessing ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>PAGAR {selectedPack.price}€ SEGURO <i className="fas fa-lock text-sm opacity-50"></i></>
                )}
                <div className="absolute inset-0 bg-white/10 translate-x-[-100%] animate-[shimmer_2s_infinite]"></div>
              </button>
            </div>
          </form>
        </div>
      </div>

      <LegalModal
        isOpen={!!modalContent}
        onClose={() => setModalContent(null)}
        title={modalContent?.title || ''}
        content={modalContent?.content || null}
      />
    </div>
  );
};

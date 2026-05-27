import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabaseService } from '../services/supabaseService';
import { User, ExtendedPack, Payment } from '../types';

export const SuccessPage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [lastPayment, setLastPayment] = useState<Payment | null>(null);
  const [purchasedPack, setPurchasedPack] = useState<ExtendedPack | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');

  const [isUpdating, setIsUpdating] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('qr_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      setUser(parsed);
      setEmail(parsed.email);
      setName(parsed.name || '');
      setCity(parsed.city || '');
      loadPurchaseDetails(parsed.id);
    }
  }, []);

  const loadPurchaseDetails = async (userId: string) => {
    try {
      // 1. Get latest payment
      const payments = await supabaseService.getAllPayments(); // Could be optimized to filter by user
      const myPayments = payments.filter(p => p.user_id === userId).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      if (myPayments.length > 0) {
        setLastPayment(myPayments[0]);
        // 2. Get Pack Info
        if (myPayments[0].pack_id) {
          const packs = await supabaseService.getAllPacks();
          const pack = packs.find(p => p.id === myPayments[0].pack_id);
          if (pack) setPurchasedPack(pack);
        }
      }
    } catch (err) {
      console.error("Error loading purchase details:", err);
    }
  };

  const handleFinalize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !password) return;
    setIsUpdating(true);

    try {
      const finalizedUser = await supabaseService.finalizeGuestRegistration(email, name, city, password);
      localStorage.setItem('qr_user', JSON.stringify(finalizedUser));
      navigate('/dashboard');
      setIsDone(true);
    } catch (err: any) {
      console.error(err);
      alert("Error al finalizar registro: " + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const generateInvoice = () => {
    if (!lastPayment || !purchasedPack || !user) return;

    // Simple text invoice generation (could be PDF later)
    const invoiceText = `
      RECIBO DE COMPRA - PREMIOS RED
      ------------------------------
      Fecha: ${new Date(lastPayment.created_at).toLocaleString()}
      ID Transacción: ${lastPayment.id}
      
      Cliente: ${name || user.email}
      Email: ${email}
      
      ------------------------------
      Concepto: ${purchasedPack.name}
      Precio: ${purchasedPack.price} €
      
      TOTAL PAGADO: ${purchasedPack.price} €
      ------------------------------
      Estado: PAGADO
      
      Gracias por su colaboración.
    `;

    const blob = new Blob([invoiceText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Recibo_PremiosRed_${lastPayment.id.slice(0, 8)}.txt`;
    a.click();
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-20">
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-200">
          <i className="fas fa-check text-3xl animate-bounce"></i>
        </div>
        <h2 className="text-5xl font-black text-slate-900 tracking-tight mb-4">¡Compra Confirmada!</h2>
        <p className="text-slate-500 text-lg font-medium max-w-md mx-auto">
          Ya eres parte del cambio. Hemos procesado tu pedido correctamente.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-12 items-start">
        {/* LEFT: Registration Form (7 cols) */}
        <div className="lg:col-span-7 bg-white p-10 rounded-[2.5rem] shadow-xl border border-slate-100 relative overflow-hidden">
          <h4 className="text-xl font-black mb-6 flex items-center gap-3 relative z-10">
            <i className="fas fa-user-plus text-indigo-600"></i>
            Finaliza tu Registro
          </h4>

          {!isDone ? (
            <form onSubmit={handleFinalize} className="space-y-6 relative z-10">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">Tu Nombre</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-indigo-500 outline-none transition-all font-bold text-sm"
                    placeholder="Ej: Luis Miguel"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">Ciudad</label>
                  <input
                    type="text"
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-indigo-500 outline-none transition-all font-bold text-sm"
                    placeholder="Ej: Madrid"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">Correo de Acceso</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-indigo-500 outline-none transition-all font-bold text-sm"
                  placeholder="Tu correo"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">Crea tu Contraseña</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-indigo-500 outline-none transition-all font-bold text-sm"
                  placeholder="Clave de acceso"
                />
              </div>

              <button
                type="submit"
                disabled={isUpdating}
                className="w-full bg-indigo-600 text-white font-black py-5 rounded-3xl hover:bg-orange-600 transition-all shadow-xl shadow-indigo-100 flex items-center justify-center gap-4 text-sm"
              >
                {isUpdating ? 'GUARDANDO...' : 'REGISTRARME Y ENTRAR'}
                <i className="fas fa-arrow-right text-xs opacity-50"></i>
              </button>
            </form>
          ) : (
            <div className="text-center py-6 relative z-10">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-user-check text-2xl"></i>
              </div>
              <h5 className="font-bold text-slate-900 text-lg">¡Perfil Configurado!</h5>
              <p className="text-slate-500 text-sm mt-2 mb-8">Ya puedes usar estos datos para entrar desde cualquier lugar.</p>
              <Link to="/dashboard" className="inline-block bg-slate-900 text-white font-black px-10 py-4 rounded-2xl text-xs uppercase tracking-widest shadow-xl">
                IR A MI BÓVEDA
              </Link>
            </div>
          )}
        </div>

        {/* RIGHT: Pack Details & Receipt (5 cols) */}
        <div className="lg:col-span-5 space-y-6">

          {/* Purchased Pack Card */}
          {purchasedPack && (
            <div className="bg-slate-900 text-white p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/20 rounded-full -mr-20 -mt-20 blur-3xl group-hover:bg-emerald-500/30 transition-all duration-700"></div>

              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="inline-block px-3 py-1 rounded bg-white/10 text-[10px] font-black uppercase tracking-widest mb-2">Has Comprado</span>
                    <h3 className="text-2xl font-black uppercase italic tracking-tighter">{purchasedPack.name}</h3>
                  </div>
                  <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                    <i className={`fab ${purchasedPack.logo || 'fa-uikit'} text-2xl`}></i>
                  </div>
                </div>

                <div className="space-y-3 mb-8">
                  {purchasedPack.features?.slice(0, 3).map((feat, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm font-medium text-slate-300">
                      <i className="fas fa-check text-emerald-400"></i>
                      {feat}
                    </div>
                  ))}
                </div>

                <div className="pt-6 border-t border-white/10 flex justify-between items-center">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-slate-400">Total Pagado</p>
                    <p className="text-3xl font-black">{purchasedPack.price} €</p>
                  </div>
                  <button
                    onClick={generateInvoice}
                    className="px-6 py-3 rounded-xl bg-white text-slate-900 font-bold text-xs hover:bg-emerald-400 hover:text-white transition-colors"
                  >
                    <i className="fas fa-file-invoice mr-2"></i>
                    RECIBO
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="bg-orange-50 p-8 rounded-[2.5rem] border border-orange-100">
            <p className="text-[10px] font-black uppercase tracking-widest text-orange-600 mb-4">Lo que sigue</p>
            <ul className="space-y-4">
              <li className="flex gap-4 items-start">
                <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-xs font-black shrink-0">1</div>
                <p className="text-sm font-bold text-orange-900 leading-tight pt-1">Completa tu registro a la izquierda para asegurar tu cuenta.</p>
              </li>
              <li className="flex gap-4 items-start">
                <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-xs font-black shrink-0">2</div>
                <p className="text-sm font-bold text-orange-900 leading-tight pt-1">Accede a tu Panel de Cliente para ver tus cupones.</p>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-12 text-center">
        <Link to="/" className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">
          VOLVER AL INICIO
        </Link>
      </div>
    </div>
  );
};

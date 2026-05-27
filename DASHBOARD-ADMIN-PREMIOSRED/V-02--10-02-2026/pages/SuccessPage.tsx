import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabaseService } from '../services/supabaseService';
import { User } from '../types';

export const SuccessPage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(''); // New state for name
  const [city, setCity] = useState(''); // New state for city
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('qr_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      setUser(parsed);
      setEmail(parsed.email);
      setName(parsed.name || ''); // Initialize name from saved user
      setCity(parsed.city || ''); // Initialize city from saved user
    }
  }, []);

  const handleFinalize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !password) return;
    setIsUpdating(true);

    try {
      // Update user profile including email, name, city, and password
      await supabaseService.updateUserProfile(user.id, { email, name, city, password });

      // Update local storage
      const updatedUser = { ...user, email, name, city, password };
      localStorage.setItem('qr_user', JSON.stringify(updatedUser));

      setIsDone(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-20">
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-emerald-200">
          <i className="fas fa-check text-3xl animate-bounce"></i>
        </div>
        <h2 className="text-5xl font-black text-slate-900 tracking-tight mb-4">¡Compra Confirmada!</h2>
        <p className="text-slate-500 text-lg font-medium max-w-md mx-auto">
          Ya eres parte del cambio. Ahora, personaliza tu acceso para gestionar tus cupones.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 items-start">
        {/* Registration Form */}
        <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-slate-100">
          <h4 className="text-xl font-black mb-6 flex items-center gap-3">
            <i className="fas fa-user-plus text-indigo-600"></i>
            Finaliza tu Registro
          </h4>

          {!isDone ? (
            <form onSubmit={handleFinalize} className="space-y-6">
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
            <div className="text-center py-6">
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

        {/* Info Column */}
        <div className="space-y-6">
          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400 mb-2">Impacto Generado</p>
            <h4 className="text-2xl font-black mb-2">Tu Ticket ya suma</h4>
            <p className="text-white/60 text-sm leading-relaxed">
              El 2% de tu compra ha sido destinado a las causas oficiales seleccionadas. Gracias a ti, avanzamos en la lucha contra el cáncer y el hambre.
            </p>
          </div>

          <div className="bg-orange-50 p-8 rounded-[2.5rem] border border-orange-100">
            <p className="text-[10px] font-black uppercase tracking-widest text-orange-600 mb-2">Próximos Pasos</p>
            <ul className="space-y-4">
              <li className="flex gap-3 text-sm font-bold text-orange-800">
                <i className="fas fa-ticket-alt mt-1"></i>
                Descarga tus cupones desde la bóveda.
              </li>
              <li className="flex gap-3 text-sm font-bold text-orange-800">
                <i className="fas fa-calendar-star mt-1"></i>
                Guarda tu número del sorteo de Navidad.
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

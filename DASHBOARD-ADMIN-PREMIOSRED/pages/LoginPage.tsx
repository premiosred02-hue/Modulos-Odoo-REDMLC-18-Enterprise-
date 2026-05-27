
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabaseService } from '../services/supabaseService';
import { User } from '../types';

interface LoginPageProps {
  onLoginSuccess: (user: User) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [view, setView] = useState<'login' | 'recovery'>('login');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || (view === 'login' && !password.trim())) return;

    setIsProcessing(true);
    setError('');
    setSuccess('');

    try {
      if (view === 'login') {
        const user = await supabaseService.login(email, password);
        onLoginSuccess(user);
        navigate('/dashboard');
      } else {
        await supabaseService.requestPasswordRecovery(email);
        setSuccess('Se ha enviado un enlace de recuperación a tu correo electrónico.');
        setTimeout(() => setView('login'), 3000);
      }
    } catch (err: any) {
      setError(err.message || "Ocurrió un error al procesar tu solicitud.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="bg-white rounded-sm shadow-2xl overflow-hidden border-t-8 border-orange-500">
        <div className="p-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black uppercase italic tracking-tighter text-slate-900">
              {view === 'login' ? 'Acceso Usuario' : 'Recuperar Cuenta'}
            </h2>
            <p className="text-slate-500 font-bold uppercase text-xs mt-2">
              {view === 'login'
                ? 'Introduce tus datos para acceder a tu portal'
                : 'Introduce tu correo para recibir instrucciones'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-black uppercase text-slate-700 mb-2">Correo Electrónico</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-4 rounded-sm border-2 border-slate-200 focus:border-orange-500 outline-none transition font-bold text-center"
                placeholder="tuemail@ejemplo.com"
              />
            </div>

            {view === 'login' && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-black uppercase text-slate-700">Contraseña</label>
                  <button
                    type="button"
                    onClick={() => setView('recovery')}
                    className="text-[10px] font-black uppercase text-orange-500 hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-4 rounded-sm border-2 border-slate-200 focus:border-orange-500 outline-none transition font-bold text-center"
                  placeholder="••••••••"
                />
              </div>
            )}

            <div className="pt-4">
              {error && (
                <div className="bg-red-50 text-red-600 p-4 font-bold text-sm mb-6 border-l-4 border-red-600">
                  {error}
                </div>
              )}
              {success && (
                <div className="bg-green-50 text-green-600 p-4 font-bold text-sm mb-6 border-l-4 border-green-600">
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-black text-white font-black py-5 rounded-sm hover:bg-slate-800 transition shadow-xl disabled:opacity-50 uppercase tracking-widest text-lg"
              >
                {isProcessing
                  ? "Procesando..."
                  : (view === 'login' ? "ACCEDER A MI PORTAL" : "ENVIAR INSTRUCCIONES")}
              </button>

              {view === 'recovery' && (
                <button
                  type="button"
                  onClick={() => setView('login')}
                  className="w-full mt-4 text-xs font-black uppercase text-slate-500 hover:text-slate-800 transition py-2"
                >
                  Volver al inicio de sesión
                </button>
              )}
            </div>
          </form>

          {view === 'login' && (
            <div className="mt-8 text-center">
              <p className="text-xs font-bold text-slate-400 uppercase">¿Aún no has comprado?</p>
              <Link to="/" className="text-orange-500 font-black uppercase text-sm hover:underline mt-1 inline-block">
                Ver packs disponibles
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

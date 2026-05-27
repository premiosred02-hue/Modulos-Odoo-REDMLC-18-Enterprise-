
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabaseService } from '../services/supabaseService';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  // Se establecen las credenciales por defecto para facilitar el testeo
  const [email, setEmail] = useState('admin@premiosred.com');
  const [password, setPassword] = useState('maestro2024');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setError('');

    try {
      await supabaseService.adminLogin(email, password);
      navigate('/admin');
    } catch (err: any) {
      setError(err.message || "Credenciales inválidas.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-slate-100 px-4">
      <div className="bg-white w-full max-w-md shadow-2xl rounded-sm overflow-hidden border-t-8 border-black">
        <div className="p-10 text-center">
          <h2 className="text-2xl font-black uppercase italic tracking-tighter mb-2">ADMINISTRADOR MAESTRO</h2>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-8">Acceso Restringido - CMR PremiosRed</p>
          
          <form onSubmit={handleSubmit} className="space-y-6 text-left">
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-2">Email Maestro</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-4 bg-slate-50 border-2 border-slate-200 focus:border-black outline-none font-bold"
                placeholder="admin@premiosred.com"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-500 mb-2">Clave de Seguridad</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-4 bg-slate-50 border-2 border-slate-200 focus:border-black outline-none font-bold"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-4 font-bold text-xs border-l-4 border-red-600">
                {error}
              </div>
            )}

            <div className="bg-slate-50 p-4 border border-dashed border-slate-200 mb-4">
              <p className="text-[9px] font-black text-slate-400 uppercase">Modo Test Activo:</p>
              <p className="text-[9px] text-slate-500 font-bold">Las credenciales han sido auto-completadas para su revisión.</p>
            </div>

            <button 
              type="submit"
              disabled={isProcessing}
              className="w-full bg-black text-white font-black py-5 uppercase tracking-widest hover:bg-slate-800 transition shadow-xl"
            >
              {isProcessing ? "AUTENTICANDO..." : "INGRESAR AL SISTEMA"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

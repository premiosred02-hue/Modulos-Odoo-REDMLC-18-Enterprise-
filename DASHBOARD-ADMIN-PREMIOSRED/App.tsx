import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { CampaignPage } from './pages/CampaignPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { SuccessPage } from './pages/SuccessPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { AdminPage } from './pages/AdminPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { SecretAdminSetup } from './pages/SecretAdminSetup';
import { VerificationPage } from './pages/VerificationPage';
import { User, Pack } from './types';

function Layout() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('qr_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [selectedPack, setSelectedPack] = useState<Pack | null>(null);

  const handleSetUser = (u: User) => {
    setUser(u);
    localStorage.setItem('qr_user', JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('qr_user');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {!isAdminRoute && (
        <header className="fixed top-0 left-0 right-0 z-[100] bg-white border-b border-slate-100 shadow-sm h-16 md:h-24 transition-all">
          <div className="max-w-7xl mx-auto h-full flex items-center justify-between px-4 md:px-6">
            <Link to="/" className="flex items-center gap-2 group">
              <span className="font-extrabold text-xl md:text-3xl tracking-tighter text-slate-900 group-hover:scale-105 transition-transform">
                Premios<span className="text-orange-600">Red</span>.com
              </span>
            </Link>

            <div className="flex items-center gap-6">
              {user ? (
                <div className="flex items-center gap-4">
                  <Link to="/dashboard" className="px-6 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-orange-600 transition-colors">
                    MI PORTAL
                  </Link>
                  <button onClick={handleLogout} className="text-[9px] uppercase font-black text-slate-400 hover:text-rose-500 transition-colors">Salir</button>
                </div>
              ) : (
                <Link to="/login" className="px-4 md:px-6 py-2 border-2 border-orange-500 text-orange-500 text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-orange-500 hover:text-white transition-all">
                  ACCESO USUARIO
                </Link>
              )}
            </div>
          </div>
        </header>
      )}

      <main className={`flex-grow ${!isAdminRoute ? 'pt-16 md:pt-24' : ''}`}>
        <Routes>
          <Route path="/campaign/:slug" element={<CampaignPage onPackSelect={setSelectedPack as any} />} />
          <Route path="/checkout" element={<CheckoutPage selectedPack={selectedPack} onPurchaseComplete={handleSetUser} />} />
          <Route path="/success" element={<SuccessPage onFinalize={handleSetUser} />} />
          <Route path="/login" element={<LoginPage onLoginSuccess={handleSetUser} />} />
          <Route path="/dashboard" element={user ? <DashboardPage user={user} /> : <Navigate to="/login" />} />
          <Route path="/admin-login" element={<AdminLoginPage />} />
          <Route path="/secret-admin-setup" element={<SecretAdminSetup />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/verify/:id" element={<VerificationPage />} />
          <Route path="/" element={<Navigate to="/campaign/premios-red" />} />
        </Routes>
      </main>

      {!isAdminRoute && (
        <footer className="bg-[#0f172a] text-white py-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-12">
              <div className="max-w-md">
                <h4 className="font-extrabold text-2xl mb-6 text-white">Premios<span className="text-orange-500">Red</span></h4>
                <p className="text-slate-400 text-sm font-medium leading-relaxed">
                  Organiza REDGLOBAL S.L. Promoción publicitaria de combinación aleatoria bajo bases legales ante notario. Invierte en ahorro real.
                </p>
                <div className="mt-8">
                  <Link to="/admin-login" className="px-5 py-2.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors inline-flex items-center gap-3">
                    <i className="fas fa-lock text-orange-500 text-xs"></i>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-60">ADMIN MAESTRO</span>
                  </Link>
                </div>
              </div>
              <div className="flex flex-col md:items-end justify-center">
                <div className="flex gap-8 text-[11px] font-black uppercase tracking-widest text-slate-500">
                  <a href="#" className="hover:text-orange-500 transition-colors">BASES LEGALES</a>
                  <a href="#" className="hover:text-orange-500 transition-colors">PRIVACIDAD</a>
                  <a href="#" className="hover:text-orange-500 transition-colors">SOPORTE</a>
                </div>
              </div>
            </div>
            <div className="pt-8 border-t border-white/5 text-[9px] text-slate-600 font-bold uppercase tracking-tight leading-loose text-justify opacity-50">
              EL IMPORTE SATISFECHO CORRESPONDE EXCLUSIVAMENTE A LA ADQUISICIÓN DE UN CUPÓN DE AHORRO. SORTEO ANTE NOTARIO EL 22/12/2026. PROHIBIDA LA PARTICIPACIÓN A MENORES DE 18 AÑOS. MARCAS COMERCIALES CON FINALIDAD ILUSTRATIVA SEGÚN ACUERDOS DE COLABORACIÓN.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

function App() {
  return (
    <HashRouter>
      <Layout />
    </HashRouter>
  );
}

export default App;

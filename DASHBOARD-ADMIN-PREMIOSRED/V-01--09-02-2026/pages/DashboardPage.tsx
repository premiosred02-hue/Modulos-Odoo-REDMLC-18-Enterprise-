
import React, { useEffect, useState } from 'react';
import { User, Coupon } from '../types';
import { ClientDashboard } from '../components/dashboards/ClientDashboard';
import { PromoterDashboard } from '../components/dashboards/PromoterDashboard';
import { CompanyDashboard } from '../components/dashboards/CompanyDashboard';

interface DashboardPageProps {
  user: User;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ user }) => {
  // Check permissions/enabled status from user object if needed
  const isDashboardEnabled = user.permissions?.find(p => p.dashboard_id === 'user_main')?.enabled ?? true;

  if (!isDashboardEnabled) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] p-8 text-center">
        <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-6 text-2xl shadow-xl shadow-rose-100">
          <i className="fas fa-lock"></i>
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2 uppercase italic tracking-tighter">Acceso Restringido</h2>
        <p className="text-slate-500 max-w-sm font-medium">Su panel de control ha sido temporalmente inhabilitado por el administrador CMR Master.</p>
      </div>
    );
  }

  // Route based on role
  if (user.role === 'super-admin') {
    return (
      <div className="p-20 text-center">
        <h2 className="text-2xl font-black mb-4 uppercase">Modo Super Admin</h2>
        <p className="text-slate-500 mb-8 font-medium">Como Súper Admin, usted gestiona el CMR Master. Para ver la interfaz de usuario, cambie su rol o use una cuenta de prueba.</p>
        <a href="/#/admin" className="px-8 py-4 bg-indigo-600 text-white font-black uppercase text-xs tracking-widest rounded-xl">IR AL CMR MASTER</a>
      </div>
    );
  }

  if (user.role === 'promoter-admin') {
    return <PromoterDashboard user={user} />;
  }

  if (user.role === 'company-admin') {
    return <CompanyDashboard user={user} />;
  }

  // Default to Client Dashboard
  return <ClientDashboard user={user} />;
};

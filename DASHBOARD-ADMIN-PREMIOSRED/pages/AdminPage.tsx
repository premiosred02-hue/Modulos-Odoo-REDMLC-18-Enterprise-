
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabaseService } from '../services/supabaseService';
import {
  Campaign, User, Payment, Coupon, ExtendedPack, Company, CompanyCoupon,
  GraphicMaterial, Promoter, TextPreset, PrintFormat, LeadRecord, Email, Review
} from '../types';

// Modular Components
import { AdminSidebar } from './admin/components/AdminSidebar';
import { AdminHeader } from './admin/components/AdminHeader';
import { PrintableFlyer } from './admin/components/PrintableFlyer';

// Modular Views
import { DashboardView } from './admin/views/DashboardView';
import { PortalView } from './admin/views/PortalView';
import { VentasView } from './admin/views/VentasView';
import { DonacionesView } from './admin/views/DonacionesView';
import { ClientesView } from './admin/views/ClientesView';
import { LeadsQRView } from './admin/views/LeadsQRView';
import { PacksView } from './admin/views/PacksView';
import { EmpresasView } from './admin/views/EmpresasView';
import { PromotoresView } from './admin/views/PromotoresView';
import CanvaEditorView from './admin/canva/CanvaEditorView';
import { CuponesView } from './admin/views/CuponesView';
import { MailView } from './admin/views/MailView';
import { ReviewsView } from './admin/views/ReviewsView';
import { FeedbackView } from './admin/views/FeedbackView';
import { AuditView } from './admin/views/AuditView';

// Modals
import { PortalModal } from './admin/modals/PortalModal';
import { PackModal } from './admin/modals/PackModal';
import { CompanyModal } from './admin/modals/CompanyModal';
import { CompanyStockModal } from './admin/modals/CompanyStockModal';
import { PromoterModal } from './admin/modals/PromoterModal';
import { UserModal } from './admin/modals/UserModal';

// Components & Constants
import { LeadTable } from '../components/LeadTable';
import { LeadRecordModal } from '../components/LeadRecordModal';
import { LeadQRModal } from '../components/LeadQRModal';
import { DEFAULT_RECOMMENDATIONS } from './admin/constants';

// Libraries
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'portal' | 'ventas' | 'correo' | 'reseñas' | 'donaciones' | 'feedback' | 'usuarios' | 'leads_qr' | 'packs' | 'empresas' | 'promotores' | 'qr' | 'cupones' | 'seguridad'>('dashboard');

  // --- Data State ---
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [packs, setPacks] = useState<ExtendedPack[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [materialHistory, setMaterialHistory] = useState<GraphicMaterial[]>([]);
  const [promoters, setPromoters] = useState<Promoter[]>([]);
  const [leadRecords, setLeadRecords] = useState<LeadRecord[]>([]);
  const [emails, setEmails] = useState<Email[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  // --- UI State ---
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  // --- Modal States ---
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [editingPack, setEditingPack] = useState<ExtendedPack | null>(null);
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [editingPromoter, setEditingPromoter] = useState<Promoter | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [companyStockView, setCompanyStockView] = useState<{ company: Company, stock: CompanyCoupon[] } | null>(null);
  const [isAddingLead, setIsAddingLead] = useState(false);
  const [editingLead, setEditingLead] = useState<LeadRecord | null>(null);
  const [selectedLeadForQR, setSelectedLeadForQR] = useState<LeadRecord | null>(null);

  const [editingMaterial, setEditingMaterial] = useState<GraphicMaterial | null>(null);

  // --- Initial Loading ---
  // --- Initial Loading ---
  useEffect(() => {
    const checkAuth = async () => {
      // Check Real Auth
      const isAdmin = await supabaseService.isAdminAuthenticated();
      // Check Bypass
      const isBypass = localStorage.getItem('sb-admin-bypass') === 'true';

      if (!isAdmin && !isBypass) {
        navigate('/admin-login');
      } else {
        loadAllData();
      }
    };
    checkAuth();
  }, [navigate]);

  // --- Auto-refresh Polling (Every 10 seconds) ---
  useEffect(() => {
    const interval = setInterval(() => {
      if (activeTab === 'leads_qr' || activeTab === 'dashboard') {
        loadAllData(true); // Silent update
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [activeTab]);

  const loadAllData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      const [
        campaignData,
        userData,
        paymentData,
        couponData,
        packData,
        companyData,
        materialData,
        promoterData,
        notificationData,
        leadsData,
        emailData,
        reviewData
      ] = await Promise.all([
        supabaseService.getAllCampaigns(),
        supabaseService.getAllUsers(),
        supabaseService.getAllPayments(),
        supabaseService.getAllCoupons(),
        supabaseService.getAllPacks(),
        supabaseService.getAllCompanies(),
        supabaseService.getAllGraphicMaterials(),
        supabaseService.getAllPromoters(),
        supabaseService.getAllNotifications(),
        supabaseService.getAllLeadRecords(),
        supabaseService.getAllEmails(),
        supabaseService.getAllReviews()
      ]);

      setCampaigns(campaignData);
      setUsers(userData);
      setPayments(paymentData);
      setCoupons(couponData);
      setPacks(packData);
      setCompanies(companyData);
      setMaterialHistory(materialData);
      setPromoters(promoterData);
      setNotifications(notificationData);
      setLeadRecords(leadsData);
      setEmails(emailData);
      setReviews(reviewData);
    } catch (error) {
      console.error("Error loading admin data:", error);
    } finally {
      if (!silent) setIsLoading(false);
    }
  };

  // --- Handlers ---
  const handleLogout = () => {
    supabaseService.adminLogout();
    navigate('/admin-login');
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCampaign) {
      await supabaseService.saveCampaign(editingCampaign);
      setEditingCampaign(null);
      loadAllData();
    }
  };

  const handleSavePack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPack) {
      await supabaseService.savePack(editingPack);
      setEditingPack(null);
      loadAllData();
    }
  };

  const handleDeletePack = async (id: string) => {
    if (confirm('¿Seguro que deseas eliminar este pack?')) {
      await supabaseService.deletePack(id);
      loadAllData();
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCompany) {
      await supabaseService.saveCompany(editingCompany);
      setEditingCompany(null);
      loadAllData();
    }
  };

  const handleSavePromoter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPromoter) {
      await supabaseService.savePromoter(editingPromoter);
      setEditingPromoter(null);
      loadAllData();
    }
  };

  const handleSaveUser = async (user: User) => {
    try {
      if (user.id.length < 30) {
        // New User (Generated fake ID matches length < 30)
        await supabaseService.createAdminUser(user, user.password);
      } else {
        // Update Existing User (Pass full object including password if changed)
        await supabaseService.saveUser(user);
      }
      setEditingUser(null);
      setIsAddingUser(false);
      loadAllData();
    } catch (error) {
      console.error("Error saving user:", error);
      alert("Error al guardar usuario. Verifique los datos o si el email ya existe.");
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (confirm('¿Seguro que deseas eliminar este usuario?')) {
      await supabaseService.deleteUser(id);
      loadAllData();
    }
  };

  // --- Lead Handlers ---
  const handleSaveLead = async (data: Partial<LeadRecord>) => {
    let finalData = { ...data } as LeadRecord;
    if (!data.id) {
      const encryptedId = await supabaseService.generateLeadSHA256(`${data.name}-${Date.now()}`);
      finalData = {
        ...finalData,
        id: Date.now(), // This might be ignored by PG SERIAL/IDENTITY if passed, but Typescript needs number
        encrypted_id: encryptedId,
        scan_count: 0,
        scans: []
      };
    }
    await supabaseService.saveLeadRecord(finalData);
    setIsAddingLead(false);
    setEditingLead(null);
    loadAllData();
  };

  const handleDeleteLead = async (id: number) => {
    if (confirm('¿Eliminar este registro de lead?')) {
      try {
        await supabaseService.deleteLeadRecord(id);
        loadAllData();
      } catch (error: any) {
        console.error("Error deleting lead:", error);
        alert(`Error al eliminar registro: ${error.message || 'Permisos insuficientes'}`);
      }
    }
  };

  const handleResetScans = async (id: number) => {
    if (confirm('¿Reiniciar contador de escaneos?')) {
      const record = leadRecords.find(r => r.id === id);
      if (record) {
        await supabaseService.saveLeadRecord({ ...record, scan_count: 0, scans: [] });
        loadAllData();
      }
    }
  };

  const handleRegenerateId = async (record: LeadRecord) => {
    if (confirm('¿Regenerar SHA-256? El QR anterior dejará de funcionar.')) {
      const encryptedId = await supabaseService.generateLeadSHA256(`${record.name}-${Date.now()}`);
      await supabaseService.saveLeadRecord({ ...record, encrypted_id: encryptedId });
      loadAllData();
    }
  };

  const handleUpdateCampaign = async (campaign: Campaign) => {
    await supabaseService.saveCampaign(campaign);
    loadAllData();
  };

  // --- Derived Data ---
  const getFilteredData = () => {
    let data: any[] = [];
    if (activeTab === 'ventas') data = payments;
    else if (activeTab === 'usuarios') data = users;
    else if (activeTab === 'cupones') data = coupons;
    else if (activeTab === 'empresas') data = companies;
    else if (activeTab === 'promotores') data = promoters;
    else if (activeTab === 'qr') data = materialHistory;

    if (searchQuery) {
      data = data.filter(item => {
        const str = JSON.stringify(item).toLowerCase();
        return str.includes(searchQuery.toLowerCase());
      });
    }

    if (activeTab === 'cupones' && filterStatus !== 'all') {
      data = data.filter(c => c.status === filterStatus);
    }

    return data;
  };

  const filteredData = getFilteredData();
  const totalSales = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalDonated = totalSales * 0.02;
  const totalScans = materialHistory.reduce((acc, m) => acc + (m.scan_count || 0), 0);
  const qrConversion = totalScans > 0 ? ((payments.filter(p => p.tracking_material_id).length / totalScans) * 100).toFixed(1) : '0';

  const getOwnerName = (m: GraphicMaterial) => {
    if (m.owner_type === 'admin') return 'ADMINISTRACIÓN';
    if (m.owner_type === 'company') return companies.find(c => c.id === m.owner_id)?.name || 'EMPRESA DESCONOCIDA';
    if (m.owner_type === 'promoter') return promoters.find(p => p.id === m.owner_id)?.name || 'PROMOTOR DESCONOCIDO';
    return 'GLOBAL';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-bold animate-pulse uppercase tracking-[0.2em] text-[10px]">Inyectando Datos Maestros...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row overflow-x-hidden">

      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        handleLogout={handleLogout}
      />

      {/* Mobile Header Trigger */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-[100] flex items-center px-4 justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-black italic shadow-indigo-200 shadow-lg">R</div>
          <span className="font-bold text-lg tracking-tight text-slate-900">CMR Master</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(true)} className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-indigo-600 active:bg-slate-50 rounded-lg border border-slate-100 transition-colors">
          <i className="fas fa-bars text-lg"></i>
        </button>
      </div>

      {/* Overlay for mobile menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[140] lg:hidden" onClick={() => setIsMobileMenuOpen(false)}></div>
      )}

      {/* Main Content */}
      <main className={`flex-grow pt-20 lg:pt-8 print:p-0 flex flex-col ${activeTab === 'qr' ? 'p-0 h-screen overflow-hidden' : 'p-4 md:p-8'}`}>

        <AdminHeader
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          showNotifications={showNotifications}
          setShowNotifications={setShowNotifications}
          notifications={notifications}
          loadAllData={loadAllData}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          supabaseService={supabaseService}
        />

        {/* --- VIEW ROUTER --- */}
        {activeTab === 'dashboard' && (
          <DashboardView
            totalSales={totalSales}
            users={users}
            totalScans={totalScans}
            qrConversion={qrConversion}
            payments={payments}
            materialHistory={materialHistory}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'portal' && (
          <PortalView
            campaigns={campaigns}
            setEditingCampaign={setEditingCampaign}
            packs={packs}
            setEditingPack={setEditingPack}
            handleDeletePack={handleDeletePack}
          />
        )}

        {activeTab === 'ventas' && (
          <VentasView filteredData={filteredData} users={users} packs={packs} />
        )}

        {activeTab === 'correo' && (
          <MailView emails={emails} />
        )}

        {activeTab === 'reseñas' && (
          <ReviewsView
            reviews={reviews}
            onUpdateReviewStatus={async (id, status) => {
              await supabaseService.updateReviewStatus(id, status);
              loadAllData(true);
            }}
          />
        )}

        {activeTab === 'donaciones' && (
          <DonacionesView
            totalDonated={totalDonated}
            payments={payments}
            users={users}
            coupons={coupons}
            campaigns={campaigns}
            onSaveCampaign={handleUpdateCampaign}
          />
        )}

        {activeTab === 'feedback' && (
          <FeedbackView
            companies={companies}
            promoters={promoters}
            leadRecords={leadRecords}
          />
        )}

        {activeTab === 'usuarios' && (
          <ClientesView
            filteredData={filteredData}
            coupons={coupons}
            payments={payments}
            setActiveTab={setActiveTab}
            setSearchQuery={setSearchQuery}
            onEditUser={setEditingUser}
            onDeleteUser={handleDeleteUser}
            onAddUser={() => setIsAddingUser(true)}
          />
        )}

        {activeTab === 'leads_qr' && (
          <LeadsQRView
            leadRecords={leadRecords}
            setIsAddingLead={setIsAddingLead}
            setSelectedLeadForQR={setSelectedLeadForQR}
            setEditingLead={setEditingLead}
            handleDeleteLead={handleDeleteLead}
            handleResetScans={handleResetScans}
            handleRegenerateId={handleRegenerateId}
            handleSaveLead={handleSaveLead}
          />
        )}

        {activeTab === 'packs' && (
          <PacksView packs={packs} campaigns={campaigns} setEditingPack={setEditingPack} handleDeletePack={handleDeletePack} />
        )}

        {activeTab === 'empresas' && (
          <EmpresasView
            filteredData={filteredData}
            setEditingCompany={setEditingCompany}
            setCompanyStockView={setCompanyStockView}
            onRefresh={() => loadAllData()}
          />
        )}

        {activeTab === 'promotores' && (
          <PromotoresView filteredData={filteredData} setEditingPromoter={setEditingPromoter} />
        )}

        {activeTab === 'qr' && (
          <CanvaEditorView />
        )}

        {activeTab === 'cupones' && (
          <CuponesView
            filteredData={filteredData}
            users={users}
            packs={packs}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            coupons={coupons}
          />
        )}

        {activeTab === 'seguridad' && (
          <AuditView />
        )}
      </main>

      {/* --- EXTERNAL MODALS --- */}
      {
        editingCampaign && (
          <PortalModal
            campaign={editingCampaign}
            onClose={() => setEditingCampaign(null)}
            onSave={handleSaveCampaign}
            setCampaign={setEditingCampaign}
          />
        )
      }

      {
        editingPack && (
          <PackModal
            pack={editingPack}
            onClose={() => setEditingPack(null)}
            onSave={handleSavePack}
            setPack={setEditingPack}
          />
        )
      }

      {
        editingCompany && (
          <CompanyModal
            company={editingCompany}
            onClose={() => setEditingCompany(null)}
            onSave={handleSaveCompany}
            setCompany={setEditingCompany}
          />
        )
      }

      {
        companyStockView && (
          <CompanyStockModal
            view={companyStockView}
            onClose={() => setCompanyStockView(null)}
            onRefresh={() => {
              if (companyStockView) {
                supabaseService.getCompanyStock(companyStockView.company.id).then(stock => {
                  setCompanyStockView({ ...companyStockView, stock });
                });
              }
            }}
          />
        )
      }

      {
        editingPromoter && (
          <PromoterModal
            promoter={editingPromoter}
            onClose={() => setEditingPromoter(null)}
            onSave={handleSavePromoter}
            setPromoter={setEditingPromoter}
          />
        )
      }

      {
        (isAddingUser || editingUser) && (
          <UserModal
            user={editingUser}
            onClose={() => { setEditingUser(null); setIsAddingUser(false); }}
            onSave={handleSaveUser}
          />
        )
      }

      {/* Lead Modals */}
      {
        (isAddingLead || editingLead) && (
          <LeadRecordModal
            initialData={editingLead}
            onClose={() => { setIsAddingLead(false); setEditingLead(null); }}
            onSave={handleSaveLead}
          />
        )
      }

      {
        selectedLeadForQR && (
          <LeadQRModal
            record={selectedLeadForQR}
            onClose={() => setSelectedLeadForQR(null)}
          />
        )
      }

    </div >
  );
};

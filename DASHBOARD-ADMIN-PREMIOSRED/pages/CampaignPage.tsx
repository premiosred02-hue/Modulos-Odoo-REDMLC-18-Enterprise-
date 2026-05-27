import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { supabaseService } from '../services/supabaseService';
import { Campaign, ExtendedPack, Review } from '../types';

export const CampaignPage: React.FC<{ onPackSelect: (pack: ExtendedPack) => void }> = ({ onPackSelect }) => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [packs, setPacks] = useState<ExtendedPack[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const mid = params.get('mid');
    if (mid) {
      sessionStorage.setItem('tracking_material_id', mid);
      supabaseService.incrementScan(mid);
    }

    async function loadData() {
      // 1. Try to fetch specific campaign
      let c = slug ? await supabaseService.getCampaignBySlug(slug) : null;
      let usedSlug = slug;

      // 2. Fallback to 'default' campaign if not found
      if (!c) {
        console.log("Campaign not found, fetching default...");
        c = await supabaseService.getCampaignBySlug('default');
        usedSlug = 'default';
      }

      if (c) {
        setCampaign(c);

        // 3. Fetch Packs for this campaign
        const p = await supabaseService.getAllPacks(); // Or getPacksByCampaignId if strictly filtered. 
        // For 'default', we might want to show ALL active packs or specific ones.
        // If it's the default campaign, maybe show packs linked to it?
        // Let's filter by campaign_id as usual.
        setPacks(p.filter(pk => pk.campaign_id === c!.id && pk.active));

        // 4. Fetch Reviews (Generic or specific?)
        // If campaign has testimonials, use them? Or fetch from reviews table
        // For now, let's fetch approved reviews from the system
        const r = await supabaseService.getAllReviews();
        setReviews(r.filter(rv => rv.status === 'approved').slice(0, 4));
      }
      setLoading(false);
    }
    loadData();
  }, [slug, location.search]);

  const handleSelect = (pack: ExtendedPack) => {
    onPackSelect(pack);
    navigate('/checkout');
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] gap-6">
      <div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin"></div>
      <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Cargando Experiencia...</p>
    </div>
  );

  // If even 'default' is not found, show a critical error or specific message
  if (!campaign) return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-8">
      <h1 className="text-4xl font-black text-slate-900 mb-4">¡Vaya!</h1>
      <p className="text-slate-500 mb-8">No hemos encontrado la campaña que buscas y no hay una configuración por defecto.</p>
      <button onClick={() => navigate('/admin-login')} className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold">Ir al Panel de Administración</button>
    </div>
  );

  const defaultCharities = [
    { name: 'CRUZ ROJA', color: 'bg-[#9b1d22]', icon: 'fa-plus' },
    { name: 'CONTRA EL CÁNCER', color: 'bg-[#e77494]', icon: 'fa-ribbon' },
    { name: 'CÁRITAS', color: 'bg-[#b6151b]', icon: 'fa-hand-holding-heart' },
    { name: 'MANOS UNIDAS', color: 'bg-[#005c8a]', icon: 'fa-hands-holding-circle' },
    { name: 'IGLESIA', color: 'bg-[#8d2a71]', icon: 'fa-church' }
  ];

  const charitiesToDisplay = (campaign.charities && campaign.charities.length > 0) ? campaign.charities : defaultCharities;

  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 overflow-hidden bg-white">
        <div className="max-w-4xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-3 px-6 py-1.5 rounded-full text-white text-[10px] font-black uppercase tracking-widest mb-12 bg-[#0a1128]">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
            {campaign.hero_badge || "OPORTUNIDAD FINAL: SORTEO DE 20.000€"}
          </div>

          <h1 className="text-7xl md:text-[6.5rem] font-black text-[#0a1128] tracking-tight leading-[0.9] mb-16 uppercase">
            {campaign.hero_title
              ? <span dangerouslySetInnerHTML={{ __html: campaign.hero_title.replace(/<br\s*\/?>/gi, '<br/>') }} />
              : <>EL AHORRO QUE<br />CAMBIA VIDAS.</>}
          </h1>

          <div className="mb-24">
            <h2 className="text-3xl font-black text-[#0a1128] mb-4">{campaign.charity_title || "Unidos por una causa común"}</h2>
            <p className="text-slate-400 font-medium text-sm">
              {campaign.charity_description || `El ${(campaign.charity_percentage || 2)}% de cada participación se destina a causas benéficas:`}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-5xl mx-auto">
            {charitiesToDisplay.map((charity, i) => (
              <div key={i} className={`${charity.color} text-white p-4 h-24 flex items-center justify-center gap-3 rounded-sm`}>
                {/* Fallback for icon if it's a string, otherwise use FontAwesome class */}
                <i className={`fas ${charity.icon} text-2xl`}></i>
                <span className="text-[10px] font-black leading-tight text-left">{charity.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packs Selection */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="mb-12">
          <h2 className="text-3xl font-black text-slate-900 mb-2">Elige tu Pack de Beneficios</h2>
          <p className="text-slate-400 font-medium text-sm">Todos los packs incluyen acceso a premios a repartir valorados en 20.000 Euros</p>
        </div>

        <div className="space-y-6">
          {packs.length === 0 ? (
            <div className="text-center p-10 border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
              No hay packs activos disponibles en este momento.
            </div>
          ) : (
            packs.map((pack) => (
              <div
                key={pack.id}
                className="border-4 rounded-xl overflow-hidden cursor-pointer hover:scale-[1.01] transition-transform shadow-md group"
                style={{ borderColor: pack.color || '#000' }}
                onClick={() => handleSelect(pack)}
              >
                <div className="text-white font-black py-2 px-6 flex justify-center text-sm tracking-widest uppercase" style={{ backgroundColor: pack.color || '#000' }}>
                  {pack.name}
                </div>
                <div className="flex flex-col md:row items-center p-6 gap-8 bg-white md:flex-row">
                  <div className="w-32 flex justify-center border-r border-slate-100 pr-8">
                    {/* Try to match brand/logo content */}
                    <i className={`fab ${pack.logo || 'fa-tag'} text-7xl text-slate-900 group-hover:text-orange-500 transition-colors`}></i>
                  </div>

                  <div className="flex-grow">
                    <ul className="space-y-2">
                      {(pack.features || []).map((line, i) => (
                        <li key={i} className="text-[11px] font-bold text-slate-700 flex items-start gap-2">
                          <span className="text-lg leading-none mt-[-2px]">{i + 1}</span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col items-center justify-center bg-slate-50 rounded-xl p-4 min-w-[120px]" style={{ color: pack.color || '#000' }}>
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">PRECIO</span>
                    <div className="flex items-start">
                      <span className="text-6xl font-black leading-none">{pack.price}</span>
                      <span className="text-2xl font-black mt-2">€</span>
                    </div>
                  </div>
                </div>
              </div>
            )))}
        </div>
      </section>

      {/* Allied Brands */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h3 className="text-2xl font-black text-slate-900 mb-2 font-outfit uppercase tracking-tighter">Conoce nuestras marcas aliadas</h3>
        <p className="text-slate-400 font-medium text-sm mb-12">Marcas que marcan la diferencia...</p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-12 items-center opacity-40 grayscale group hover:grayscale-0 transition-all duration-700">
          {/* Static Brands for visual appeal, or could be dynamic if needed */}
          <div className="flex flex-col items-center">
            <span className="font-black text-2xl tracking-tighter">GALP<span className="text-orange-500">.</span></span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-serif text-3xl font-bold tracking-widest uppercase">ZARA</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-black text-2xl tracking-tighter text-rose-500">DRUNI</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-black text-3xl text-red-600">RIU</span>
          </div>
          <div className="flex flex-col items-center">
            <i className="fab fa-apple text-4xl"></i>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="max-w-6xl mx-auto px-6 py-20 bg-slate-50/50 rounded-3xl mb-12">
        <h3 className="text-2xl font-black text-slate-900 mb-2 font-outfit uppercase tracking-tighter">Ganadores Reseñas</h3>
        <p className="text-slate-400 font-medium text-sm mb-12">Seguro, rápido y muy divertido.</p>

        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
          {reviews.length === 0 ? (
            <p className="text-slate-400 italic">No hay reseñas disponibles aún.</p>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="border-2 border-slate-100 rounded-3xl p-8 bg-white shadow-sm hover:shadow-md transition-shadow">
                <p className="font-bold text-slate-800 mb-6 italic text-lg leading-relaxed">"{rev.comment}"</p>
                <div className="flex gap-1 text-yellow-400 text-sm mb-2">
                  {[...Array(rev.rating || 5)].map((_, i) => (
                    <i key={i} className="fas fa-star"></i>
                  ))}
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">- {rev.user_name}</p>
              </div>
            )))}
        </div>
      </section>

      {/* Simple Contact Form */}
      <section className="py-20 px-6 bg-slate-50 border-t border-slate-200">
        <div className="max-w-xl mx-auto text-center">
          <h3 className="text-2xl font-black text-slate-800 mb-2 uppercase tracking-tight">Contactar Ahora</h3>
          <p className="text-slate-500 text-sm font-medium mb-8">Envíanos un mensaje y te responderemos en breve.</p>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const name = formData.get('name') as string;
              const email = formData.get('email') as string;
              const phone = formData.get('phone') as string;
              const subject = formData.get('subject') as string;
              const message = formData.get('message') as string;

              // Find Button and Update State
              const btn = e.currentTarget.querySelector('button');
              const originalText = btn ? btn.innerText : 'ENVIAR MENSAJE';
              if (btn) { btn.disabled = true; btn.innerText = 'ENVIANDO...'; }

              try {
                // Call Secure RPC via Service
                await supabaseService.submitContact(name, email, phone, subject, message);
                alert('Mensaje enviado. Nuestro equipo contactará contigo pronto.');
                (e.target as HTMLFormElement).reset();
              } catch (err: any) {
                console.error(err);
                alert('Hubo un error al enviar: ' + err.message);
              } finally {
                if (btn) { btn.disabled = false; btn.innerText = originalText; }
              }
            }}
            className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-left space-y-4"
          >
            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 pl-1">Tu Nombre</label>
              <input type="text" name="name" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none focus:border-orange-500 transition-colors" placeholder="Ej: Juan Pérez" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 pl-1">Correo Electrónico</label>
                <input type="email" name="email" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none focus:border-orange-500 transition-colors" placeholder="ejemplo@email.com" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 pl-1">Teléfono</label>
                <input type="tel" name="phone" required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none focus:border-orange-500 transition-colors" placeholder="+34 600 000 000" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 pl-1">Asunto</label>
              <select name="subject" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 outline-none focus:border-orange-500 transition-colors">
                <option value="Soporte Cliente">Soporte al Cliente</option>
                <option value="Empresas">Soy una Empresa</option>
                <option value="Promotores">Soy Promotor</option>
                <option value="Otro">Otro Asunto</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 pl-1">Mensaje</label>
              <textarea name="message" required rows={3} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 outline-none focus:border-orange-500 transition-colors resize-none" placeholder="¿En qué podemos ayudarte?"></textarea>
            </div>

            <button type="submit" className="w-full py-4 bg-slate-900 text-white font-black uppercase tracking-widest text-xs rounded-lg hover:bg-orange-600 transition-colors shadow-lg">
              ENVIAR MENSAJE
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};

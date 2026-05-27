import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { supabaseService } from '../services/supabaseService';
import { Campaign, ExtendedPack } from '../types';

// CampaignPage.tsx
export const CampaignPage: React.FC<{ onPackSelect: (pack: ExtendedPack) => void }> = ({ onPackSelect }) => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [packs, setPacks] = useState<ExtendedPack[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const mid = params.get('mid');
    if (mid) {
      sessionStorage.setItem('tracking_material_id', mid);
      supabaseService.incrementScan(mid);
    }

    async function loadData() {
      if (!slug) return;
      try {
        const c = await supabaseService.getCampaignBySlug(slug);
        if (c) {
          setCampaign(c);
          const p = await supabaseService.getAllPacks();
          setPacks(p.filter(pk => pk.campaign_id === c.id));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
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
      <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Verificando Promoción...</p>
    </div>
  );

  if (!campaign) return <div className="text-center py-32">Campaña No Encontrada</div>;

  return (
    <div className="bg-white min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 overflow-hidden bg-white">
        <div className="max-w-4xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-3 px-6 py-1.5 rounded-full text-white text-[10px] font-black uppercase tracking-widest mb-12 bg-[#0a1128]">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
            {campaign.hero_badge || "OPORTUNIDAD FINAL: SORTEO DE 20.000€"}
          </div>

          <h1 className="text-7xl md:text-[6.5rem] font-black text-[#0a1128] tracking-tight leading-[0.9] mb-16">
            EL AHORRO QUE<br />CAMBIA VIDAS.
          </h1>

          <div className="mb-24">
            <h2 className="text-3xl font-black text-[#0a1128] mb-4">Unidos por una causa común</h2>
            <p className="text-slate-400 font-medium text-sm">
              {campaign.charity_description || `El ${(campaign.charity_percentage || 2)}% de cada participación se destina a causas benéficas:`}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-5xl mx-auto">
            {[
              { name: 'CRUZ ROJA', color: 'bg-[#9b1d22]', icon: 'fa-plus' },
              { name: 'CONTRA EL CÁNCER', color: 'bg-[#e77494]', icon: 'fa-ribbon' },
              { name: 'CÁRITAS', color: 'bg-[#b6151b]', icon: 'fa-hand-holding-heart' },
              { name: 'MANOS UNIDAS', color: 'bg-[#005c8a]', icon: 'fa-hands-holding-circle' },
              { name: 'IGLESIA', color: 'bg-[#8d2a71]', icon: 'fa-church' }
            ].map((charity, i) => (
              <div key={i} className={`${charity.color} text-white p-4 h-24 flex items-center justify-center gap-3 rounded-sm`}>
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
          {[
            { id: 1, name: 'PACK TECNOLOGÍA', color: '#f97316', brand: 'APPLE', price: 6, logo: 'fa-apple', items: ['2 Códigos de Ahorro de 10 Cent € /litro en GASOLINERAS GALP.com', 'Bono de 2 Noches de hotel Válido para 2 Pers (Sólo Alojamiento gratuito).', 'Cupón Desc. Del 15% en Productos APPLE.com', '2 Códigos gratis para el SORTEO de productos valorados en 3.500 € canjeables en APPLE.com'] },
            { id: 2, name: 'PACK MODA', color: '#22c55e', brand: 'ZARA', price: 7, logo: 'fa-shirt', items: ['3 Códigos de Ahorro de 10 Cent € /litro en GASOLINERAS GALP.com', 'Bono de 2 Noches de hotel Válido para 2 Pers (Sólo Alojamiento gratuito).', 'Cupón Desc. Del 15% en Productos ZARA.com', '3 Códigos gratis para el SORTEO de productos valorados en 4.500 € canjeables en ZARA.com'] },
            { id: 3, name: 'PACK COSMETICA', color: '#3b82f6', brand: 'DRUNI', price: 8, logo: 'fa-flask', items: ['4 Códigos de Ahorro de 10 Cent € /litro en GASOLINERAS GALP.com', 'Bono de 2 Noches de hotel Válido para 2 Pers (Sólo Alojamiento gratuito).', 'Cupón Desc. Del 15% en Productos DRUNI.com', '4 Códigos gratis para el SORTEO de productos valorados en 5.500 € canjeables en DRUNI.com'] },
            { id: 4, name: 'PACK CARIBE Todo incluido 7 noches/9 días 2 pers', color: '#e11d48', brand: 'RIU', price: 9, logo: 'fa-palmtree', items: ['6 Códigos de Ahorro de 10 Cent € /litro en GASOLINERAS GALP.com', 'Bono de 2 Noches de hotel Válido para 2 Pers (Sólo Alojamiento gratuito).', 'Cupón Desc. Del 15% en Productos RIU.com'] }
          ].map((item) => (
            <div
              key={item.id}
              className="border-4 rounded-xl overflow-hidden cursor-pointer hover:scale-[1.01] transition-transform shadow-md"
              style={{ borderColor: item.color }}
              onClick={() => {
                const realPack = packs.find(p => p.name.includes(item.brand)) || packs[0];
                if (realPack) handleSelect(realPack);
              }}
            >
              <div className="text-white font-black py-2 px-6 flex justify-center text-sm tracking-widest" style={{ backgroundColor: item.color }}>
                {item.name}
              </div>
              <div className="flex flex-col md:row items-center p-6 gap-8 bg-white md:flex-row">
                <div className="w-32 flex justify-center border-r border-slate-100 pr-8">
                  <i className={`fab ${item.logo === 'fa-apple' ? 'fa-apple' : item.logo === 'fa-shirt' ? 'fa-zara' : item.logo === 'fa-flask' ? 'fa-dropbox' : 'fa-fort-awesome'} text-7xl text-slate-900`}></i>
                  {item.brand === 'ZARA' && <span className="font-serif text-3xl font-bold">ZARA</span>}
                  {item.brand === 'DRUNI' && <span className="font-bold text-3xl text-rose-500 tracking-tighter">DRUNI</span>}
                  {item.brand === 'RIU' && <span className="font-bold text-3xl text-red-600">RIU</span>}
                  {item.brand === 'APPLE' && <i className="fab fa-apple text-7xl"></i>}
                </div>

                <div className="flex-grow">
                  <ul className="space-y-2">
                    {item.items.map((line, i) => (
                      <li key={i} className="text-[11px] font-bold text-slate-700 flex items-start gap-2">
                        <span className="text-lg leading-none mt-[-2px]">{i + 1}</span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col items-center justify-center bg-slate-50 rounded-xl p-4 min-w-[120px]" style={{ color: item.color }}>
                  <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">PRECIO</span>
                  <div className="flex items-start">
                    <span className="text-6xl font-black leading-none">{item.price}</span>
                    <span className="text-2xl font-black mt-2">€</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Allied Brands */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h3 className="text-2xl font-black text-slate-900 mb-2 font-outfit uppercase tracking-tighter">Conoce nuestras marcas aliadas</h3>
        <p className="text-slate-400 font-medium text-sm mb-12">Marcas que marcan la diferencia...</p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-12 items-center opacity-40 grayscale group hover:grayscale-0 transition-all duration-700">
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
          {[
            "Fácil, rápido y, sobre todo, real. ¡Muy recomendado!",
            "Increíble la rapidez con la que recibí el cupón.",
            "Los descuentos en Galp son una maravilla hoy en día.",
            "Me tocó un bono de hotel y ya tengo mi reserva hecha.",
            "Totalmente fiable, el proceso de pago es muy seguro.",
            "La mejor forma de ahorrar y ayudar a la vez."
          ].map((text, i) => (
            <div key={i} className="border-2 border-slate-100 rounded-3xl p-8 bg-white shadow-sm hover:shadow-md transition-shadow">
              <p className="font-bold text-slate-800 mb-6 italic text-lg leading-relaxed">"{text}"</p>
              <div className="flex gap-1 text-yellow-400 text-sm">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Join Team */}
      <section className="max-w-6xl mx-auto px-6 py-20 mb-20">
        <h3 className="text-2xl font-black text-slate-900 mb-2">Te interesa formar parte de nuestro equipo</h3>
        <p className="text-slate-400 font-medium text-sm mb-8">Contáctanos</p>
        <button className="px-10 py-4 bg-[#0a1128] text-white text-[10px] font-black uppercase tracking-widest rounded-sm hover:bg-orange-600 transition-colors">
          SOLICITAR INFORMACIÓN
        </button>
      </section>
    </div>
  );
};

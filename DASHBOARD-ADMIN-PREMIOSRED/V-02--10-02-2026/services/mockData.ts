
import { Campaign, Pack, ExtendedPack, Email, Review } from '../types';

// ... (existing mock data)

export const MOCK_REVIEWS: Review[] = [
  {
    id: 'r1',
    user_name: 'Carlos Mendoza',
    rating: 5,
    comment: 'Excelente servicio, el cupón de Apple funcionó a la primera y el proceso fue muy transparente.',
    category: 'servicio',
    status: 'approved',
    created_at: new Date(Date.now() - 172800000).toISOString()
  },
  {
    id: 'r2',
    user_name: 'Elena Rodríguez',
    rating: 4,
    comment: 'Me encanta la iniciativa solidaria. Es genial poder ahorrar y ayudar al mismo tiempo.',
    category: 'promocion',
    status: 'approved',
    created_at: new Date(Date.now() - 345600000).toISOString()
  },
  {
    id: 'r3',
    user_name: 'Roberto Sánchez',
    rating: 3,
    comment: 'El portal es un poco lento en el móvil, pero las ofertas merecen la pena.',
    category: 'app',
    status: 'pending',
    created_at: new Date().toISOString()
  }
];

// ... (existing mock campaigns and packs)

export const MOCK_EMAILS: Email[] = [
  {
    id: 'e1',
    sender_name: 'Tech Solutions SL',
    sender_email: 'info@techsolutions.com',
    receiver_email: 'admin@premiosred.com',
    subject: 'Solicitud de alta como Empresa Colaboradora',
    content: 'Hola, estamos interesados en integrar nuestros cupones de descuento en vuestro portal. ¿Podríais enviarnos las condiciones para empresas?',
    created_at: new Date().toISOString(),
    status: 'unread',
    category: 'empresa'
  },
  {
    id: 'e2',
    sender_name: 'Juan Pérez',
    sender_email: 'juan.perez@email.com',
    receiver_email: 'admin@premiosred.com',
    subject: 'Duda sobre el sorteo de 20.000€',
    content: 'Buenas tardes, acabo de adquirir el Pack Caribe pero no me ha llegado el código de confirmación al móvil. ¿Podéis ayudarme?',
    created_at: new Date(Date.now() - 3600000).toISOString(),
    status: 'read',
    category: 'cliente'
  },
  {
    id: 'e3',
    sender_name: 'María García',
    sender_email: 'm.garcia_promotor@red.es',
    receiver_email: 'admin@premiosred.com',
    subject: 'Reporte de ventas Zona Norte - Enero',
    content: 'Adjunto el reporte de ventas de la zona norte. Hemos tenido un incremento del 15% gracias a los nuevos carteles QR.',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    status: 'sent',
    category: 'promotor'
  }
];

export const MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: 'premios-red-2024',
    name: 'PremiosRed.com - Gran Promoción',
    slug: 'premios-red',
    description: 'Invierte, ahorra y gana con nuestras marcas aliadas. Participa en el sorteo de 20.000 €.',
    active: true,
    starts_at: '2024-01-01T00:00:00Z',
    ends_at: '2026-12-22T12:00:00Z',
    image_url: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=1200',
    solidarity_text: 'Producto Solidario: Donamos 0,10€ por ticket a la lucha contra el Cáncer',
    charity_percentage: 2,
    charities: [
      { id: '1', name: '🎗️ CÁNCER', cause: 'Investigación Oncológica', icon: 'fa-ribbon', color: 'bg-rose-50 text-rose-600' },
      { id: '2', name: '🏠 SOCIAL', cause: 'Ayuda a Familias', icon: 'fa-house', color: 'bg-indigo-50 text-indigo-600' },
      { id: '3', name: '🥣 HAMBRE', cause: 'Bancos de Alimentos', icon: 'fa-bowl-food', color: 'bg-amber-50 text-amber-600' },
      { id: '4', name: '⛪ IGLESIA', cause: 'Obra Social Cristiana', icon: 'fa-church', color: 'bg-slate-50 text-slate-600' }
    ]
  }
];

export const MOCK_PACKS: ExtendedPack[] = [
  {
    id: 'p-tech',
    campaign_id: 'premios-red-2024',
    name: 'PACK TECNOLOGÍA',
    price: 6,
    coupons_quantity: 2,
    raffles_quantity: 2,
    active: true,
    description: 'Y lo que te ahorras si lo compras',
    brand: 'APPLE',
    color: '#F05023',
    logo: 'fab fa-apple',
    image_url: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&q=80&w=800',
    features: [
      '2 Códigos de Ahorro de (12 Cent €/L) en combustible en GASOLINERAS GALP.com',
      '1 Bono de 2 Noches de hotel Válido para 2 Pers (Solo alojamiento gratuito).',
      '1 Cupón Desc. Del 5% en Web/Tienda en APPLE.com',
      '2 Participaciones gratis para el SORTEO de productos valorados en 3500 € a consumir en APPLE.com'
    ]
  },
  {
    id: 'p-moda',
    campaign_id: 'premios-red-2024',
    name: 'PACK MODA',
    price: 7,
    coupons_quantity: 3,
    raffles_quantity: 3,
    active: true,
    description: 'Y lo que te ahorras si lo compras',
    brand: 'ZARA',
    color: '#4CAF50',
    logo: 'fas fa-tshirt',
    image_url: 'https://images.unsplash.com/photo-1539109132382-381bb3f1c2b3?auto=format&fit=crop&q=80&w=800',
    features: [
      '3 Códigos de Ahorro de (12 Cent €/L) en combustible en GASOLINERAS GALP.com',
      '2 Bonos de 2 Noches de hotel Válido para 2 Pers (Solo alojamiento gratuito).',
      '1 Cupón Desc. Del 5% en Web/Tienda en ZARA.com',
      '3 Participaciones gratis para el SORTEO de productos valorados en 4500 € a consumir en ZARA.com'
    ]
  },
  {
    id: 'p-cosmetica',
    campaign_id: 'premios-red-2024',
    name: 'PACK COSMETICA',
    price: 8,
    coupons_quantity: 4,
    raffles_quantity: 4,
    active: true,
    description: 'Y lo que te ahorras si lo compras',
    brand: 'DRUNI',
    color: '#2196F3',
    logo: 'fas fa-magic',
    image_url: 'https://images.unsplash.com/photo-1596462502278-27bfdc4033c8?auto=format&fit=crop&q=80&w=800',
    features: [
      '4 Códigos de Ahorro de (12 Cent €/L) en combustible en GASOLINERAS GALP.com',
      '3 Bonos de 2 Noches de hotel Válido para 2 Pers (Solo alojamiento gratuito).',
      '1 Cupón Desc. Del 5% en Web/Tienda en DRUNI.com',
      '4 Participaciones gratis para el SORTEO de productos valorados en 5500 € a consumir en DRUNI.com'
    ]
  },
  {
    id: 'p-caribe',
    campaign_id: 'premios-red-2024',
    name: 'PACK CARIBE',
    price: 9,
    coupons_quantity: 5,
    raffles_quantity: 5,
    active: true,
    description: 'Todo incluido 7 noches/9 días 2 pers',
    brand: 'RIU',
    color: '#E91E63',
    logo: 'fas fa-palmtree',
    image_url: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&q=80&w=800',
    features: [
      '5 Códigos de Ahorro de (12 Cent €/L) en combustible en GASOLINERAS GALP.com',
      '4 Bonos de 2 Noches de hotel Válido para 2 Pers (Solo alojamiento gratuito).',
      '1 Cupón Desc. Del 5% en Web/Tienda en RIU.com',
      '5 Participaciones gratis para el SORTEO de productos valorados en 6500 € a consumir en RIU.com'
    ]
  }
];

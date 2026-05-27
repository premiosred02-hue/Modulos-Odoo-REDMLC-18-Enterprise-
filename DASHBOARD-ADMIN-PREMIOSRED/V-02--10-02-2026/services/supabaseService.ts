
import { Campaign, Pack, User, Coupon, Payment, Company, Promoter, CompanyCoupon, GraphicMaterial, Recommendation, ExtendedPack, LeadRecord, Email, Review } from '../types';
import { MOCK_CAMPAIGNS, MOCK_PACKS, MOCK_EMAILS, MOCK_REVIEWS } from './mockData';

const RECOMMENDATIONS: Recommendation[] = [
  // --- Títulos (Title) ---
  { id: 't1', targetField: 'title', category: 'Impulso', title: 'TU AHORRO TIENE PREMIO: ¡GANA 20.000€!', description: 'Enfoque directo en el beneficio económico.', impact: 'high' },
  { id: 't2', targetField: 'title', category: 'Oportunidad', title: 'INVIERTE EN TI, AHORRA EN TUS MARCAS', description: 'Atrae a clientes que buscan valor real.', impact: 'medium' },
  { id: 't3', targetField: 'title', category: 'Exclusivo', title: 'EL CLUB VIP DE LOS QUE SABEN AHORRAR', description: 'Fomenta el sentido de pertenencia.', impact: 'high' },
  { id: 't4', targetField: 'title', category: 'Acción', title: 'HAZ QUE TU DINERO TRABAJE PARA TI', description: 'Enfoque en rentabilidad del cupón.', impact: 'high' },
  { id: 't5', targetField: 'title', category: 'Emoción', title: 'CUMPLIR TUS SUEÑOS CUESTA MENOS HOY', description: 'Conexión emocional con el ahorro.', impact: 'medium' },
  { id: 't6', targetField: 'title', category: 'Directo', title: 'SÚMATE AL MOVIMIENTO DEL AHORRO INTELIGENTE', description: 'Llamada a la comunidad.', impact: 'high' },
  { id: 't7', targetField: 'title', category: 'Miedo', title: 'NO DEJES QUE OTROS SE LLEVEN TU PREMIO', description: 'Enfoque en pérdida de oportunidad.', impact: 'medium' },
  { id: 't8', targetField: 'title', category: 'Promesa', title: 'TU PRÓXIMO COCHE PODRÍA COSTARTE 10€', description: 'Promesa de gran premio por poca inversión.', impact: 'high' },
  { id: 't9', targetField: 'title', category: 'Lógica', title: 'LA FORMA MÁS RÁPIDA DE RECUPERAR TUS COMPRAS', description: 'Venta racional.', impact: 'medium' },
  { id: 't10', targetField: 'title', category: 'Navidad', title: 'ESTA NAVIDAD, EL GORDO PASA POR PREMIOSRED', description: 'Contextual para sorteos de fin de año.', impact: 'high' },
  { id: 't11', targetField: 'title', category: 'Impacto', title: 'RECUPERA EL 100% DE TU INVERSIÓN EN GALP', description: 'Beneficio específico de marca.', impact: 'high' },
  { id: 't12', targetField: 'title', category: 'Curiosidad', title: '¿POR QUÉ TODOS ESTÁN COMPRANDO CUPONES RED?', description: 'Genera intriga y clic.', impact: 'medium' },
  { id: 't13', targetField: 'title', category: 'Éxito', title: 'TU HISTORIA DE ÉXITO COMIENZA CON UN TICKET', description: 'Positivismo extremo.', impact: 'medium' },
  { id: 't14', targetField: 'title', category: 'Seguridad', title: 'AHORRO GARANTIZADO Y SORTEO ANTE NOTARIO', description: 'Genera confianza legal.', impact: 'high' },
  { id: 't15', targetField: 'title', category: 'Futuro', title: 'ASEGURA TUS REGALOS CON NUESTRA BÓVEDA', description: 'Planificación de consumo.', impact: 'medium' },
  { id: 't16', targetField: 'title', category: 'Libertad', title: 'VIVE SIN PREOCUPACIONES CON PREMIOSRED', description: 'Enfoque en libertad financiera.', impact: 'low' },
  { id: 't17', targetField: 'title', category: 'Ganancia', title: 'TRANSFORMA 20€ EN UNA FORTUNA DE 20.000€', description: 'Comparativa de inversión.', impact: 'high' },
  { id: 't18', targetField: 'title', category: 'Estatus', title: 'ÚNETE A LA ELITE DE LOS AHORRADORES', description: 'Enfoque aspiracional.', impact: 'medium' },
  { id: 't19', targetField: 'title', category: 'Descubrimiento', title: 'EL SECRETO MEJOR GUARDADO DEL AHORRO ESPAÑOL', description: 'Misterio nacional.', impact: 'medium' },
  { id: 't20', targetField: 'title', category: 'Regalo', title: 'DALE A TU FAMILIA LA SORPRESA QUE MERECEN', description: 'Enfoque en seres queridos.', impact: 'high' },
  { id: 't21', targetField: 'title', category: 'Poder', title: 'TOMA EL CONTROL DE TU ECONOMÍA DOMÉSTICA', description: 'Empoderamiento del usuario.', impact: 'medium' },
  { id: 't22', targetField: 'title', category: 'Velocidad', title: 'TU DINERO SE MULTIPLICA EN SEGUNDOS', description: 'Enfoque en rapidez.', impact: 'high' },
  { id: 't23', targetField: 'title', category: 'Destino', title: 'EL DESTINO TE HA PUESTO ESTE TICKET DELANTE', description: 'Enfoque místico.', impact: 'low' },
  { id: 't24', targetField: 'title', category: 'Revolución', title: 'LA REVOLUCIÓN DEL CONSUMO SOLIDARIO', description: 'Enfoque moderno.', impact: 'high' },
  { id: 't25', targetField: 'title', category: 'Victoria', title: 'SÉ EL PRÓXIMO GRAN GANADOR DE PREMIOSRED', description: 'Fomento de la victoria.', impact: 'high' },
  // ... (añadir más si es necesario para llegar a 40+)

  // --- Ganchos (Badge) ---
  { id: 'b1', targetField: 'badge', category: 'Urgencia', title: '¡SOLO QUEDAN 48 HORAS!', description: 'Crea urgencia inmediata.', impact: 'high' },
  { id: 'b2', targetField: 'badge', category: 'Social', title: 'CAMPAÑA 100% SOLIDARIA', description: 'Destaca el valor ético.', impact: 'medium' },
  { id: 'b3', targetField: 'badge', category: 'Impacto', title: 'MÁS DE 12.000€ ENTREGADOS', description: 'Prueba social real.', impact: 'high' },
  { id: 'b4', targetField: 'badge', category: 'Exclusivo', title: 'EDICIÓN LIMITADA SORTEO', description: 'Sensación de escasez.', impact: 'medium' },
  { id: 'b5', targetField: 'badge', category: 'Éxito', title: '¡3 GANADORES ESTA SEMANA!', description: 'Prueba de victorias recientes.', impact: 'high' },
  { id: 'b6', targetField: 'badge', category: 'Oficial', title: 'SORTEO CERTIFICADO ANTE NOTARIO', description: 'Validación legal.', impact: 'high' },
  { id: 'b7', targetField: 'badge', category: 'Popular', title: 'EL PACK MÁS VENDIDO DEL MES', description: 'Influencia de grupo.', impact: 'medium' },
  { id: 'b8', targetField: 'badge', category: 'Liquidación', title: '¡ÚLTIMOS PAQUETES DISPONIBLES!', description: 'Escasez de stock.', impact: 'high' },
  { id: 'b9', targetField: 'badge', category: 'Nuevo', title: 'NUEVA MARCA DISPONIBLE: APPLE', description: 'Novedad en catálogo.', impact: 'medium' },
  { id: 'b10', targetField: 'badge', category: 'VIP', title: 'ACCESO EXCLUSIVO PARA SOCIOS', description: 'Segmentación premium.', impact: 'low' },
  { id: 'b11', targetField: 'badge', category: 'Promo', title: '2X1 EN PARTICIPACIONES HOY', description: 'Incentivo de venta.', impact: 'high' },
  { id: 'b12', targetField: 'badge', category: 'Hoy', title: '¡ACTIVA TU SUERTE EN 2 MINUTOS!', description: 'Facilidad de uso.', impact: 'medium' },
  { id: 'b13', targetField: 'badge', category: 'Global', title: 'UN MOVIMIENTO CON +50.000 CLIENTES', description: 'Escalabilidad.', impact: 'medium' },
  { id: 'b14', targetField: 'badge', category: 'Cero Riesgo', title: 'COMPRA SEGURA 100% GARANTIZADA', description: 'Mitigación de miedo.', impact: 'high' },
  { id: 'b15', targetField: 'badge', category: 'Flash', title: 'VENTA FLASH: DESCUENTO EXTRA', description: 'Reacción rápida.', impact: 'high' },

  // --- Subtítulos/Texto (Subtitle) ---
  { id: 's1', targetField: 'subtitle', category: 'Lógica', title: 'Compra hoy tus cupones de Zara y Apple y recupera tu inversión participando en el sorteo de Navidad.', description: 'Venta racional.', impact: 'medium' },
  { id: 's2', targetField: 'subtitle', category: 'Emoción', title: 'Tu participación es el motor del cambio. Disfruta de descuentos increíbles mientras transformas vidas.', description: 'Conexión emocional.', impact: 'high' },
  { id: 's3', targetField: 'subtitle', category: 'Resultado', title: 'Multiplica tu dinero comprando cupones de tus tiendas favoritas y entra en el sorteo de 20.000€.', description: 'Enfoque en beneficio.', impact: 'high' },
  { id: 's4', targetField: 'subtitle', category: 'Acción', title: 'No dejes pasar la oportunidad. El mayor bote de PremiosRed te espera. ¡Cada participación cuenta!', description: 'Llamada persuasiva.', impact: 'medium' },
  { id: 's5', targetField: 'subtitle', category: 'Crecimiento', title: 'Únete a miles de personas que ya están ahorrando de forma inteligente cada mes.', description: 'Crecimiento de red.', impact: 'medium' },
  { id: 's6', targetField: 'subtitle', category: 'Simple', title: 'Elige tu pack, obtén tus cupones y prepárate para ganar. Así de fácil, así de RED.', description: 'Proceso simplificado.', impact: 'medium' },
  { id: 's7', targetField: 'subtitle', category: 'Misión', title: 'Nuestra misión es que cada euro que gastes tenga un propósito social y una recompensa para ti.', description: 'Visión corporativa.', impact: 'high' },
  { id: 's8', targetField: 'subtitle', category: 'Exclusividad', title: 'Desbloquea descuentos que no encontrarás en ningún otro lugar y apuesta por tu futuro.', description: 'Valor único.', impact: 'high' },

  // --- Solidaridad (Charity) ---
  { id: 'c1', targetField: 'charity', category: 'Transparencia', title: 'Compromiso Total: Auditamos cada céntimo que destinamos a nuestras 4 causas oficiales.', description: 'Confianza absoluta.', impact: 'medium' },
  { id: 'c2', targetField: 'charity', category: 'Propósito', title: 'Juntos somos más fuertes. Tu ticket es una herramienta de lucha contra el cáncer y el hambre.', description: 'Unión colectiva.', impact: 'high' },
  { id: 'c3', targetField: 'charity', category: 'Impacto', title: 'Tu solidaridad genera resultados reales: +150 proyectos financiados este año.', description: 'Datos concretos.', impact: 'high' },
  { id: 'c4', targetField: 'charity', category: 'Ética', title: 'Compra con valores. En PremiosRed el beneficio es para todos, especialmente los más vulnerables.', description: 'Enfoque ético.', impact: 'medium' },
  { id: 'c5', targetField: 'charity', category: 'Cercanía', title: 'Causas locales, impacto global. Ayudamos a tu comunidad con cada participación.', description: 'Impacto local.', impact: 'medium' },
  { id: 'c6', targetField: 'charity', category: 'Futuro', title: 'Sembrando esperanza. Tu contribución hoy pavimenta el camino para un mañana sin desigualdad.', description: 'Visión a largo plazo.', impact: 'high' },
  { id: 'c7', targetField: 'charity', category: 'Gratitud', title: 'Gracias por ser el motor del cambio. Tu ticket de ahorro es vida para muchos.', description: 'Agradecimiento.', impact: 'high' },
  { id: 'c8', targetField: 'charity', category: 'Responsabilidad', title: 'No es solo sorteo, es responsabilidad social corporativa compartida contigo.', description: 'RSC.', impact: 'medium' },

  // --- Causas Específicas ---
  { id: 'cc1', targetField: 'charity', category: 'Cáncer', title: 'Avanzamos en la cura. Tu ahorro financia directamente la investigación oncológica temprana.', description: 'cancer', impact: 'high' },
  { id: 'cc2', targetField: 'charity', category: 'Hambre', title: 'Sin platos vacíos. Convertimos cada una de tus compras en menús para comedores sociales.', description: 'hambre', impact: 'high' },
  { id: 'cc3', targetField: 'charity', category: 'Social', title: 'Tejiendo esperanza. Apoyamos a familias en riesgo de exclusión para que tengan un nuevo comienzo.', description: 'social', impact: 'high' },
  { id: 'cc4', targetField: 'charity', category: 'Iglesia', title: 'Fe en la acción. Colaboramos con la obra social de la iglesia para llegar donde otros no llegan.', description: 'iglesia', impact: 'high' },

  // --- Generación Automática para pruebas de paginación ---
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `extra-t-${i}`,
    targetField: 'title' as const,
    category: 'Muestra',
    title: `Sugerencia Extra de Título #${i + 1} para probar el sistema de carga infinita`,
    description: 'Auto-generado para pruebas.',
    impact: 'medium' as const
  })),
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `extra-b-${i}`,
    targetField: 'badge' as const,
    category: 'Muestra',
    title: `GANCHO EXTRA #${i + 1} - DISPONIBILIDAD LIMITADA`,
    description: 'Auto-generado para pruebas.',
    impact: 'high' as const
  })),
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `extra-s-${i}`,
    targetField: 'subtitle' as const,
    category: 'Muestra',
    title: `Argumento de venta adicional #${i + 1} para convencer a tus clientes más exigentes.`,
    description: 'Auto-generado para pruebas.',
    impact: 'medium' as const
  })),
  ...Array.from({ length: 40 }).map((_, i) => ({
    id: `extra-c-${i}`,
    targetField: 'charity' as const,
    category: 'Muestra',
    title: `Titular Solidario Extra #${i + 1} sobre el compromiso social de la marca.`,
    description: 'Auto-generado para pruebas.',
    impact: 'high' as const
  }))
];

const getPersisted = <T>(key: string, defaultValue: T[] = []): T[] => {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return defaultValue;
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : defaultValue;
  } catch (e) {
    console.error(`Error loading ${key} from storage:`, e);
    return defaultValue;
  }
};

const savePersisted = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const supabaseService = {
  getCampaignBySlug: async (slug: string): Promise<Campaign | null> => {
    return getPersisted<Campaign>('db_campaigns', MOCK_CAMPAIGNS).find(c => c.slug === slug) || null;
  },

  getAllCampaigns: async (): Promise<Campaign[]> => {
    return getPersisted<Campaign>('db_campaigns', MOCK_CAMPAIGNS);
  },

  saveCampaign: async (campaign: Campaign): Promise<Campaign> => {
    const campaigns = getPersisted<Campaign>('db_campaigns', MOCK_CAMPAIGNS);
    const index = campaigns.findIndex(c => c.id === campaign.id);
    if (index >= 0) campaigns[index] = campaign;
    else campaigns.push(campaign);
    savePersisted('db_campaigns', campaigns);
    return campaign;
  },

  getPacksByCampaignId: async (campaignId: string): Promise<ExtendedPack[]> => {
    return getPersisted<ExtendedPack>('db_packs', MOCK_PACKS).filter(p => p.campaign_id === campaignId);
  },

  getAllPacks: async (): Promise<ExtendedPack[]> => {
    return getPersisted<ExtendedPack>('db_packs', MOCK_PACKS);
  },

  savePack: async (pack: ExtendedPack): Promise<ExtendedPack> => {
    const packs = getPersisted<ExtendedPack>('db_packs', MOCK_PACKS);
    const index = packs.findIndex(p => p.id === pack.id);
    if (index >= 0) packs[index] = pack;
    else packs.push(pack);
    savePersisted('db_packs', packs);
    return pack;
  },

  deletePack: async (id: string): Promise<void> => {
    const packs = getPersisted<ExtendedPack>('db_packs', MOCK_PACKS);
    savePersisted('db_packs', packs.filter(p => p.id !== id));
  },

  // Graphic Material History
  getAllGraphicMaterials: async (): Promise<GraphicMaterial[]> => {
    return getPersisted<GraphicMaterial>('db_materials');
  },

  saveGraphicMaterial: async (material: GraphicMaterial): Promise<void> => {
    const all = getPersisted<GraphicMaterial>('db_materials');
    const index = all.findIndex(m => m.id === material.id);
    if (index >= 0) {
      all[index] = { ...all[index], ...material };
    } else {
      all.push({ ...material, scan_count: 0 });
    }
    savePersisted('db_materials', all);
  },

  deleteGraphicMaterial: async (id: string): Promise<void> => {
    const all = getPersisted<GraphicMaterial>('db_materials');
    savePersisted('db_materials', all.filter(m => m.id !== id));
  },

  incrementScan: async (materialId: string): Promise<void> => {
    const all = getPersisted<GraphicMaterial>('db_materials');
    const idx = all.findIndex(m => m.id === materialId);
    if (idx !== -1) {
      all[idx].scan_count = (all[idx].scan_count || 0) + 1;
      savePersisted('db_materials', all);
    }
  },

  // Admin Auth
  adminLogin: async (email: string, password: string): Promise<boolean> => {
    const ADMIN_EMAIL = "admin@premiosred.com";
    const ADMIN_PASS = "maestro2024";
    if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
      localStorage.setItem('admin_session', 'active');
      return true;
    }
    throw new Error("Credenciales de administrador incorrectas.");
  },

  isAdminAuthenticated: (): boolean => {
    return localStorage.getItem('admin_session') === 'active';
  },

  adminLogout: () => {
    localStorage.removeItem('admin_session');
  },

  // Global Data
  getAllUsers: async (): Promise<User[]> => getPersisted<User>('db_users'),
  getAllPayments: async (): Promise<Payment[]> => getPersisted<Payment>('db_payments'),
  getAllCoupons: async (): Promise<Coupon[]> => getPersisted<Coupon>('db_coupons'),
  getAllCompanies: async (): Promise<Company[]> => getPersisted<Company>('db_companies'),
  getAllPromoters: async (): Promise<Promoter[]> => getPersisted<Promoter>('db_promoters'),

  saveUser: async (user: User): Promise<User> => {
    const users = getPersisted<User>('db_users');
    const index = users.findIndex(u => u.id === user.id);
    if (index >= 0) users[index] = user;
    else users.push(user);
    savePersisted('db_users', users);
    return user;
  },

  deleteUser: async (id: string): Promise<void> => {
    const users = getPersisted<User>('db_users');
    savePersisted('db_users', users.filter(u => u.id !== id));
  },

  saveCompany: async (company: Company): Promise<Company> => {
    const companies = getPersisted<Company>('db_companies');
    const index = companies.findIndex(c => c.id === company.id);
    if (index >= 0) companies[index] = company;
    else companies.push(company);
    savePersisted('db_companies', companies);
    return company;
  },

  deleteCompany: async (id: string): Promise<void> => {
    const companies = getPersisted<Company>('db_companies');
    savePersisted('db_companies', companies.filter(c => c.id !== id));
  },

  getCompanyStock: async (companyId: string): Promise<CompanyCoupon[]> => {
    return getPersisted<CompanyCoupon>('db_company_codes').filter(c => c.company_id === companyId);
  },

  uploadCompanyCodes: async (companyId: string, codes: string[]): Promise<void> => {
    const all = getPersisted<CompanyCoupon>('db_company_codes');
    const newItems: CompanyCoupon[] = codes.map(code => ({
      id: Math.random().toString(36).substr(2, 9),
      company_id: companyId,
      code: code.trim(),
      is_used: false,
      created_at: new Date().toISOString()
    }));
    savePersisted('db_company_codes', [...all, ...newItems]);
  },

  clearCompanyStock: async (companyId: string): Promise<void> => {
    const all = getPersisted<CompanyCoupon>('db_company_codes');
    savePersisted('db_company_codes', all.filter(c => c.company_id !== companyId));
  },

  savePromoter: async (promoter: Promoter): Promise<Promoter> => {
    const promoters = getPersisted<Promoter>('db_promoters');
    const index = promoters.findIndex(p => p.id === promoter.id);
    if (index >= 0) promoters[index] = promoter;
    else promoters.push(promoter);
    savePersisted('db_promoters', promoters);
    return promoter;
  },

  deletePromoter: async (id: string): Promise<void> => {
    const promoters = getPersisted<Promoter>('db_promoters');
    savePersisted('db_promoters', promoters.filter(p => p.id !== id));
  },

  login: async (email: string, password: string): Promise<User> => {
    const users = getPersisted<User>('db_users');
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      throw new Error("Usuario no encontrado.");
    }

    // In a real app, we would hash/check hashes. For this prototype:
    // If the user hasn't set a password yet (legacy users), we allow login or force them to set one.
    // For now, let's assume all users have a default password "123456" if not specified.
    const userPassword = user.password || "123456";

    if (password !== userPassword) {
      throw new Error("Contraseña incorrecta.");
    }

    return user;
  },

  requestPasswordRecovery: async (email: string): Promise<void> => {
    const users = getPersisted<User>('db_users');
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      throw new Error("No existe ninguna cuenta asociada a este correo.");
    }

    // Mock HTML Email Template for better visualization in console/logs
    const emailTemplate = `
      --------------------------------------------------
      FROM: soporte@premiosred.com
      TO: ${email}
      SUBJECT: Recuperación de Acceso - PremiosRed
      --------------------------------------------------
      ¡Hola!
      
      Has solicitado restablecer tu contraseña para acceder a tu Bóveda de PremiosRed.
      
      Haz clic en el siguiente enlace para crear una nueva clave:
      https://premiosred.com/#/reset-password?token=${Math.random().toString(36).substr(2)}
      
      Si no has solicitado este cambio, puedes ignorar este correo de forma segura.
      
      Atentamente,
      El equipo de PremiosRed.
      --------------------------------------------------
    `;

    console.log(emailTemplate);

    await supabaseService.addNotification(
      "Recuperación Solicitada",
      `Email enviado a ${email}. Se ha generado un ticket de soporte.`
    );
  },

  changePassword: async (userId: string, newPassword: string): Promise<void> => {
    const users = getPersisted<User>('db_users');
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) {
      throw new Error("Usuario no encontrado.");
    }

    users[index].password = newPassword;
    savePersisted('db_users', users);

    // Also update current session if stored in localstorage
    const savedUser = localStorage.getItem('qr_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      if (parsed.id === userId) {
        parsed.password = newPassword;
        localStorage.setItem('qr_user', JSON.stringify(parsed));
      }
    }

    await supabaseService.addNotification(
      "Contraseña Actualizada",
      `El usuario ${users[index].email} ha cambiado su contraseña.`
    );
  },

  updateUserProfile: async (userId: string, data: { name?: string, city?: string, email?: string, password?: string }): Promise<void> => {
    const users = getPersisted<User>('db_users');
    const index = users.findIndex(u => u.id === userId);

    if (index === -1) {
      throw new Error("Usuario no encontrado.");
    }

    users[index] = { ...users[index], ...data };
    savePersisted('db_users', users);

    // Update current session if stored
    const savedUser = localStorage.getItem('qr_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      if (parsed.id === userId) {
        localStorage.setItem('qr_user', JSON.stringify(users[index]));
      }
    }
  },

  // Notifications
  getAllNotifications: async (): Promise<{ id: string, message: string, detail: string, created_at: string, read: boolean }[]> => {
    return getPersisted('db_notifications');
  },

  addNotification: async (message: string, detail: string): Promise<void> => {
    const all = getPersisted<any>('db_notifications');
    all.unshift({
      id: Math.random().toString(36).substr(2, 9),
      message,
      detail,
      created_at: new Date().toISOString(),
      read: false
    });
    savePersisted('db_notifications', all.slice(0, 50)); // Keep last 50
  },

  markNotificationsAsRead: async (): Promise<void> => {
    const all = getPersisted<any>('db_notifications');
    all.forEach((n: any) => n.read = true);
    savePersisted('db_notifications', all);
  },

  processPurchase: async (email: string, phone: string, packId: string): Promise<{ user: User, payment: Payment, coupons: Coupon[] }> => {
    const packs = getPersisted<ExtendedPack>('db_packs', MOCK_PACKS);
    const companies = getPersisted<Company>('db_companies');
    const pack = packs.find(p => p.id === packId);
    if (!pack) throw new Error("Pack no encontrado");

    const users = getPersisted<User>('db_users');
    const allCoupons = getPersisted<Coupon>('db_coupons');
    const allPayments = getPersisted<Payment>('db_payments');
    const allCompanyCodes = getPersisted<CompanyCoupon>('db_company_codes');

    let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      // Create new user with a default password for this prototype
      user = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        phone,
        password: "123456", // Default password for new users in this prototype
        created_at: new Date().toISOString()
      };
      users.push(user);
    }

    // Tracking capture
    const tracking_material_id = sessionStorage.getItem('tracking_material_id') || undefined;
    const tracking_zone = sessionStorage.getItem('tracking_zone') || undefined;

    const payment: Payment = {
      id: `pay_${Date.now()}`,
      user_id: user.id,
      pack_id: packId,
      provider: 'stripe',
      provider_reference: `ref_${Date.now()}`,
      status: 'paid',
      amount: pack.price,
      created_at: new Date().toISOString(),
      tracking_material_id,
      tracking_zone
    };
    allPayments.push(payment);

    const relatedCompany = companies.find(c => c.name.toLowerCase() === pack.brand.toLowerCase());
    const availableCodes = relatedCompany
      ? allCompanyCodes.filter(c => c.company_id === relatedCompany.id && !c.is_used)
      : [];

    const newCoupons: Coupon[] = [];
    for (let i = 0; i < pack.coupons_quantity; i++) {
      let finalCode = `RED-${Math.random().toString(36).toUpperCase().substr(2, 6)}`;
      if (availableCodes.length > 0) {
        const cCode = availableCodes.shift()!;
        finalCode = cCode.code;
        const idx = allCompanyCodes.findIndex(cc => cc.id === cCode.id);
        if (idx !== -1) allCompanyCodes[idx].is_used = true;
      }
      const coupon: Coupon = {
        id: `cpn_${Math.random().toString(36).substr(2, 9)}`,
        user_id: user.id,
        pack_id: packId,
        code: finalCode,
        status: 'available',
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString()
      };
      newCoupons.push(coupon);
      allCoupons.push(coupon);
    }

    savePersisted('db_users', users);
    savePersisted('db_payments', allPayments);
    savePersisted('db_coupons', allCoupons);
    savePersisted('db_company_codes', allCompanyCodes);

    // Trigger Notification for Admin
    await supabaseService.addNotification(
      "Nueva Compra Realizada",
      `El cliente ${email} ha adquirido el ${pack.name} por ${pack.price}€.`
    );

    return { user, payment, coupons: newCoupons };
  },

  getUserCoupons: async (userId: string): Promise<Coupon[]> => {
    return getPersisted<Coupon>('db_coupons').filter(c => c.user_id === userId);
  },

  redeemCoupon: async (couponId: string, ip: string): Promise<Coupon> => {
    const all = getPersisted<Coupon>('db_coupons');
    const idx = all.findIndex(c => c.id === couponId);
    if (idx === -1) throw new Error("Cupón no encontrado");
    all[idx].status = 'used';
    savePersisted('db_coupons', all);

    // Also notify about redemption
    const users = getPersisted<User>('db_users');
    const user = users.find(u => u.id === all[idx].user_id);
    await supabaseService.addNotification(
      "Cupón Canjeado",
      `El cliente ${user?.email || 'Desconocido'} ha utilizado el cupón ${all[idx].code}.`
    );

    return all[idx];
  },

  getRecommendations: async (): Promise<Recommendation[]> => {
    return RECOMMENDATIONS;
  },

  // --- Lead Record Management (New) ---
  getAllLeadRecords: async (): Promise<LeadRecord[]> => {
    return getPersisted<LeadRecord>('db_lead_records');
  },

  saveLeadRecord: async (record: LeadRecord): Promise<void> => {
    const all = getPersisted<LeadRecord>('db_lead_records');
    const index = all.findIndex(r => r.id === record.id);
    if (index >= 0) {
      all[index] = { ...all[index], ...record, updated_at: new Date().toISOString() };
    } else {
      all.push({ ...record, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
    }
    savePersisted('db_lead_records', all);
  },

  deleteLeadRecord: async (id: number): Promise<void> => {
    const all = getPersisted<LeadRecord>('db_lead_records');
    savePersisted('db_lead_records', all.filter(r => r.id !== id));
  },

  getLeadRecordByEncryptedId: async (encryptedId: string): Promise<LeadRecord | null> => {
    const all = getPersisted<LeadRecord>('db_lead_records');
    return all.find(r => r.encryptedId === encryptedId) || null;
  },

  recordScan: async (encryptedId: string, metadata: any): Promise<void> => {
    const all = getPersisted<LeadRecord>('db_lead_records');
    const idx = all.findIndex(r => r.encryptedId === encryptedId);
    if (idx === -1) return;

    // --- Deduplication Logic (Double scan prevention) ---
    const scans = typeof all[idx].scans === 'string' ? JSON.parse(all[idx].scans as string) : (all[idx].scans || []);
    const now = new Date().getTime();
    if (scans.length > 0) {
      const lastScan = scans[0];
      const lastScanTime = new Date(lastScan.timestamp).getTime();
      // If same user agent and less than 5 seconds difference, it's a double trigger
      if (lastScan.userAgent === metadata.userAgent && (now - lastScanTime) < 5000) {
        console.log("Duplicate scan detected and ignored.");
        return;
      }
    }

    let country = 'Desconocido';
    try {
      const response = await fetch('https://ipapi.co/json/');
      const data = await response.json();
      if (data && (data.country_name || data.country)) {
        country = data.country_name || data.country;
      }
    } catch (err) {
      console.warn("Geolocation failed:", err);
    }

    all[idx].scanCount = (all[idx].scanCount || 0) + 1;
    scans.unshift({
      timestamp: new Date().toISOString(),
      country,
      ...metadata
    });
    all[idx].scans = scans;
    savePersisted('db_lead_records', all);

    await supabaseService.addNotification(
      "QR Escaneado",
      `El portal de ${all[idx].name} ha sido visitado desde ${country}.`
    );
  },

  generateLeadSHA256: async (message: string): Promise<string> => {
    if (window.crypto && window.crypto.subtle) {
      try {
        const msgUint8 = new TextEncoder().encode(message);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      } catch (e) {
        console.warn("Subtle crypto failed, falling back to simple hash:", e);
      }
    }
    let hash = 0;
    for (let i = 0; i < message.length; i++) {
      const char = message.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    const absHash = Math.abs(hash).toString(16).padStart(8, '0');
    return (absHash + "fallback" + absHash).padEnd(64, '0');
  },

  // --- Email Management ---
  getAllEmails: async (): Promise<Email[]> => {
    return getPersisted<Email>('db_emails', MOCK_EMAILS);
  },

  saveEmail: async (email: Email): Promise<void> => {
    const all = getPersisted<Email>('db_emails', MOCK_EMAILS);
    all.unshift(email);
    savePersisted('db_emails', all);
  },

  // --- Review Management ---
  getAllReviews: async (): Promise<Review[]> => {
    return getPersisted<Review>('db_reviews', MOCK_REVIEWS);
  },

  updateReviewStatus: async (id: string, status: 'approved' | 'rejected'): Promise<void> => {
    const all = getPersisted<Review>('db_reviews', MOCK_REVIEWS);
    const idx = all.findIndex(r => r.id === id);
    if (idx !== -1) {
      all[idx].status = status;
      savePersisted('db_reviews', all);
    }
  }
};

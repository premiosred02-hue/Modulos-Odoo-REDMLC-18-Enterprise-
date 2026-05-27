import { supabase } from './supabaseClient';
import { Campaign, Pack, User, Coupon, Payment, Company, Promoter, CompanyCoupon, GraphicMaterial, Recommendation, ExtendedPack, LeadRecord, Email, Review, AuditLog } from '../types';

// Static Data for "AI" features (ported from Mock)
const RECOMMENDATIONS: Recommendation[] = [
    { id: 't1', targetField: 'title', category: 'Impulso', title: 'TU AHORRO TIENE PREMIO: ¡GANA 20.000€!', description: 'Enfoque directo.', impact: 'high' },
    { id: 't2', targetField: 'title', category: 'Oportunidad', title: 'INVIERTE EN TI, AHORRA EN TUS MARCAS', description: 'Atrae a clientes.', impact: 'medium' },
    { id: 't3', targetField: 'title', category: 'Exclusivo', title: 'EL CLUB VIP DE LOS QUE SABEN AHORRAR', description: 'Pertenencia.', impact: 'high' },
    { id: 'b1', targetField: 'badge', category: 'Urgencia', title: '¡SOLO QUEDAN 48 HORAS!', description: 'Urgencia.', impact: 'high' },
    { id: 's1', targetField: 'subtitle', category: 'Lógica', title: 'Compra hoy tus cupones y recupera tu inversión.', description: 'Racional.', impact: 'medium' }
    // ... (Full list can be added if needed, kept short for brevity in Real service unless requested)
];

// Helper to handle Supabase responses
const handleResponse = async <T>(promise: Promise<any>): Promise<T> => {
    const { data, error } = await promise;
    if (error) throw new Error(error.message);
    return data as T;
};

export const supabaseService = {
    // --- CAMPAIGNS ---
    getCampaignBySlug: async (slug: string): Promise<Campaign | null> => {
        const { data, error } = await supabase
            .from('campaigns')
            .select('*')
            .eq('slug', slug)
            .single();
        if (error && error.code !== 'PGRST116') throw error;
        return data;
    },

    getAllCampaigns: async (): Promise<Campaign[]> => {
        return handleResponse<Campaign[]>(supabase.from('campaigns').select('*'));
    },

    saveCampaign: async (campaign: Campaign): Promise<Campaign> => {
        // Use RPC to bypass RLS
        const { data, error } = await supabase.rpc('admin_save_campaign', {
            p_id: campaign.id,
            p_slug: campaign.slug,
            p_name: campaign.name,
            p_active: campaign.active,
            p_hero_title: campaign.hero_title || '',
            p_hero_subtitle: campaign.hero_subtitle || '',
            p_hero_badge: campaign.hero_badge || '',
            p_primary_color: campaign.primary_color || '',
            p_secondary_color: campaign.secondary_color || '',
            p_charity_title: campaign.charity_title || '',
            p_charity_description: campaign.charity_description || '',
            p_charity_percentage: campaign.charity_percentage || 0,
            p_image_url: campaign.image_url || '',
            p_solidarity_text: campaign.solidarity_text || ''
        });

        if (error) {
            console.warn("RPC admin_save_campaign failed, falling back to direct upsert", error);
            const { data: d, error: e } = await supabase.from('campaigns').upsert(campaign).select().single();
            if (e) throw e;
            return d;
        }
        return data as Campaign;
    },

    // --- PACKS ---
    getPacksByCampaignId: async (campaignId: string): Promise<ExtendedPack[]> => {
        return handleResponse<ExtendedPack[]>(supabase.from('packs').select('*').eq('campaign_id', campaignId));
    },

    getAllPacks: async (): Promise<ExtendedPack[]> => {
        return handleResponse<ExtendedPack[]>(supabase.from('packs').select('*'));
    },

    savePack: async (pack: ExtendedPack): Promise<ExtendedPack> => {
        // Use RPC to bypass RLS and handle upsert logic
        const { data, error } = await supabase.rpc('admin_save_pack', {
            p_id: pack.id.length > 30 ? pack.id : null, // If it's a UUID, pass it. If 'new_...', pass NULL to generate new UUID
            p_campaign_id: pack.campaign_id,
            p_name: pack.name,
            p_price: pack.price,
            p_coupons_quantity: pack.coupons_quantity,
            p_raffles_quantity: pack.raffles_quantity,
            p_active: pack.active,
            p_description: pack.description || '',
            p_image_url: pack.image_url || '',
            p_brand: pack.brand || '',
            p_color: pack.color || '',
            p_features: pack.features || [], // Pass JSON array directly
            p_logo: pack.logo || ''
        });

        if (error) {
            console.warn("RPC admin_save_pack failed, falling back to direct upsert", error);
            const { data: d, error: e } = await supabase.from('packs').upsert(pack).select().single();
            if (e) throw e;
            return d;
        }
        return data as ExtendedPack;
    },

    deletePack: async (id: string): Promise<void> => {
        const { error } = await supabase.from('packs').delete().eq('id', id);
        if (error) throw error;
    },

    // --- GRAPHIC MATERIALS ---
    getAllGraphicMaterials: async (): Promise<GraphicMaterial[]> => {
        return handleResponse<GraphicMaterial[]>(supabase.from('graphic_materials').select('*'));
    },

    saveGraphicMaterial: async (material: GraphicMaterial): Promise<void> => {
        const { error } = await supabase.from('graphic_materials').upsert(material);
        if (error) throw error;
    },

    deleteGraphicMaterial: async (id: string): Promise<void> => {
        const { error } = await supabase.from('graphic_materials').delete().eq('id', id);
        if (error) throw error;
    },

    incrementScan: async (materialId: string): Promise<void> => {
        // Optimistic update supported by RLS policy? 
        // We use RPC if available, or direct update
        const { error } = await supabase.rpc('increment_material_scan', { material_id: materialId });
        if (error) {
            const { data } = await supabase.from('graphic_materials').select('scan_count').eq('id', materialId).single();
            if (data) {
                await supabase.from('graphic_materials').update({ scan_count: (data.scan_count || 0) + 1 }).eq('id', materialId);
            }
        }
    },

    // --- AUTH & USERS (WITH AUDIT) ---
    adminLogin: async (email: string, password: string): Promise<boolean> => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });

        // Log Activity
        await supabase.rpc('log_login_activity', { p_success: !error, p_email: email });

        if (error) throw error;
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single();
        return profile?.role === 'super-admin';
    },

    isAdminAuthenticated: async (): Promise<boolean> => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return false;

        // We could log session checks, but it might be too verbose. Keeping it silent for now unless critical.

        const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
        return profile?.role === 'super-admin';
    },

    adminLogout: async () => {
        // Log Logout
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            await supabase.rpc('log_audit_event', {
                p_user_id: user.id,
                p_action: 'LOGOUT',
                p_entity_type: 'AUTH',
                p_entity_id: user.id,
                p_details: {},
                p_severity: 'INFO'
            });
        }
        await supabase.auth.signOut();
    },

    login: async (email: string, password: string): Promise<User> => {
        // Authenticate with Supabase Auth
        const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password });

        // Log Activity
        await supabase.rpc('log_login_activity', { p_success: !error, p_email: email });

        if (error) throw error;

        // Fetch User Profile
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authData.user.id)
            .single();

        if (profileError) throw profileError;
        return profile;
    },

    requestPasswordRecovery: async (email: string): Promise<void> => {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + '/#/reset-password',
        });
        if (error) throw error;
    },

    changePassword: async (userId: string, newPassword: string): Promise<void> => {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
    },

    updateUserProfile: async (userId: string, data: Partial<User>): Promise<void> => {
        const { error } = await supabase.from('profiles').update(data).eq('id', userId);
        if (error) throw error;
    },

    finalizeGuestRegistration: async (email: string, name: string, city: string, newPassword: string): Promise<User> => {
        // 1. Try to login with the Temporary Password (Guest flow)
        const { data: authData, error: loginError } = await supabase.auth.signInWithPassword({
            email,
            password: 'TempPassword123!'
        });

        if (loginError) {
            // Edge Case: Maybe they are an existing user entering their REAL password?
            console.log("Temp login failed, trying provided password...");
            const { data: retryData, error: retryError } = await supabase.auth.signInWithPassword({
                email,
                password: newPassword
            });

            if (retryError) throw new Error("No se pudo acceder. Si ya tienes cuenta, usa tu contraseña habitual.");

            // If success, just update profile details
            const user = retryData.user;
            await supabase.from('profiles').update({ name, city, status: 'active' }).eq('id', user.id);

            // Fetch validation
            const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
            return profile as User;
        }

        // 2. If Temp Login Success -> Update Password & Profile
        // Update Password
        const { error: pwdError } = await supabase.auth.updateUser({ password: newPassword });
        if (pwdError) throw pwdError;

        // Update Profile
        const { error: profileError } = await supabase.from('profiles').update({
            name,
            city,
            status: 'active',
            updated_at: new Date().toISOString()
        }).eq('id', authData.user.id);

        if (profileError) throw profileError;

        // 3. Return final profile
        const { data: finalProfile } = await supabase.from('profiles').select('*').eq('id', authData.user.id).single();
        return finalProfile as User;
    },

    getAllUsers: async (): Promise<User[]> => {
        const { data, error } = await supabase.rpc('admin_get_all_users');
        if (error) {
            console.warn("RPC admin_get_all_users failed, falling back to direct select", error);
            // Fallback
            return handleResponse<User[]>(supabase.from('profiles').select('*'));
        }
        return data as User[];
    },

    getAuditLogs: async (): Promise<AuditLog[]> => {
        const { data, error } = await supabase
            .from('audit_logs')
            .select(`
                *,
                profiles:user_id (email)
            `)
            .order('created_at', { ascending: false })
            .limit(500);

        if (error) {
            console.error("Error fetching audit logs", error);
            return [];
        }

        return data.map((log: any) => ({
            ...log,
            user_email: log.profiles?.email || 'Sistema / Desconocido'
        }));
    },

    saveUser: async (user: User): Promise<User> => {
        // If it's a full user update (ID exists and is UUID), use secure RPC
        if (user.id && user.id.length > 30) {
            const { error } = await supabase.rpc('admin_update_user', {
                target_id: user.id,
                new_email: user.email,
                new_name: user.name || '',
                new_role: user.role || 'client',
                new_phone: user.phone || '',
                new_city: user.city || '',
                new_password: user.password // Optional password update
            });

            if (error) {
                console.error("RPC admin_update_user failed:", error);
                throw error;
            }
            return user; // Return the user object as confirmation
        } else {
            // Fallback or Insert (though handled by createAdminUser usually)
            const { data, error } = await supabase.from('profiles').upsert(user).select().single();
            if (error) throw error;
            return data;
        }
    },

    createAdminUser: async (user: User, password?: string): Promise<string> => {
        const { data, error } = await supabase.rpc('admin_create_user', {
            new_email: user.email,
            new_password: password || '123456',
            new_name: user.name,
            new_role: user.role || 'client',
            new_city: user.city || '',
            new_phone: user.phone || ''
        });
        if (error) throw error;
        return data as string; // Returns new ID
    },

    deleteUser: async (id: string): Promise<void> => {
        // Use RPC for hard delete from Auth + Profile
        const { error } = await supabase.rpc('admin_delete_user', { target_id: id });

        if (error) {
            console.warn("RPC admin_delete_user failed, trying direct profile delete:", error);
            const { error: delError } = await supabase.from('profiles').delete().eq('id', id);
            if (delError) throw delError;
        }
    },

    // --- COMPANIES & PROMOTERS ---
    getAllCompanies: async (): Promise<Company[]> => {
        return handleResponse<Company[]>(supabase.from('companies').select('*'));
    },

    saveCompany: async (company: Company): Promise<Company> => {
        // Use RPC to bypass RLS
        const { data, error } = await supabase.rpc('admin_save_company', {
            p_id: company.id.length > 30 ? company.id : null, // If client gen fake ID (c-123), send null to create new
            p_name: company.name,
            p_tax_id: company.tax_id || '',
            p_email: company.email,
            p_phone: company.phone || '',
            p_address: company.address || ''
        });

        if (error) {
            console.warn("RPC admin_save_company failed, falling back to direct upsert", error);
            // Fallback: If fake ID, remove it to let PG generate UUID
            const companyToSave = { ...company };
            if (companyToSave.id.length < 30) delete (companyToSave as any).id;

            const { data: d, error: e } = await supabase.from('companies').upsert(companyToSave).select().single();
            if (e) throw e;
            return d;
        }

        // RPC usually returns array (SETOF)
        return (Array.isArray(data) ? data[0] : data) as Company;
    },

    deleteCompany: async (id: string): Promise<void> => {
        // Use RPC for consistent behavior (or direct delete if enabled)
        const { error } = await supabase.rpc('admin_delete_company', { target_id: id });
        if (error) {
            console.warn("RPC admin_delete_company failed, trying direct delete", error);
            const { error: delError } = await supabase.from('companies').delete().eq('id', id);
            if (delError) throw delError;
        }
    },

    getAllPromoters: async (): Promise<Promoter[]> => {
        return handleResponse<Promoter[]>(supabase.from('promoters').select('*'));
    },

    savePromoter: async (promoter: Promoter): Promise<Promoter> => {
        const { data, error } = await supabase.from('promoters').upsert(promoter).select().single();
        if (error) throw error;
        return data;
    },

    deletePromoter: async (id: string): Promise<void> => {
        const { error } = await supabase.from('promoters').delete().eq('id', id);
        if (error) throw error;
    },

    // --- COUPONS & STOCK ---
    getAllCoupons: async (): Promise<Coupon[]> => {
        return handleResponse<Coupon[]>(supabase.from('coupons').select('*'));
    },

    getCompanyStock: async (companyId: string): Promise<CompanyCoupon[]> => {
        return handleResponse<CompanyCoupon[]>(
            supabase.from('company_codes').select('*').eq('company_id', companyId)
        );
    },

    uploadCompanyCodes: async (companyId: string, codes: string[]): Promise<void> => {
        const rows = codes.map(code => ({ company_id: companyId, code: code.trim(), is_used: false }));
        const { error } = await supabase.from('company_codes').insert(rows);
        if (error) throw error;
    },

    clearCompanyStock: async (companyId: string): Promise<void> => {
        const { error } = await supabase.from('company_codes').delete().eq('company_id', companyId);
        if (error) throw error;
    },

    getUserCoupons: async (userId: string): Promise<Coupon[]> => {
        return handleResponse<Coupon[]>(supabase.from('coupons').select('*').eq('user_id', userId));
    },

    redeemCoupon: async (couponId: string, ip: string): Promise<Coupon> => {
        const { data, error } = await supabase.rpc('redeem_coupon_secure', { p_coupon_id: couponId, p_ip: ip });
        if (error) {
            console.error("Redeem RPC Error:", error);
            // Translate common errors
            if (error.message.includes('ocupado') || error.message.includes('canjeado')) {
                throw new Error("Este cupón ya fue utilizado.");
            }
            throw new Error(error.message || "Error al validar el cupón.");
        }
        // Since it returns SETOF coupons, data might be an array or single row depending on client setup.
        // Usually single() is needed if rpc returns SETOF. RPC call returns data array by default.
        return (Array.isArray(data) ? data[0] : data) as Coupon;
    },

    // --- PAYMENTS & PURCHASE FLOW (CRITICAL) ---
    getAllPayments: async (): Promise<Payment[]> => {
        return handleResponse<Payment[]>(supabase.from('payments').select('*'));
    },

    getUserPayments: async (userId: string): Promise<Payment[]> => {
        return handleResponse<Payment[]>(supabase.from('payments').select('*').eq('user_id', userId).order('created_at', { ascending: false }));
    },

    processPurchase: async (email: string, phone: string, packId: string): Promise<{ user: User, payment: Payment, coupons: Coupon[] }> => {
        let userId: string | null = null;
        let user: User | null = null;

        // 1. Try to get current session
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
            userId = session.user.id;
        } else {

            // 2. GUEST CHECKOUT BYPASS (Direct DB Creation to avoid Rate Limits)
            console.log("Processing Purchase v3: Checking User via RPC...");
            try {
                // Determine if we are updating an existing user (by email) or creating new
                const { data: guestId, error: guestError } = await supabase.rpc('get_or_create_guest_user', {
                    p_email: email,
                    p_phone: phone
                });

                if (guestError) {
                    // Critical failure in RPC
                    console.error("RPC Error:", guestError);

                    // Fallback strategy: If RPC fails, it might be due to permissions. 
                    // We can try a basic public profile lookup as a last resort check.
                    const { data: publicProfile } = await supabase.from('profiles').select('id').eq('email', email).single();
                    if (publicProfile) {
                        console.log("Fallback: Found existing public profile", publicProfile.id);
                        userId = publicProfile.id;
                    } else {
                        throw new Error(`Error Interno (RPC): ${guestError.message || guestError.details}`);
                    }
                } else if (!guestId) {
                    throw new Error("El sistema no devolvió un ID de usuario válido.");
                } else {
                    userId = guestId;
                }
            } catch (err: any) {
                console.error("Purchase Flow Error:", err);
                // Clean error message for user
                let msg = err.message || "Error desconocido";
                if (msg.includes('duplicate key')) msg = "El usuario ya existe (Conflicto de ID). Intente nuevamente.";
                if (msg.includes('rate limit')) msg = "Sistema saturado (API). Espere unos segundos.";
                throw new Error(msg);
            }
        }

        if (!userId) throw new Error("No se pudo identificar al usuario para la compra.");

        // 4. Execute Purchase Transaction (Atomic RPC)
        const { data: result, error: rpcError } = await supabase.rpc('process_purchase_transaction', {
            p_user_id: userId,
            p_email: email, // New Parameter for Profile sync
            p_phone: phone, // New Parameter for Profile sync
            p_pack_id: packId,
            p_amount: 0,
            p_provider: 'contra_entrega' // Testing Mode
        });

        if (rpcError) throw rpcError;

        // 5. Fetch resulting data to return to frontend (User expectation)
        // We can just refetch basic info or construct a success object
        // The RPC returns { success: true, payment_id: ..., user_id: ... }

        // 5. Fetch resulting data to return to frontend
        // Note: For Guest (Anon) users, RLS might prevent reading the profile we just created/updated.
        // So we attempt to fetch, but fallback to constructing it from known data.
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', userId).single();

        const userObj: User = profile ? (profile as User) : {
            id: userId,
            email: email,
            phone: phone,
            role: 'client',
            name: email.split('@')[0], // Fallback name
            city: '',
            status: 'active',
            created_at: new Date().toISOString()
        };

        // Fetch new coupons (RLS might also block this for Anon, but usually coupons are irrelevant for display here, we just return empty)
        let coupons: Coupon[] = [];
        try {
            const { data: c } = await supabase.from('coupons').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(5);
            if (c) coupons = c as Coupon[];
        } catch (e) {
            console.warn("Could not fetch coupons (RLS?):", e);
        }

        return {
            user: userObj,
            payment: { id: result.payment_id, amount: 0, status: 'paid' } as Payment,
            coupons: coupons
        };
    },

    // --- LEAD RECORDS & SCANNING ---
    getAllLeadRecords: async (): Promise<LeadRecord[]> => {
        return handleResponse<LeadRecord[]>(supabase.from('lead_records').select('*'));
    },

    saveLeadRecord: async (record: LeadRecord): Promise<void> => {
        const { error } = await supabase.from('lead_records').upsert(record);
        if (error) throw error;
    },

    deleteLeadRecord: async (id: number): Promise<void> => {
        const { error } = await supabase.rpc('admin_delete_lead', { lead_id: id });
        if (error) throw error;
    },

    getLeadRecordByEncryptedId: async (encryptedId: string): Promise<LeadRecord | null> => {
        const { data, error } = await supabase.from('lead_records').select('*').eq('encrypted_id', encryptedId).single();
        if (error && error.code !== 'PGRST116') throw error;
        return data;
    },

    recordScan: async (encryptedId: string, metadata: any): Promise<void> => {
        // Use RPC for atomic update and to bypass potential RLS issues with public UPDATE
        const { error } = await supabase.rpc('increment_lead_scan', {
            target_encrypted_id: encryptedId,
            scan_meta: { timestamp: new Date().toISOString(), ...metadata }
        });
        if (error) {
            console.error("Failed to increment scan count via RPC:", error);
            // Fallback (though RPC is preferred)
        }
    },

    generateLeadSHA256: async (message: string): Promise<string> => {
        if (window.crypto && window.crypto.subtle) {
            const msgUint8 = new TextEncoder().encode(message);
            const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        }
        return "";
    },

    // --- EMAILS, REVIEWS, NOTIFICATIONS ---
    getAllEmails: async (): Promise<Email[]> => {
        return handleResponse<Email[]>(supabase.from('emails').select('*'));
    },
    saveEmail: async (email: Email): Promise<void> => {
        await supabase.from('emails').insert(email);
    },
    getAllReviews: async (): Promise<Review[]> => {
        return handleResponse<Review[]>(supabase.from('reviews').select('*'));
    },
    updateReviewStatus: async (id: string, status: 'approved' | 'rejected'): Promise<void> => {
        await supabase.from('reviews').update({ status }).eq('id', id);
    },
    getAllNotifications: async (): Promise<any[]> => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return [];

        // Filter by specific user ID to avoid seeing duplicates if mulitple admins exist
        return handleResponse<any[]>(
            supabase.from('notifications')
                .select('*')
                .eq('user_id', session.user.id)
                .order('created_at', { ascending: false })
                .limit(50)
        );
    },
    addNotification: async (message: string, detail: string): Promise<void> => {
        // Assign to current user if possible, or null for system
        const { data: { session } } = await supabase.auth.getSession();
        await supabase.from('notifications').insert({ user_id: session?.user.id, message, detail });
    },
    markNotificationsAsRead: async (): Promise<void> => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
            await supabase.from('notifications').update({ read: true }).eq('user_id', session.user.id);
        }
    },

    // --- AI / CANVA STUBS (Compatibility) ---
    getRecommendations: async (): Promise<Recommendation[]> => {
        return RECOMMENDATIONS;
    },
    analyzeImage: async (file: File): Promise<any> => {
        // Mock stub
        return { success: true };
    },
    submitContact: async (name: string, email: string, phone: string, subject: string, message: string): Promise<void> => {
        const { error } = await supabase.rpc('submit_contact_form', {
            p_name: name,
            p_email: email,
            p_phone: phone,
            p_subject: subject,
            p_message: message
        });
        if (error) throw new Error(error.message);
    }
};

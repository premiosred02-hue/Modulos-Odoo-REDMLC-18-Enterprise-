
export interface Charity {
  id: string;
  name: string;
  cause: string;
  icon: string;
  color: string;
  description?: string;
}

export interface Campaign {
  id: string;
  name: string;
  slug: string;
  description: string;
  active: boolean;
  starts_at: string;
  ends_at: string;
  image_url: string;
  solidarity_text: string;
  // New personalization fields
  hero_title?: string;
  hero_subtitle?: string;
  hero_badge?: string;
  primary_color?: string;
  secondary_color?: string;
  // Charity section fields
  charity_title?: string;
  charity_description?: string;
  charity_percentage?: number;
  charities?: Charity[];
  // Testimonials / Reviews (Future-proofing)
  testimonials?: {
    id: string;
    author: string;
    content: string;
    avatar_url?: string;
    rating: number;
  }[];
}

export interface Recommendation {
  id: string;
  category: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  targetField: 'title' | 'badge' | 'subtitle' | 'charity';
}

export interface TextPreset {
  id: string;
  name: string;
  header: string;
  subhead: string;
}

export type PrintFormat = 'A4' | '50x50' | '50x150' | '70x100' | 'custom';

export interface Pack {
  id: string;
  campaign_id: string;
  name: string;
  price: number;
  coupons_quantity: number;
  raffles_quantity: number;
  active: boolean;
  description: string;
  image_url?: string;
  // Extended fields
  brand?: string;
  color?: string;
  features?: string[];
  logo?: string;
}

export type ExtendedPack = Required<Pack>;

export type UserRole = 'super-admin' | 'company-admin' | 'promoter-admin' | 'client';

export interface DashboardPermission {
  dashboard_id: string; // 'master', 'company', 'promoter', 'client'
  enabled: boolean;
  can_edit: boolean;
  can_delete: boolean;
}

export interface User {
  id: string;
  email: string;
  phone: string;
  password?: string;
  name?: string;
  city?: string;
  created_at: string;
  role: UserRole;
  permissions?: DashboardPermission[];
  entity_id?: string; // Link to company_id or promoter_id if applicable
  status?: 'active' | 'suspended' | 'pending';
}

export interface SecurityAlert {
  id: string;
  user_id: string;
  type: 'login' | 'password_change' | 'unauthorized_access' | 'suspicious_activity';
  message: string;
  ip: string;
  created_at: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface Coupon {
  id: string;
  user_id: string;
  pack_id: string;
  code: string;
  status: 'available' | 'used' | 'expired';
  expires_at: string;
  created_at: string;
  description?: string;
}

export interface Payment {
  id: string;
  user_id: string;
  pack_id: string;
  provider: string;
  provider_reference: string;
  status: 'paid' | 'failed' | 'refunded';
  amount: number;
  created_at: string;
  tracking_material_id?: string;
  tracking_zone?: string;
}

export interface Company {
  id: string;
  name: string;
  tax_id: string;
  email: string;
  phone: string;
  address: string;
  active: boolean;
}

export interface Promoter {
  id: string;
  name: string;
  dni: string;
  email: string;
  phone: string;
  commission: number;
  active: boolean;
}

export interface CompanyCoupon {
  id: string;
  company_id: string;
  code: string;
  is_used: boolean;
  created_at: string;
}

export interface GraphicMaterial {
  id: string;
  campaign_id: string;
  format: PrintFormat;
  custom_width?: number; // in mm
  custom_height?: number;
  zone_name: string;
  cartel_number?: string;
  header_text: string;
  subhead_text: string;
  solidary_text?: string;
  legal_text?: string;
  created_at: string;
  qr_link?: string;
  scan_count?: number;
  owner_id?: string;
  owner_type?: 'company' | 'promoter' | 'admin';
  packs_included?: string[];
  accent_color?: string;
  title_size?: string;
  subhead_size?: string;
  show_top_bar?: boolean;
  border_color?: string;
  border_width?: number; // in mm
}
export interface LeadRecord {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  product?: string;
  notes?: string;
  zone?: string;

  // Mapped to DB snake_case
  portal_type?: string;
  custom_label?: string;
  logo_url?: string;
  logo_aspect?: number;
  logo_size?: number;
  encrypted_id: string; // Critical: DB is encrypted_id

  status?: string;
  scan_count: number; // DB is scan_count
  scans?: string | any[];
  created_at?: string;
  updated_at?: string;
}
export interface Email {
  id: string;
  sender_name: string;
  sender_email: string;
  receiver_email: string;
  subject: string;
  content: string;
  created_at: string;
  status: 'read' | 'unread' | 'sent';
  category: 'empresa' | 'promotor' | 'cliente' | 'sistema';
}

export interface Review {
  id: string;
  user_name: string;
  user_avatar?: string;
  rating: number;
  comment: string;
  created_at: string;
  category: 'servicio' | 'promocion' | 'app';
  status: 'pending' | 'approved' | 'rejected';
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details?: any;
  severity: 'INFO' | 'WARN' | 'CRITICAL';
  created_at: string;
  // Augmented fields for UI
  user_email?: string; // Optional: user email if joined
  ip_address?: string;
}

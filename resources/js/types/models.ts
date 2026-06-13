/**
 * CorthubCRM — TypeScript Type Definitions
 * Auto-mirror of Laravel models for type safety.
 */

// ==========================================
// CORE MODELS
// ==========================================

export interface Tenant {
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
    plan: 'trial' | 'starter' | 'growth' | 'enterprise';
    settings: TenantSettings;
}

export interface TenantSettings {
    timezone: string;
    date_format: string;
    time_format: string;
    currency: string;
    business_hours: {
        start: string;
        end: string;
        days: number[];
    };
    branding: {
        primary_color: string;
        accent_color: string;
    };
}

export interface User {
    id: string;
    tenant_id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
    timezone: string | null;
    avatar_url: string | null;
    avatar_path: string | null;
    full_name: string;
    initials: string;
    is_active: boolean;
    last_login_at: string | null;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    roles?: Role[];
    permissions?: string[];
}

export interface Role {
    id: number;
    name: string;
    users_count?: number;
    is_system?: boolean;
    permissions?: string[];
}

export interface Permission {
    id: number;
    name: string;
}

// ==========================================
// AUDIT LOG
// ==========================================

export interface AuditLog {
    id: number;
    event: string;
    auditable_type: string;
    auditable_id: string;
    old_values: Record<string, any> | null;
    new_values: Record<string, any> | null;
    ip_address: string | null;
    user_name: string | null;
    user_email: string | null;
    created_at: string;
}

// ==========================================
// PAGINATION
// ==========================================

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

// ==========================================
// INERTIA SHARED PROPS
// ==========================================

export interface SharedProps {
    [key: string]: any;
    auth: {
        user: User;
    };
    tenant: Tenant;
    flash: {
        success?: string;
        error?: string;
        warning?: string;
        info?: string;
    };
    ziggy: {
        url: string;
        port: number | null;
        defaults: Record<string, any>;
        location: string;
    };
}

// ==========================================
// MODULE PLACEHOLDERS (will be expanded in later phases)
// ==========================================

export interface Contact {
    id: string;
    first_name: string;
    last_name: string;
    email: string | null;
    phone: string | null;
    job_title: string | null;
    company?: Company;
    avatar_url: string | null;
    lead_status: 'new' | 'contacted' | 'qualified' | 'disqualified';
    lead_score: number;
    owner?: User;
    tags?: Tag[];
    created_at: string;
}

export interface Company {
    id: string;
    name: string;
    domain: string | null;
    industry: string | null;
    company_size: string | null;
    logo_url: string | null;
    owner?: User;
    contacts_count?: number;
    deals_count?: number;
    created_at: string;
}

export interface Deal {
    id: string;
    name: string;
    value: number;
    currency: string;
    stage?: PipelineStage;
    owner?: User;
    contacts?: Contact[];
    company?: Company;
    expected_close_date: string | null;
    win_probability: number;
    deal_type: string;
    created_at: string;
}

export interface PipelineStage {
    id: string;
    name: string;
    color: string;
    sort_order: number;
    win_probability: number;
    is_won: boolean;
    is_lost: boolean;
}

export interface Task {
    id: string;
    title: string;
    description: string | null;
    due_date: string | null;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    task_type: string;
    status: 'todo' | 'in_progress' | 'done';
    assignee?: User;
    completed_at: string | null;
    created_at: string;
}

export interface Tag {
    id: string;
    name: string;
    color: string;
}

export interface Activity {
    id: string;
    type: string;
    subject: string | null;
    body: string | null;
    properties: Record<string, any>;
    user?: User;
    created_at: string;
}

// ==========================================
// NAVIGATION
// ==========================================

export interface NavItem {
    name: string;
    href: string;
    icon: string;
    badge?: number;
    active?: boolean;
    children?: NavItem[];
}

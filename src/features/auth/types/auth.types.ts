export const ROLES = [
    'admin',
    'manager',
    'production',
    'quality',
    'warehouse',
    'sales',
    'payroll',
    'accountant',
    'viewer',
] as const;

export type Role = (typeof ROLES)[number];

export type Profile = {
    id: string;
    email: string;
    fullName: string;
    role: Role;
    isActive: boolean;
    theme: string | null;
    customTheme: unknown;
};

export type ProfileRow = {
    id: string;
    email: string;
    full_name: string;
    role: Role;
    is_active: boolean;
    theme: string | null;
    custom_theme: unknown;
};

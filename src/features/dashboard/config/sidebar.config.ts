import {
    Boxes,
    Calculator,
    CalendarCheck,
    ClipboardList,
    FileBarChart,
    Landmark,
    Cog,
    Grid3X3,
    LayoutDashboard,
    PackageCheck,
    Settings,
    Shapes,
    ShieldCheck,
    Truck,
    Users,
    type LucideIcon,
} from 'lucide-react';
import type { Role } from '@/features/auth';

export type NavLink = {
    key: string;
    href: string;
    icon: LucideIcon;
    /** Hidden from other roles (admins and managers always see it). */
    roles?: Role[];
};

export const NAV_SECTIONS: { key: 'operations' | 'fulfillment' | 'finance'; links: NavLink[] }[] = [
    {
        key: 'operations',
        links: [
            { key: 'overview', href: '/', icon: LayoutDashboard },
            { key: 'models', href: '/models', icon: Shapes },
            { key: 'sizeMatrix', href: '/size-matrix', icon: Grid3X3 },
            { key: 'materials', href: '/materials', icon: Boxes },
            { key: 'production', href: '/production', icon: Cog },
        ],
    },
    {
        key: 'fulfillment',
        links: [
            { key: 'quality', href: '/quality-control', icon: ShieldCheck },
            { key: 'finishedGoods', href: '/finished-goods', icon: PackageCheck },
            { key: 'orders', href: '/wholesale-orders', icon: Truck },
            { key: 'payroll', href: '/workers-payroll', icon: Users, roles: ['payroll'] },
            { key: 'settings', href: '/settings', icon: Settings },
        ],
    },
    {
        key: 'finance',
        links: [
            { key: 'accounts', href: '/accounts', icon: Landmark, roles: ['accountant'] },
            { key: 'dailyClosing', href: '/daily-closing', icon: CalendarCheck, roles: ['accountant'] },
            { key: 'costs', href: '/costs', icon: Calculator, roles: ['accountant'] },
            { key: 'reports', href: '/reports', icon: FileBarChart, roles: ['accountant'] },
            { key: 'auditLog', href: '/audit-log', icon: ClipboardList, roles: ['accountant'] },
        ],
    },
];

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './AdminSidebar.module.css';
import type { Provider } from '@/lib/supabase/types';
import {
    LayoutDashboard,
    Calendar,
    Users,
    DollarSign,
    Settings,
    ChevronLeft,
    LogOut,
} from 'lucide-react';

interface AdminSidebarProps {
    provider: Provider;
    activeItem: 'dashboard' | 'calendar' | 'clients' | 'earnings' | 'settings';
}

const navItems = [
    { id: 'dashboard', label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { id: 'calendar', label: 'Calendar', href: '/admin/bookings', icon: Calendar },
    { id: 'clients', label: 'Clients', href: '/admin/clients', icon: Users },
    { id: 'earnings', label: 'Earnings', href: '/admin/earnings', icon: DollarSign },
    { id: 'settings', label: 'Settings', href: '/admin/availability', icon: Settings },
];

const STORAGE_KEY = 'admin-sidebar-collapsed';

export function AdminSidebar({ provider, activeItem }: AdminSidebarProps): React.ReactElement {
    const [collapsed, setCollapsed] = useState(false);
    const [mounted, setMounted] = useState(false);
    const router = useRouter();

    useEffect(() => {
        setMounted(true);
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === 'true') {
            setCollapsed(true);
        }
    }, []);

    const toggleCollapse = (): void => {
        const newState = !collapsed;
        setCollapsed(newState);
        localStorage.setItem(STORAGE_KEY, String(newState));
        window.dispatchEvent(new CustomEvent('sidebar-toggle', { detail: { collapsed: newState } }));
    };

    useEffect(() => {
        if (mounted) {
            window.dispatchEvent(new CustomEvent('sidebar-toggle', { detail: { collapsed } }));
        }
    }, [collapsed, mounted]);

    const handleLogout = async (): Promise<void> => {
        router.push('/admin');
    };

    return (
        <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
            {/* Logo */}
            <div className={styles.header}>
                <Link href="/admin/dashboard" className={styles.logo}>
                    <div className={styles.logoIcon}>
                        <Calendar size={20} strokeWidth={2.5} />
                    </div>
                    {!collapsed && (
                        <div className={styles.logoTextContainer}>
                            <span className={styles.logoText}>ZenBook</span>
                            <span className={styles.logoSubtext}>Provider Portal</span>
                        </div>
                    )}
                </Link>
            </div>

            {/* Navigation */}
            <nav className={styles.nav}>
                {navItems.map((item) => {
                    const IconComponent = item.icon;
                    const isActive = activeItem === item.id;
                    return (
                        <Link
                            key={item.id}
                            href={item.href}
                            className={`${styles.navItem} ${isActive ? styles.active : ''}`}
                            data-tooltip={item.label}
                        >
                            <span className={styles.navIcon}>
                                <IconComponent size={20} strokeWidth={isActive ? 2.5 : 2} />
                            </span>
                            {!collapsed && <span className={styles.navLabel}>{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>

            {/* Toggle Button */}
            <button
                className={styles.toggleBtn}
                onClick={toggleCollapse}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
                <ChevronLeft
                    className={`${styles.toggleIcon} ${collapsed ? styles.rotated : ''}`}
                    size={20}
                />
            </button>

            {/* Profile */}
            <div className={styles.profile}>
                <div className={styles.avatar}>
                    {provider.name.charAt(0).toUpperCase()}
                </div>
                {!collapsed && (
                    <div className={styles.profileInfo}>
                        <span className={styles.profileName}>{provider.name}</span>
                        <span className={styles.profileBadge}>Pro Account</span>
                    </div>
                )}
            </div>
        </aside>
    );
}

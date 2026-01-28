'use client';

import { useState, useEffect } from 'react';
import styles from './AdminLayout.module.css';

interface AdminLayoutProps {
    children: React.ReactNode;
}

const STORAGE_KEY = 'admin-sidebar-collapsed';

export function AdminLayout({ children }: AdminLayoutProps): React.ReactElement {
    const [collapsed, setCollapsed] = useState(false);

    useEffect(() => {
        // Load initial state from localStorage
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored === 'true') {
            setCollapsed(true);
        }

        // Listen for sidebar toggle events
        const handleToggle = (event: Event) => {
            const customEvent = event as CustomEvent<{ collapsed: boolean }>;
            setCollapsed(customEvent.detail.collapsed);
        };

        window.addEventListener('sidebar-toggle', handleToggle);
        return () => window.removeEventListener('sidebar-toggle', handleToggle);
    }, []);

    return (
        <div className={`${styles.layout} ${collapsed ? styles.collapsed : ''}`}>
            {children}
        </div>
    );
}

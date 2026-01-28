import React from 'react';
import styles from './Badge.module.css';

export type BadgeVariant =
    | 'default'
    | 'success'
    | 'warning'
    | 'error'
    | 'info'
    | 'pending';

export interface BadgeProps {
    variant?: BadgeVariant;
    children: React.ReactNode;
    className?: string;
}

export function Badge({
    variant = 'default',
    children,
    className = ''
}: BadgeProps): React.ReactElement {
    return (
        <span className={`${styles.badge} ${styles[variant]} ${className}`}>
            {children}
        </span>
    );
}

// Pre-configured badges for booking statuses
export function StatusBadge({ status }: { status: string }): React.ReactElement {
    const config: Record<string, { variant: BadgeVariant; label: string }> = {
        pending_approval: { variant: 'warning', label: 'Pending Approval' },
        pending_calendar: { variant: 'info', label: 'Confirmed' },
        confirmed: { variant: 'success', label: 'Confirmed' },
        cancelled: { variant: 'error', label: 'Cancelled' },
        rescheduled: { variant: 'info', label: 'Rescheduled' },
    };

    const { variant, label } = config[status] || { variant: 'default', label: status };

    return <Badge variant={variant}>{label}</Badge>;
}

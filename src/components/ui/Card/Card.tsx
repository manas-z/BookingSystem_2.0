import React from 'react';
import styles from './Card.module.css';

export interface CardProps {
    children: React.ReactNode;
    className?: string;
    padding?: 'none' | 'sm' | 'md' | 'lg';
    hover?: boolean;
}

export function Card({
    children,
    className = '',
    padding = 'md',
    hover = false,
}: CardProps): React.ReactElement {
    const classNames = [
        styles.card,
        styles[`padding-${padding}`],
        hover ? styles.hover : '',
        className,
    ].filter(Boolean).join(' ');

    return (
        <div className={classNames}>
            {children}
        </div>
    );
}

export interface CardHeaderProps {
    children: React.ReactNode;
    className?: string;
}

export function CardHeader({ children, className = '' }: CardHeaderProps): React.ReactElement {
    return (
        <div className={`${styles.header} ${className}`}>
            {children}
        </div>
    );
}

export interface CardTitleProps {
    children: React.ReactNode;
    className?: string;
}

export function CardTitle({ children, className = '' }: CardTitleProps): React.ReactElement {
    return (
        <h3 className={`${styles.title} ${className}`}>
            {children}
        </h3>
    );
}

export interface CardContentProps {
    children: React.ReactNode;
    className?: string;
}

export function CardContent({ children, className = '' }: CardContentProps): React.ReactElement {
    return (
        <div className={`${styles.content} ${className}`}>
            {children}
        </div>
    );
}

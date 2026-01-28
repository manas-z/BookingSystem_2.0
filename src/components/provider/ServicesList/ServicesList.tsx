import Link from 'next/link';
import styles from './ServicesList.module.css';
import { Button } from '@/components/ui';
import type { Service } from '@/lib/supabase/types';

interface ServicesListProps {
    services: Service[];
    providerSlug: string;
}

function formatPrice(cents: number): string {
    if (cents === 0) return 'Free';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
    }).format(cents / 100);
}

function formatDuration(minutes: number): string {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (mins === 0) return `${hours} hr`;
    return `${hours} hr ${mins} min`;
}

export function ServicesList({ services, providerSlug }: ServicesListProps): React.ReactElement {
    if (services.length === 0) {
        return (
            <p className={styles.empty}>No services available at this time.</p>
        );
    }

    return (
        <div className={styles.grid}>
            {services.map((service) => (
                <article key={service.id} className={styles.card}>
                    <div className={styles.cardContent}>
                        <h3 className={styles.serviceName}>{service.name}</h3>
                        {service.description && (
                            <p className={styles.description}>{service.description}</p>
                        )}
                        <div className={styles.meta}>
                            <span className={styles.duration}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M12 6v6l4 2" />
                                </svg>
                                {formatDuration(service.duration_minutes)}
                            </span>
                            <span className={styles.price}>{formatPrice(service.price_cents)}</span>
                        </div>
                    </div>
                    <div className={styles.cardAction}>
                        <Link href={`/${providerSlug}/book?service=${service.id}`}>
                            <Button variant="secondary" size="sm">Book</Button>
                        </Link>
                    </div>
                </article>
            ))}
        </div>
    );
}

import styles from './ServiceStep.module.css';
import type { Service } from '@/lib/supabase/types';

interface ServiceStepProps {
    services: Service[];
    selectedServiceId: string | null;
    onSelect: (service: Service) => void;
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

export function ServiceStep({ services, selectedServiceId, onSelect }: ServiceStepProps): React.ReactElement {
    if (services.length === 0) {
        return (
            <div className={styles.empty}>
                <p>No services available at this time.</p>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Select a Service</h2>
            <p className={styles.subtitle}>Choose the type of session you would like to book.</p>

            <div className={styles.list}>
                {services.map((service) => (
                    <button
                        key={service.id}
                        className={`${styles.card} ${selectedServiceId === service.id ? styles.selected : ''}`}
                        onClick={() => onSelect(service)}
                    >
                        <div className={styles.cardContent}>
                            <h3 className={styles.serviceName}>{service.name}</h3>
                            {service.description && (
                                <p className={styles.description}>{service.description}</p>
                            )}
                            <div className={styles.meta}>
                                <span className={styles.duration}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                        <circle cx="12" cy="12" r="10" />
                                        <path d="M12 6v6l4 2" />
                                    </svg>
                                    {formatDuration(service.duration_minutes)}
                                </span>
                                <span className={styles.price}>{formatPrice(service.price_cents)}</span>
                            </div>
                        </div>
                        <div className={styles.selectIndicator}>
                            {selectedServiceId === service.id ? (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--color-primary)">
                                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                                </svg>
                            ) : (
                                <div className={styles.selectCircle} />
                            )}
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
}

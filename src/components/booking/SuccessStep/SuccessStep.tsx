import Link from 'next/link';
import styles from './SuccessStep.module.css';
import { Button } from '@/components/ui';
import type { Provider } from '@/lib/supabase/types';
import type { BookingResult } from '@/app/[slug]/book/BookingPageClient';

interface SuccessStepProps {
    result: BookingResult;
    provider: Provider;
}

export function SuccessStep({ result, provider }: SuccessStepProps): React.ReactElement {
    const isPending = result.status === 'pending_approval';

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={styles.iconWrapper}>
                    {isPending ? (
                        <div className={styles.pendingIcon}>🕐</div>
                    ) : (
                        <div className={styles.successIcon}>✓</div>
                    )}
                </div>

                <h1 className={styles.title}>
                    {isPending ? 'Request Submitted!' : 'Booking Confirmed!'}
                </h1>

                <p className={styles.message}>
                    {isPending
                        ? `Your request for ${result.serviceName} has been sent to ${result.providerName}. You will receive an email once it is approved.`
                        : `Your ${result.serviceName} session with ${result.providerName} is confirmed.`
                    }
                </p>

                <div className={styles.details}>
                    <div className={styles.detailRow}>
                        <span className={styles.detailIcon}>📅</span>
                        <span className={styles.detailText}>{result.dateTime}</span>
                    </div>
                    <div className={styles.detailRow}>
                        <span className={styles.detailIcon}>👤</span>
                        <span className={styles.detailText}>{result.providerName}</span>
                    </div>
                </div>

                {!isPending && (
                    <div className={styles.calendarSync}>
                        <span className={styles.syncIcon}>🔄</span>
                        <span className={styles.syncText}>
                            Adding to calendar...
                        </span>
                    </div>
                )}

                <div className={styles.actions}>
                    <Link href={`/${provider.slug}`}>
                        <Button variant="secondary">Back to Profile</Button>
                    </Link>
                </div>

                <p className={styles.loginHint}>
                    Want to manage your bookings?{' '}
                    <Link href="/client" className={styles.link}>
                        Access your dashboard
                    </Link>
                </p>
            </div>
        </div>
    );
}

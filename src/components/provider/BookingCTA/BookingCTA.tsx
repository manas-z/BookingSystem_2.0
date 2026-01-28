import Link from 'next/link';
import styles from './BookingCTA.module.css';
import { Button } from '@/components/ui';

interface BookingCTAProps {
    providerName: string;
    providerSlug: string;
    ctaText: string;
    ctaLink: string;
    brandColor: string;
}

export function BookingCTA({
    providerName,
    providerSlug,
    ctaText,
    ctaLink,
    brandColor,
}: BookingCTAProps): React.ReactElement {
    return (
        <section
            className={styles.cta}
            style={{ '--brand-color': brandColor } as React.CSSProperties}
        >
            <div className={styles.container}>
                <h2 className={styles.title}>Ready to get started?</h2>
                <p className={styles.subtitle}>
                    Book a session with {providerName} and take the first step toward your goals.
                </p>
                <Link href={ctaLink}>
                    <Button size="lg" className={styles.button}>{ctaText}</Button>
                </Link>
            </div>
        </section>
    );
}

import Link from 'next/link';
import styles from './page.module.css';
import { Card, Button } from '@/components/ui';

export default function StartPage() {
    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.container}>
                    <span className={styles.logo}>BookingPro</span>
                </div>
            </header>

            <main className={styles.main}>
                <div className={styles.container}>
                    <h1 className={styles.title}>How do you want to use BookingPro?</h1>
                    <p className={styles.subtitle}>Choose the setup that matches your goals.</p>

                    <div className={styles.grid}>
                        <Card className={styles.card}>
                            <div className={styles.icon}>🌍</div>
                            <h2 className={styles.cardTitle}>Get Discovered</h2>
                            <p className={styles.cardDescription}>
                                List your services on our marketplace. specific for businesses and professionals looking for new clients.
                            </p>
                            <div className={styles.features}>
                                <span>✓ Public Directory Listing</span>
                                <span>✓ Searchable Profile</span>
                                <span>✓ SEO Optimized</span>
                            </div>
                            <Link href="/onboarding?mode=directory" className={styles.link}>
                                <Button className={styles.button}>Select Directory Mode</Button>
                            </Link>
                        </Card>

                        <Card className={styles.card}>
                            <div className={styles.icon}>🔒</div>
                            <h2 className={styles.cardTitle}>Private Booking Page</h2>
                            <p className={styles.cardDescription}>
                                A branded booking link for your existing clients. You control who sees it.
                            </p>
                            <div className={styles.features}>
                                <span>✓ Unlisted Profile</span>
                                <span>✓ Link-Only Access</span>
                                <span>✓ White-label Ready</span>
                            </div>
                            <Link href="/onboarding?mode=private" className={styles.link}>
                                <Button className={styles.button} variant="outline">Select Private Mode</Button>
                            </Link>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
}

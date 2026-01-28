import Link from 'next/link';
import styles from './page.module.css';
import { Button } from '@/components/ui';

export default function HomePage(): React.ReactElement {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <span className={styles.logo}>BookingPro</span>
          <nav className={styles.nav}>
            <Link href="/admin" className={styles.navLink}>Provider Login</Link>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.hero}>
          <h1 className={styles.title}>
            Professional Booking<br />Made Simple
          </h1>
          <p className={styles.subtitle}>
            The booking platform for coaches, consultants, and mentors.
            One link, reliable bookings, zero admin headaches.
          </p>
          <div className={styles.actions}>
            <Link href="/onboarding">
              <Button size="lg">Get Started Free</Button>
            </Link>
            <Link href="/browse">
              <Button variant="secondary" size="lg">Browse Providers</Button>
            </Link>
          </div>
        </div>

        <div className={styles.features}>
          <div className={styles.feature}>
            <div className={styles.featureIcon}>📅</div>
            <h3 className={styles.featureTitle}>Smart Scheduling</h3>
            <p className={styles.featureText}>
              Set your weekly hours, buffer times, and let clients book instantly or request approval.
            </p>
          </div>
          <div className={styles.feature}>
            <div className={styles.featureIcon}>🔒</div>
            <h3 className={styles.featureTitle}>No Double Bookings</h3>
            <p className={styles.featureText}>
              Atomic slot locking ensures your calendar stays conflict-free, always.
            </p>
          </div>
          <div className={styles.feature}>
            <div className={styles.featureIcon}>📱</div>
            <h3 className={styles.featureTitle}>One Link</h3>
            <p className={styles.featureText}>
              Share your professional profile page. Clients book in seconds.
            </p>
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        <p>© {new Date().getFullYear()} BookingPro</p>
      </footer>
    </div>
  );
}

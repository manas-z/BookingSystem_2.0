import styles from './DashboardStats.module.css';
import { DollarSign, Calendar, Clock } from 'lucide-react';

interface DashboardStatsProps {
    stats: {
        totalBookings: number;
        pendingApprovals: number;
        todaysSessions: number;
    };
    nextClient?: {
        name: string;
        minutesUntil: number;
        serviceName: string;
    } | null;
}

export function DashboardStats({ stats, nextClient }: DashboardStatsProps): React.ReactElement {
    // Calculate mock revenue (in a real app, this would come from the backend)
    const todaysRevenue = stats.todaysSessions * 75; // Assume $75 per session
    
    return (
        <div className={styles.grid}>
            {/* Today's Revenue */}
            <div className={styles.card}>
                <div className={`${styles.iconBox} ${styles.blue}`}>
                    <DollarSign size={20} strokeWidth={2.5} />
                </div>
                <div className={styles.content}>
                    <span className={styles.label}>Today's Revenue</span>
                    <span className={styles.value}>${todaysRevenue.toFixed(2)}</span>
                    <span className={styles.trend}>
                        <span className={styles.trendUp}>↗</span> +12% vs yesterday
                    </span>
                </div>
            </div>

            {/* Weekly Bookings */}
            <div className={styles.card}>
                <div className={`${styles.iconBox} ${styles.orange}`}>
                    <Calendar size={20} strokeWidth={2.5} />
                </div>
                <div className={styles.content}>
                    <span className={styles.label}>Weekly Bookings</span>
                    <span className={styles.value}>{stats.totalBookings}</span>
                    <span className={styles.subtext}>+ 2 new this week</span>
                </div>
            </div>

            {/* Next Client In */}
            <div className={styles.card}>
                <div className={`${styles.iconBox} ${styles.teal}`}>
                    <Clock size={20} strokeWidth={2.5} />
                </div>
                <div className={styles.content}>
                    <span className={styles.label}>Next Client In</span>
                    <span className={styles.value}>
                        {nextClient ? `${nextClient.minutesUntil} mins` : 'No upcoming'}
                    </span>
                    {nextClient && (
                        <span className={styles.subtext}>
                            {nextClient.name} - {nextClient.serviceName}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

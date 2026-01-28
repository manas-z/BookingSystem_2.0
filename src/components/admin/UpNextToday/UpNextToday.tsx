import styles from './UpNextToday.module.css';
import type { Booking, Service, Client } from '@/lib/supabase/types';

interface BookingWithDetails extends Booking {
    service: Service | null;
    client: Client;
}

interface UpNextTodayProps {
    bookings: BookingWithDetails[];
}

export function UpNextToday({ bookings }: UpNextTodayProps): React.ReactElement {
    const formatTime = (dateStr: string): string => {
        return new Date(dateStr).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        }).toUpperCase().replace(' ', '');
    };

    const getDuration = (startTime: string, endTime: string): string => {
        const start = new Date(startTime);
        const end = new Date(endTime);
        const diffMs = end.getTime() - start.getTime();
        const diffMins = Math.round(diffMs / 60000);
        return `${diffMins}m`;
    };

    const getStatusLabel = (status: string): { label: string; variant: 'confirmed' | 'pending' } => {
        if (status === 'confirmed' || status === 'pending_calendar') {
            return { label: 'CONFIRMED', variant: 'confirmed' };
        }
        return { label: 'PENDING', variant: 'pending' };
    };

    if (bookings.length === 0) {
        return (
            <div className={styles.empty}>
                <p>No upcoming sessions today.</p>
            </div>
        );
    }

    return (
        <div className={styles.list}>
            {bookings.map((booking) => {
                const status = getStatusLabel(booking.status);
                return (
                    <div key={booking.id} className={styles.item}>
                        <div className={styles.timeColumn}>
                            <span className={styles.time}>{formatTime(booking.start_time)}</span>
                            <span className={styles.duration}>
                                {getDuration(booking.start_time, booking.end_time)}
                            </span>
                        </div>
                        <div className={styles.indicator} />
                        <div className={styles.details}>
                            <span className={styles.clientName}>{booking.client.name}</span>
                            <span className={styles.serviceName}>{booking.service?.name || 'Session'}</span>
                        </div>
                        <span className={`${styles.badge} ${styles[status.variant]}`}>
                            {status.label}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

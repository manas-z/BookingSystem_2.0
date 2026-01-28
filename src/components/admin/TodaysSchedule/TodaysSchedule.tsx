import styles from './TodaysSchedule.module.css';
import { StatusBadge } from '@/components/ui';
import type { Booking, Service, Client } from '@/lib/supabase/types';

interface BookingWithDetails extends Booking {
    service: Service | null;
    client: Client;
}

interface TodaysScheduleProps {
    bookings: BookingWithDetails[];
}

export function TodaysSchedule({ bookings }: TodaysScheduleProps): React.ReactElement {
    const formatTime = (dateStr: string): string => {
        return new Date(dateStr).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    };

    if (bookings.length === 0) {
        return (
            <div className={styles.empty}>
                <p>No sessions scheduled for today.</p>
            </div>
        );
    }

    return (
        <div className={styles.list}>
            {bookings.map((booking) => (
                <div key={booking.id} className={styles.item}>
                    <div className={styles.time}>
                        {formatTime(booking.start_time)}
                    </div>
                    <div className={styles.details}>
                        <span className={styles.clientName}>{booking.client.name}</span>
                        <span className={styles.serviceName}>{booking.service?.name || 'Session'}</span>
                    </div>
                    <StatusBadge status={booking.status} />
                </div>
            ))}
        </div>
    );
}

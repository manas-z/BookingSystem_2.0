'use client';

import { useState } from 'react';
import styles from './ClientBookingsList.module.css';
import { Button, Badge, StatusBadge, Card } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { Booking, Service, Provider } from '@/lib/supabase/types';

interface BookingWithDetails extends Booking {
    service: Service | null;
    provider: Provider;
}

interface ClientBookingsListProps {
    bookings: BookingWithDetails[];
    emptyMessage: string;
    showActions: boolean;
}

export function ClientBookingsList({
    bookings,
    emptyMessage,
    showActions
}: ClientBookingsListProps): React.ReactElement {
    const [cancellingId, setCancellingId] = useState<string | null>(null);

    const formatDate = (dateStr: string): string => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const formatTime = (dateStr: string): string => {
        return new Date(dateStr).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
        });
    };

    const handleCancel = async (bookingId: string): Promise<void> => {
        if (!confirm('Are you sure you want to cancel this booking?')) return;

        setCancellingId(bookingId);
        try {
            const supabase = createClient();

            // Update booking status
            await supabase
                .from('bookings')
                .update({ status: 'cancelled' } as never)
                .eq('id', bookingId);

            // Delete associated booked slots
            await supabase
                .from('booked_slots')
                .delete()
                .eq('booking_id', bookingId);

            // Refresh the page to show updated data
            window.location.reload();
        } catch (error) {
            console.error('Cancel error:', error);
            alert('Failed to cancel booking. Please try again.');
        } finally {
            setCancellingId(null);
        }
    };

    if (bookings.length === 0) {
        return (
            <div className={styles.empty}>
                <p>{emptyMessage}</p>
            </div>
        );
    }

    return (
        <div className={styles.list}>
            {bookings.map((booking) => (
                <Card key={booking.id} className={styles.card}>
                    <div className={styles.cardContent}>
                        <div className={styles.dateTime}>
                            <span className={styles.date}>{formatDate(booking.start_time)}</span>
                            <span className={styles.time}>{formatTime(booking.start_time)}</span>
                        </div>

                        <div className={styles.details}>
                            <h3 className={styles.serviceName}>
                                {booking.service?.name || 'Session'}
                            </h3>
                            <p className={styles.providerName}>
                                with {booking.provider.name}
                            </p>
                            <div className={styles.meta}>
                                <StatusBadge status={booking.status} />
                                {booking.service && (
                                    <span className={styles.duration}>
                                        {booking.service.duration_minutes} min
                                    </span>
                                )}
                            </div>
                        </div>

                        {showActions && booking.status !== 'cancelled' && (
                            <div className={styles.actions}>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleCancel(booking.id)}
                                    loading={cancellingId === booking.id}
                                >
                                    Cancel
                                </Button>
                            </div>
                        )}
                    </div>
                </Card>
            ))}
        </div>
    );
}

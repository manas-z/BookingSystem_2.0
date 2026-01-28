'use client';

import { useState } from 'react';
import styles from './PendingApprovals.module.css';
import { Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { Booking, Service, Client } from '@/lib/supabase/types';
import { Calendar, Check, X } from 'lucide-react';

interface BookingWithDetails extends Booking {
    service: Service | null;
    client: Client;
}

interface PendingApprovalsProps {
    bookings: BookingWithDetails[];
}

export function PendingApprovals({ bookings }: PendingApprovalsProps): React.ReactElement {
    const [processing, setProcessing] = useState<string | null>(null);

    const formatDateTime = (dateStr: string): string => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        }) + ' • ' + new Date(dateStr).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };

    const getTimeAgo = (dateStr: string): string => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
        const diffInMinutes = Math.floor(diffInSeconds / 60);
        if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
        const diffInHours = Math.floor(diffInMinutes / 60);
        if (diffInHours < 24) return `${diffInHours}h ago`;
        const diffInDays = Math.floor(diffInHours / 24);
        return `${diffInDays}d ago`;
    };

    const handleAction = async (bookingId: string, action: 'approve' | 'reject'): Promise<void> => {
        setProcessing(bookingId);
        try {
            const supabase = createClient();

            if (action === 'approve') {
                // Update status to pending_calendar (confirmed with calendar sync pending)
                await supabase
                    .from('bookings')
                    .update({ status: 'pending_calendar' } as never)
                    .eq('id', bookingId);

                // Update client-provider relationship to approved
                const booking = bookings.find(b => b.id === bookingId);
                if (booking) {
                    await supabase
                        .from('client_provider_relationships')
                        .update({ status: 'approved' } as never)
                        .eq('client_id', booking.client_id);
                }
            } else {
                // Cancel booking and free up slots
                await supabase
                    .from('bookings')
                    .update({ status: 'cancelled', cancellation_reason: 'Request declined by provider' } as never)
                    .eq('id', bookingId);

                await supabase
                    .from('booked_slots')
                    .delete()
                    .eq('booking_id', bookingId);
            }

            window.location.reload();
        } catch (error) {
            console.error('Action error:', error);
            alert('Something went wrong. Please try again.');
        } finally {
            setProcessing(null);
        }
    };

    if (bookings.length === 0) {
        return (
            <div className={styles.empty}>
                <p>No pending approvals.</p>
            </div>
        );
    }

    // Limit to 3 items for the dashboard view
    const displayBookings = bookings.slice(0, 3);

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3 className={styles.title}>Pending Approvals</h3>
                <span className={styles.badge}>{bookings.length}</span>
            </div>
            
            <div className={styles.list}>
                {displayBookings.map((booking) => (
                    <div key={booking.id} className={styles.card}>
                        <div className={styles.topRow}>
                            <div className={styles.userInfo}>
                                <div className={styles.avatar}>
                                    {booking.client.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h4 className={styles.clientName}>{booking.client.name}</h4>
                                    <p className={styles.serviceName}>{booking.service?.name || 'Session'}</p>
                                </div>
                            </div>
                            <span className={styles.timeAgo}>{getTimeAgo(booking.created_at)}</span>
                        </div>

                        <div className={styles.dateRow}>
                            <Calendar size={14} className={styles.icon} />
                            <span>{formatDateTime(booking.start_time)}</span>
                        </div>
                        
                        <div className={styles.actions}>
                            <button
                                className={styles.approveBtn}
                                onClick={() => handleAction(booking.id, 'approve')}
                                disabled={processing !== null}
                            >
                                {processing === booking.id ? '...' : 'Approve'}
                            </button>
                            <button
                                className={styles.declineBtn}
                                onClick={() => handleAction(booking.id, 'reject')}
                                disabled={processing !== null}
                            >
                                Decline
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <button className={styles.viewAllBtn}>
                View All Requests
            </button>
        </div>
    );
}

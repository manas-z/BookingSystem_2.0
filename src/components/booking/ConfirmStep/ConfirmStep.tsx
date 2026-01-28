'use client';

import { useState } from 'react';
import styles from './ConfirmStep.module.css';
import { Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { Provider, BookingStatus, Client, Booking } from '@/lib/supabase/types';
import type { BookingData, BookingResult } from '@/app/[slug]/book/BookingPageClient';

interface ConfirmStepProps {
    provider: Provider;
    bookingData: BookingData;
    onSuccess: (result: BookingResult) => void;
    onError: (error: string) => void;
    onBack: () => void;
}

function formatPrice(cents: number): string {
    if (cents === 0) return 'Free';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
    }).format(cents / 100);
}

export function ConfirmStep({
    provider,
    bookingData,
    onSuccess,
    onError,
    onBack
}: ConfirmStepProps): React.ReactElement {
    const [submitting, setSubmitting] = useState(false);

    const formattedDate = bookingData.date
        ? new Date(bookingData.date + 'T00:00:00').toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        })
        : '';

    const formattedTime = bookingData.time
        ? (() => {
            const [hours, minutes] = bookingData.time.split(':');
            const hour = parseInt(hours, 10);
            const ampm = hour >= 12 ? 'PM' : 'AM';
            const displayHour = hour % 12 || 12;
            return `${displayHour}:${minutes} ${ampm}`;
        })()
        : '';

    const handleConfirm = async (): Promise<void> => {
        if (!bookingData.service || !bookingData.date || !bookingData.time) return;

        setSubmitting(true);

        try {
            const supabase = createClient();

            // 1. Upsert client
            const { data: clientData, error: clientError } = await supabase
                .rpc('upsert_client', {
                    p_email: bookingData.clientEmail.toLowerCase(),
                    p_name: bookingData.clientName,
                    p_phone: bookingData.clientPhone || null,
                } as never);

            if (clientError) throw clientError;

            const client = clientData as Client;

            // 2. Check client-provider relationship for approval status
            const { data: relationshipData } = await supabase
                .from('client_provider_relationships')
                .select('status')
                .eq('client_id', client.id)
                .eq('provider_id', provider.id)
                .single();

            const relationship = relationshipData as { status: string } | null;
            const isApprovedClient = relationship?.status === 'approved';

            // 3. Determine booking status
            let status: BookingStatus;
            if (provider.booking_mode === 'approval_required' && !isApprovedClient) {
                status = 'pending_approval';
            } else {
                status = 'pending_calendar';
            }

            // 4. Calculate slot times for multi-slot locking
            const duration = bookingData.service.duration_minutes;
            const slotCount = Math.ceil(duration / 15);
            const baseDate = new Date(`${bookingData.date}T${bookingData.time}:00Z`);

            const slotTimes: string[] = [];
            for (let i = 0; i < slotCount; i++) {
                const slotDate = new Date(baseDate.getTime() + i * 15 * 60 * 1000);
                slotTimes.push(slotDate.toISOString());
            }

            // 5. Calculate end time
            const endTime = new Date(baseDate.getTime() + duration * 60 * 1000);

            // 6. Create booking with atomic slot locking
            const { data: bookingData2, error: bookingError } = await supabase
                .rpc('create_booking_with_slots', {
                    p_provider_id: provider.id,
                    p_client_id: client.id,
                    p_service_id: bookingData.service.id,
                    p_start_time: baseDate.toISOString(),
                    p_end_time: endTime.toISOString(),
                    p_status: status,
                    p_intake_responses: bookingData.intakeResponses,
                    p_slot_times: slotTimes,
                } as never);

            if (bookingError) {
                // Check for unique constraint violation (slot already taken)
                if (bookingError.code === '23505') {
                    onError('This time slot was just booked by someone else. Please select a different time.');
                    return;
                }
                throw bookingError;
            }

            const booking = bookingData2 as Booking;

            // 7. Create or update client-provider relationship if new
            if (!relationship) {
                await supabase
                    .from('client_provider_relationships')
                    .insert({
                        client_id: client.id,
                        provider_id: provider.id,
                        status: provider.booking_mode === 'approval_required' ? 'pending' : 'approved',
                    } as never);
            }

            onSuccess({
                bookingId: booking.id,
                status: status,
                providerName: provider.name,
                serviceName: bookingData.service.name,
                dateTime: `${formattedDate} at ${formattedTime}`,
            });

        } catch (error) {
            console.error('Booking error:', error);
            onError('Something went wrong. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Confirm Your Booking</h2>
            <p className={styles.subtitle}>Please review your booking details below.</p>

            <div className={styles.summary}>
                <div className={styles.row}>
                    <span className={styles.label}>Service</span>
                    <span className={styles.value}>{bookingData.service?.name}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Date</span>
                    <span className={styles.value}>{formattedDate}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Time</span>
                    <span className={styles.value}>{formattedTime}</span>
                </div>
                <div className={styles.row}>
                    <span className={styles.label}>Duration</span>
                    <span className={styles.value}>{bookingData.service?.duration_minutes} minutes</span>
                </div>
                <div className={`${styles.row} ${styles.divider}`}>
                    <span className={styles.label}>Price</span>
                    <span className={`${styles.value} ${styles.price}`}>
                        {formatPrice(bookingData.service?.price_cents || 0)}
                    </span>
                </div>
            </div>

            <div className={styles.clientInfo}>
                <h3 className={styles.clientTitle}>Your Information</h3>
                <p>{bookingData.clientName}</p>
                <p className={styles.clientEmail}>{bookingData.clientEmail}</p>
                {bookingData.clientPhone && <p className={styles.clientPhone}>{bookingData.clientPhone}</p>}
            </div>

            {provider.booking_mode === 'approval_required' && (
                <div className={styles.notice}>
                    <span className={styles.noticeIcon}>ℹ️</span>
                    <span>
                        This provider reviews booking requests. You will receive a confirmation email once approved.
                    </span>
                </div>
            )}

            <div className={styles.actions}>
                <Button variant="ghost" onClick={onBack} disabled={submitting}>
                    Back
                </Button>
                <Button onClick={handleConfirm} loading={submitting}>
                    {provider.booking_mode === 'approval_required' ? 'Submit Request' : 'Confirm Booking'}
                </Button>
            </div>
        </div>
    );
}

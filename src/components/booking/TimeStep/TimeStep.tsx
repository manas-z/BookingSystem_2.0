'use client';

import { useState, useEffect } from 'react';
import styles from './TimeStep.module.css';
import { Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { AvailabilitySlot, AvailabilityRule, AvailabilityOverride } from '@/lib/supabase/types';

interface TimeStepProps {
    providerId: string;
    date: string;
    duration: number;
    selectedTime: string | null;
    onSelect: (time: string) => void;
    onBack: () => void;
}

interface GroupedSlots {
    morning: AvailabilitySlot[];
    afternoon: AvailabilitySlot[];
    evening: AvailabilitySlot[];
}

function groupSlotsByPeriod(slots: AvailabilitySlot[]): GroupedSlots {
    const groups: GroupedSlots = { morning: [], afternoon: [], evening: [] };

    slots.forEach(slot => {
        const hour = parseInt(slot.time.split(':')[0], 10);
        if (hour < 12) {
            groups.morning.push(slot);
        } else if (hour < 17) {
            groups.afternoon.push(slot);
        } else {
            groups.evening.push(slot);
        }
    });

    return groups;
}

export function TimeStep({
    providerId,
    date,
    duration,
    selectedTime,
    onSelect,
    onBack
}: TimeStepProps): React.ReactElement {
    const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchSlots(): Promise<void> {
            setLoading(true);
            setError(null);

            try {
                const supabase = createClient();

                // Check cache first
                const { data: cached } = await supabase
                    .from('availability_cache')
                    .select('slots_json')
                    .eq('provider_id', providerId)
                    .eq('date', date)
                    .single();

                const cachedData = cached as { slots_json: { slots: AvailabilitySlot[] } } | null;

                if (cachedData?.slots_json) {
                    setSlots(cachedData.slots_json.slots || []);
                } else {
                    // Generate slots on-demand (simplified for MVP)
                    // In production, this would call a server action
                    const generatedSlots = await generateAvailabilitySlots(providerId, date, duration, supabase);
                    setSlots(generatedSlots);
                }
            } catch {
                setError('Failed to load available times. Please try again.');
            } finally {
                setLoading(false);
            }
        }

        fetchSlots();
    }, [providerId, date, duration]);

    const groupedSlots = groupSlotsByPeriod(slots);
    const availableSlots = slots.filter(s => s.available);

    const formatTime = (time: string): string => {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    });

    if (loading) {
        return (
            <div className={styles.container}>
                <h2 className={styles.title}>Select a Time</h2>
                <p className={styles.subtitle}>{formattedDate}</p>
                <div className={styles.loading}>
                    <div className={styles.spinner} />
                    <p>Loading available times...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.container}>
                <h2 className={styles.title}>Select a Time</h2>
                <p className={styles.subtitle}>{formattedDate}</p>
                <div className={styles.error}>{error}</div>
                <div className={styles.actions}>
                    <Button variant="ghost" onClick={onBack}>Back</Button>
                </div>
            </div>
        );
    }

    if (availableSlots.length === 0) {
        return (
            <div className={styles.container}>
                <h2 className={styles.title}>Select a Time</h2>
                <p className={styles.subtitle}>{formattedDate}</p>
                <div className={styles.empty}>
                    <p>No available times for this date.</p>
                    <p className={styles.emptyHint}>Please select a different date.</p>
                </div>
                <div className={styles.actions}>
                    <Button variant="ghost" onClick={onBack}>Back</Button>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Select a Time</h2>
            <p className={styles.subtitle}>{formattedDate}</p>

            {Object.entries(groupedSlots).map(([period, periodSlots]) => {
                const availablePeriodSlots = periodSlots.filter((s: AvailabilitySlot) => s.available);
                if (availablePeriodSlots.length === 0) return null;

                return (
                    <div key={period} className={styles.period}>
                        <h3 className={styles.periodTitle}>
                            {period.charAt(0).toUpperCase() + period.slice(1)}
                        </h3>
                        <div className={styles.slots}>
                            {availablePeriodSlots.map((slot: AvailabilitySlot) => (
                                <button
                                    key={slot.time}
                                    className={`${styles.slot} ${selectedTime === slot.time ? styles.selected : ''}`}
                                    onClick={() => onSelect(slot.time)}
                                >
                                    {formatTime(slot.time)}
                                </button>
                            ))}
                        </div>
                    </div>
                );
            })}

            <div className={styles.actions}>
                <Button variant="ghost" onClick={onBack}>Back</Button>
            </div>
        </div>
    );
}

// Helper function to generate slots (simplified for MVP)
async function generateAvailabilitySlots(
    providerId: string,
    date: string,
    _duration: number,
    supabase: ReturnType<typeof createClient>
): Promise<AvailabilitySlot[]> {
    // 1. Check for specific date override
    const { data: overrideData } = await supabase
        .from('availability_overrides')
        .select('*')
        .eq('provider_id', providerId)
        .eq('date', date)
        .maybeSingle();

    const override = overrideData as AvailabilityOverride | null;

    let activeIntervals: { start: string; end: string }[] = [];

    if (override) {
        if (override.is_unavailable) {
            return []; // Date is blocked
        }
        // Use override intervals
        const intervals = override.intervals as { startTime: string; endTime: string }[];
        if (intervals && Array.isArray(intervals)) {
            activeIntervals = intervals.map(i => ({ start: i.startTime, end: i.endTime }));
        }
    } else {
        // 2. Fallback to weekly rules
        const dayOfWeek = new Date(date + 'T00:00:00').getDay();
        const { data: rulesData } = await supabase
            .from('availability_rules_weekly')
            .select('*')
            .eq('provider_id', providerId)
            .eq('day_of_week', dayOfWeek)
            .eq('is_active', true);

        const rules = (rulesData || []) as AvailabilityRule[];
        activeIntervals = rules.map(r => ({ start: r.start_time, end: r.end_time }));
    }

    if (activeIntervals.length === 0) {
        return [];
    }

    // 3. Get booked slots for this date
    const startOfDay = `${date}T00:00:00Z`;
    const endOfDay = `${date}T23:59:59Z`;

    const { data: bookedSlotsData } = await supabase
        .from('booked_slots')
        .select('slot_start')
        .eq('provider_id', providerId)
        .gte('slot_start', startOfDay)
        .lte('slot_start', endOfDay);

    const bookedSlots = (bookedSlotsData || []) as { slot_start: string }[];

    const bookedTimes = new Set(
        bookedSlots.map((s: { slot_start: string }) => {
            const d = new Date(s.slot_start);
            return `${d.getUTCHours().toString().padStart(2, '0')}:${d.getUTCMinutes().toString().padStart(2, '0')}`;
        })
    );

    // 4. Generate slots from active intervals
    const slotsMap = new Map<string, AvailabilitySlot>();

    for (const interval of activeIntervals) {
        const [startHour, startMin] = interval.start.split(':').map(Number);
        const [endHour, endMin] = interval.end.split(':').map(Number);
        const startMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;

        for (let mins = startMinutes; mins < endMinutes; mins += 15) {
            const hour = Math.floor(mins / 60);
            const min = mins % 60;
            const time = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;

            if (!slotsMap.has(time)) {
                slotsMap.set(time, {
                    time,
                    available: !bookedTimes.has(time),
                    reason: bookedTimes.has(time) ? 'booked' : undefined,
                });
            }
        }
    }

    return Array.from(slotsMap.values()).sort((a, b) => a.time.localeCompare(b.time));
}

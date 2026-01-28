'use client';

import { useState } from 'react';
import styles from './ConstraintsEditor.module.css';
import { Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { BookingConstraints } from '@/lib/supabase/types';

interface ConstraintsEditorProps {
    providerId: string;
    constraints: BookingConstraints | null;
    timezone?: string; // Optional for now to avoid break if not passed immediately
}

export function ConstraintsEditor({ providerId, constraints, timezone = 'UTC' }: ConstraintsEditorProps): React.ReactElement {
    const [saving, setSaving] = useState(false);
    const [bufferMinutes, setBufferMinutes] = useState(constraints?.buffer_minutes || 15);
    const [minimumNoticeHours, setMinimumNoticeHours] = useState(constraints?.minimum_notice_hours || 24);
    const [maxAdvanceDays, setMaxAdvanceDays] = useState(constraints?.max_advance_days || 60);
    const [currentTimezone, setCurrentTimezone] = useState(timezone);

    // Get list of timezones
    const timezones = Intl.supportedValuesOf('timeZone');

    const handleSave = async (): Promise<void> => {
        setSaving(true);
        try {
            const supabase = createClient();

            // 1. Update Constraints
            const { error: constraintError } = await supabase
                .from('booking_constraints')
                .upsert({
                    provider_id: providerId,
                    buffer_minutes: bufferMinutes,
                    minimum_notice_hours: minimumNoticeHours,
                    max_advance_days: maxAdvanceDays,
                    slot_duration_minutes: 15, // Fixed for now or add back if needed
                } as never);

            if (constraintError) throw constraintError;

            // 2. Update Timezone
            const { error: providerError } = await supabase
                .from('providers')
                .update({ timezone: currentTimezone } as never)
                .eq('id', providerId);

            if (providerError) throw providerError;

            // Invalidate availability cache
            await supabase.from('availability_cache').delete().eq('provider_id', providerId);

            alert('Settings saved successfully!');
        } catch (error) {
            console.error('Save error:', error);
            alert('Failed to save. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.grid}>
                <div className={styles.field}>
                    <label className={styles.label}>Buffer Time</label>
                    <p className={styles.hint}>Rest period between sessions</p>
                    <div className={styles.selectWrapper}>
                        <select
                            className={styles.select}
                            value={bufferMinutes}
                            onChange={(e) => setBufferMinutes(Number(e.target.value))}
                        >
                            <option value={0}>No buffer</option>
                            <option value={15}>15 minutes</option>
                            <option value={30}>30 minutes</option>
                            <option value={60}>1 hour</option>
                        </select>
                    </div>
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Minimum Notice</label>
                    <p className={styles.hint}>Prevent last-minute bookings</p>
                    <div className={styles.selectWrapper}>
                        <select
                            className={styles.select}
                            value={minimumNoticeHours}
                            onChange={(e) => setMinimumNoticeHours(Number(e.target.value))}
                        >
                            <option value={1}>1 hour</option>
                            <option value={4}>4 hours</option>
                            <option value={24}>24 hours (1 day)</option>
                            <option value={48}>48 hours (2 days)</option>
                            <option value={72}>3 days</option>
                        </select>
                    </div>
                </div>

                <div className={styles.field}>
                    <label className={styles.label}>Time Zone</label>
                    <p className={styles.hint}>Your local time zone</p>
                    <div className={styles.selectWrapper}>
                        <select
                            className={styles.select}
                            value={currentTimezone}
                            onChange={(e) => setCurrentTimezone(e.target.value)}
                        >
                            {timezones.map(tz => (
                                <option key={tz} value={tz}>{tz}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className={styles.actions}>
                <Button onClick={handleSave} loading={saving} fullWidth>
                    Save Settings
                </Button>
            </div>
        </div>
    );
}

'use client';

import { useState } from 'react';
import styles from './WeeklyScheduleEditor.module.css';
import { Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { AvailabilityRule } from '@/lib/supabase/types';

// Icons
const CopyIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
);
const TrashIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
);
const PlusIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);

interface WeeklyScheduleEditorProps {
    providerId: string;
    rules: AvailabilityRule[];
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

interface TimeSlot {
    startTime: string;
    endTime: string;
}

interface DaySchedule {
    enabled: boolean;
    slots: TimeSlot[];
}

export function WeeklyScheduleEditor({ providerId, rules }: WeeklyScheduleEditorProps): React.ReactElement {
    const [saving, setSaving] = useState(false);

    // Initialize schedule from existing rules
    const initialSchedule = DAYS.map((_, index) => {
        const dayRules = rules.filter(r => r.day_of_week === index && r.is_active);
        if (dayRules.length === 0) {
            // Default: Mon-Fri active 9-5, Sat/Sun inactive
            const isWeekday = index >= 1 && index <= 5;
            return {
                enabled: isWeekday,
                slots: isWeekday ? [{ startTime: '09:00', endTime: '17:00' }] : [{ startTime: '09:00', endTime: '17:00' }], // Keep a slot available even if disabled for easy toggle
            };
        }
        return {
            enabled: true,
            slots: dayRules.map(rule => ({
                startTime: rule.start_time?.slice(0, 5) || '09:00',
                endTime: rule.end_time?.slice(0, 5) || '17:00',
            })),
        };
    });

    const [schedule, setSchedule] = useState<DaySchedule[]>(initialSchedule);

    const toggleDay = (dayIndex: number) => {
        setSchedule(prev => prev.map((day, i) => {
            if (i !== dayIndex) return day;
            const newEnabled = !day.enabled;
            // If re-enabling and no slots, add default
            let newSlots = day.slots;
            if (newEnabled && day.slots.length === 0) {
                newSlots = [{ startTime: '09:00', endTime: '17:00' }];
            }
            return { ...day, enabled: newEnabled, slots: newSlots };
        }));
    };

    const updateSlot = (dayIndex: number, slotIndex: number, field: 'startTime' | 'endTime', value: string) => {
        setSchedule(prev => prev.map((day, i) => {
            if (i !== dayIndex) return day;
            const newSlots = [...day.slots];
            newSlots[slotIndex] = { ...newSlots[slotIndex], [field]: value };
            return { ...day, slots: newSlots };
        }));
    };

    const addSlot = (dayIndex: number) => {
        setSchedule(prev => prev.map((day, i) => {
            if (i !== dayIndex) return day;
            const lastSlot = day.slots[day.slots.length - 1];
            const newStart = lastSlot?.endTime || '09:00';
            return {
                ...day,
                slots: [...day.slots, { startTime: newStart, endTime: '17:00' }], // Simple default
            };
        }));
    };

    const removeSlot = (dayIndex: number, slotIndex: number) => {
        setSchedule(prev => prev.map((day, i) => {
            if (i !== dayIndex) return day;
            const newSlots = day.slots.filter((_, idx) => idx !== slotIndex);
            // If removing last slot, disable day
            if (newSlots.length === 0) return { ...day, slots: [], enabled: false };
            return { ...day, slots: newSlots };
        }));
    };

    const copyMondayToAll = () => {
        const monday = schedule[1];
        setSchedule(prev => prev.map(day => {
            if (day.enabled) {
                return { ...day, slots: JSON.parse(JSON.stringify(monday.slots)) };
            }
            return day;
        }));
    };

    const handleSave = async (): Promise<void> => {
        setSaving(true);
        try {
            const supabase = createClient();

            // Delete existing rules
            await supabase.from('availability_rules_weekly').delete().eq('provider_id', providerId);

            // Insert new rules
            const newRules: Array<{
                provider_id: string;
                day_of_week: number;
                is_active: boolean;
                start_time: string;
                end_time: string;
            }> = [];

            schedule.forEach((day, dayIndex) => {
                if (day.enabled) {
                    day.slots.forEach(slot => {
                        newRules.push({
                            provider_id: providerId,
                            day_of_week: dayIndex,
                            is_active: true,
                            start_time: slot.startTime,
                            end_time: slot.endTime,
                        });
                    });
                }
            });

            if (newRules.length > 0) {
                const { error } = await supabase.from('availability_rules_weekly').insert(newRules as never);
                if (error) throw error;
            }

            // Invalidate availability cache
            await supabase.from('availability_cache').delete().eq('provider_id', providerId);

            alert('Schedule saved successfully!');
        } catch (error) {
            console.error('Save error:', error);
            alert('Failed to save. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h2 className={styles.title}>Weekly Hours</h2>
                <div className={styles.headerActions}>
                    <button className={styles.copyButton} onClick={copyMondayToAll}>
                        <CopyIcon /> Copy Mon to all
                    </button>
                    {/* Add more toolbar items if needed */}
                </div>
            </div>

            <div className={styles.gridHeader}>
                <div className={styles.headerLabel}>DAY</div>
                <div className={styles.headerLabel}>ACTIVE</div>
                <div className={styles.headerLabel}>TIME SLOTS</div>
                <div></div>
            </div>

            <div className={styles.scheduleList}>
                {DAYS.map((day, index) => (
                    <div key={day} className={styles.scheduleRow}>
                        <div className={styles.dayLabel}>{day}</div>
                        <div className={styles.switchWrapper}>
                            <div
                                className={`${styles.switch} ${schedule[index].enabled ? styles.active : ''}`}
                                onClick={() => toggleDay(index)}
                            >
                                <div className={styles.switchKnob} />
                            </div>
                        </div>

                        <div className={styles.slotsContainer}>
                            {schedule[index].enabled ? (
                                schedule[index].slots.map((slot, slotIdx) => (
                                    <div key={slotIdx} className={styles.slotRow}>
                                        <input
                                            type="time"
                                            className={styles.timeInput}
                                            value={slot.startTime}
                                            onChange={(e) => updateSlot(index, slotIdx, 'startTime', e.target.value)}
                                        />
                                        <span className={styles.separator}>-</span>
                                        <input
                                            type="time"
                                            className={styles.timeInput}
                                            value={slot.endTime}
                                            onChange={(e) => updateSlot(index, slotIdx, 'endTime', e.target.value)}
                                        />
                                        <button className={styles.iconBtn} onClick={() => removeSlot(index, slotIdx)}>
                                            <TrashIcon />
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <div className={styles.unavailableText}>Unavailable</div>
                            )}
                        </div>

                        <div className={styles.actionsColumn}>
                            {schedule[index].enabled && (
                                <button className={`${styles.iconBtn} ${styles.plusBtn}`} onClick={() => addSlot(index)}>
                                    <PlusIcon />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className={styles.actions}>
                <Button onClick={handleSave} loading={saving}>Save Schedule</Button>
            </div>
        </div>
    );
}

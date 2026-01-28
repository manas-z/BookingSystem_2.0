'use client';

import { useState, useEffect, useCallback } from 'react';
import styles from './DateOverrideManager.module.css';
import { Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import type { AvailabilityOverride } from '@/lib/supabase/types';

interface TimeInterval {
    startTime: string;
    endTime: string;
}

interface OverrideGroup {
    id: string; // purely for key
    start: Date;
    end: Date;
    isUnavailable: boolean;
    intervals: TimeInterval[];
    dates: string[]; // list of ISO date strings in this group
}

interface DateOverrideManagerProps {
    providerId: string;
}

// Helper to format date as YYYY-MM-DD
const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
};

// Helper to check if two dates are consecutive
const isConsecutive = (d1: Date, d2: Date): boolean => {
    const diffTime = Math.abs(d2.getTime() - d1.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays === 1;
};

// Helper to check deep equality of intervals
const areIntervalsEqual = (a: TimeInterval[], b: TimeInterval[]): boolean => {
    if (a.length !== b.length) return false;
    const sortedA = [...a].sort((x, y) => x.startTime.localeCompare(y.startTime));
    const sortedB = [...b].sort((x, y) => x.startTime.localeCompare(y.startTime));
    return sortedA.every((val, idx) => val.startTime === sortedB[idx].startTime && val.endTime === sortedB[idx].endTime);
};

export function DateOverrideManager({ providerId }: DateOverrideManagerProps): React.ReactElement {
    const [overrides, setOverrides] = useState<AvailabilityOverride[]>([]);
    const [groupedOverrides, setGroupedOverrides] = useState<OverrideGroup[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Modal State
    const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set());
    const [viewDate, setViewDate] = useState(new Date()); 
    const [isUnavailable, setIsUnavailable] = useState(false);
    const [intervals, setIntervals] = useState<TimeInterval[]>([{ startTime: '09:00', endTime: '17:00' }]);
    const [saving, setSaving] = useState(false);

    const fetchOverrides = useCallback(async () => {
        setLoading(true);
        const supabase = createClient();
        const { data } = await supabase
            .from('availability_overrides')
            .select('*')
            .eq('provider_id', providerId)
            .order('date');

        if (data) {
            setOverrides(data as AvailabilityOverride[]);
        }
        setLoading(false);
    }, [providerId]);

    useEffect(() => {
        fetchOverrides();
    }, [fetchOverrides]);

    // Grouping Logic
    useEffect(() => {
        if (!overrides.length) {
            setGroupedOverrides([]);
            return;
        }

        const groups: OverrideGroup[] = [];
        let currentGroup: OverrideGroup | null = null;

        overrides.forEach((override) => {
            const date = new Date(override.date);
            const ovIntervals = (override.intervals as unknown as TimeInterval[]) || [];

            let matches = false;
            if (currentGroup) {
                const isConsec = isConsecutive(currentGroup.end, date);
                const sameConfig =
                    override.is_unavailable === currentGroup.isUnavailable &&
                    (override.is_unavailable ? true : areIntervalsEqual(ovIntervals, currentGroup.intervals));

                if (isConsec && sameConfig) {
                    matches = true;
                }
            }

            if (matches && currentGroup) {
                currentGroup.end = date;
                currentGroup.dates.push(override.date);
            } else {
                if (currentGroup) groups.push(currentGroup);
                currentGroup = {
                    id: override.id,
                    start: date,
                    end: date,
                    isUnavailable: override.is_unavailable,
                    intervals: ovIntervals,
                    dates: [override.date],
                };
            }
        });
        if (currentGroup) groups.push(currentGroup);

        setGroupedOverrides(groups);
    }, [overrides]);

    const handleOpenModal = (group?: OverrideGroup) => {
        if (group) {
            setSelectedDates(new Set(group.dates));
            setIsUnavailable(group.isUnavailable);
            setIntervals(group.intervals.length ? group.intervals : [{ startTime: '09:00', endTime: '17:00' }]);
            setViewDate(new Date(group.start));
        } else {
            setSelectedDates(new Set());
            setIsUnavailable(false);
            setIntervals([{ startTime: '09:00', endTime: '17:00' }]);
            setViewDate(new Date());
        }
        setIsModalOpen(true);
    };

    const toggleDate = (dateStr: string) => {
        const newSet = new Set(selectedDates);
        if (newSet.has(dateStr)) {
            newSet.delete(dateStr);
        } else {
            newSet.add(dateStr);
        }
        setSelectedDates(newSet);
    };

    const handleSave = async () => {
        if (selectedDates.size === 0) return;
        setSaving(true);
        const supabase = createClient();

        try {
            const dates = Array.from(selectedDates);
            await supabase.from('availability_overrides').delete().eq('provider_id', providerId).in('date', dates);

            const rows = dates.map(date => ({
                provider_id: providerId,
                date,
                is_unavailable: isUnavailable,
                intervals: isUnavailable ? [] : intervals,
            }));

            const { error } = await supabase.from('availability_overrides').insert(rows as never);
            if (error) throw error;

            await fetchOverrides();
            setIsModalOpen(false);
        } catch (err) {
            console.error(err);
            alert('Failed to save changes');
        } finally {
            setSaving(false);
        }
    };

    const renderCalendar = () => {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startingDayOfWeek = firstDay.getDay();
        const daysInMonth = lastDay.getDate();

        const cells = [];
        for (let i = 0; i < startingDayOfWeek; i++) {
            cells.push(<div key={`empty-${i}`} className={styles.emptyDay} />);
        }
        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const isSelected = selectedDates.has(dateStr);
            const isToday = dateStr === formatDate(new Date());

            cells.push(
                <button
                    key={d}
                    className={`${styles.dayCell} ${isSelected ? styles.selected : ''} ${isToday ? styles.today : ''}`}
                    onClick={() => toggleDate(dateStr)}
                    type="button"
                >
                    {d}
                </button>
            );
        }

        return (
            <div className={styles.calendar}>
                <div className={styles.calendarHeader}>
                    <button type="button" onClick={() => setViewDate(new Date(year, month - 1))} className={styles.navBtn}>←</button>
                    <span className={styles.monthLabel}>{viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                    <button type="button" onClick={() => setViewDate(new Date(year, month + 1))} className={styles.navBtn}>→</button>
                </div>
                <div className={styles.weekHeader}>
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <span key={d}>{d}</span>)}
                </div>
                <div className={styles.daysGrid}>
                    {cells}
                </div>
            </div>
        );
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h2 className={styles.sectionTitle}>Date-specific hours</h2>
                    <p className={styles.sectionDesc}>Adjust hours for specific days</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => handleOpenModal()}>+ Hours</Button>
            </div>

            {loading ? (
                <div className={styles.loading}>Loading...</div>
            ) : groupedOverrides.length === 0 ? (
                <div className={styles.empty}>No date-specific hours set.</div>
            ) : (
                <div className={styles.list}>
                    {groupedOverrides.map((group, idx) => (
                        <div key={idx} className={styles.groupCard} onClick={() => handleOpenModal(group)}>
                            <div className={styles.groupDates}>
                                <span className={styles.dateRange}>
                                    {group.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    {group.start.getTime() !== group.end.getTime() && ` – ${group.end.getDate()}`}
                                </span>
                            </div>
                            <div className={styles.groupStatus}>
                                {group.isUnavailable ? (
                                    <span className={styles.badgeUnavailable}>Unavailable</span>
                                ) : (
                                    <div className={styles.intervalsList}>
                                        {group.intervals.map((int, i) => (
                                            <div key={i}>{int.startTime} - {int.endTime}</div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {isModalOpen && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <h2 className={styles.modalTitle}>Measure Availability</h2>
                        <div className={styles.modalBody}>
                           <div className={styles.sectionCalendar}>
                                {renderCalendar()}
                                <p className={styles.hint}>Select multiple dates to apply these hours.</p>
                            </div>
                            {selectedDates.size > 0 && (
                                <div className={styles.settingsPanel}>
                                    <div className={styles.modeSwitch}>
                                        <label className={styles.radioLabel}>
                                            <input type="radio" checked={isUnavailable} onChange={() => setIsUnavailable(true)} />
                                            Mark as Unavailable
                                        </label>
                                        <label className={styles.radioLabel}>
                                            <input type="radio" checked={!isUnavailable} onChange={() => setIsUnavailable(false)} />
                                            Set Custom Hours
                                        </label>
                                    </div>
                                    {!isUnavailable && (
                                        <div className={styles.intervalsEditor}>
                                            {intervals.map((int, i) => (
                                                <div key={i} className={styles.intervalRow}>
                                                    <input type="time" value={int.startTime} onChange={(e) => { const newInts = [...intervals]; newInts[i].startTime = e.target.value; setIntervals(newInts); }} />
                                                    <span>to</span>
                                                    <input type="time" value={int.endTime} onChange={(e) => { const newInts = [...intervals]; newInts[i].endTime = e.target.value; setIntervals(newInts); }} />
                                                    {intervals.length > 1 && <button onClick={() => setIntervals(intervals.filter((_, idx) => idx !== i))}>×</button>}
                                                </div>
                                            ))}
                                            <button className={styles.addBtn} onClick={() => setIntervals([...intervals, { startTime: '09:00', endTime: '17:00' }])}>+ Add Split</button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className={styles.modalActions}>
                            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                            <Button onClick={handleSave} loading={saving} disabled={selectedDates.size === 0}>Apply Changes</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

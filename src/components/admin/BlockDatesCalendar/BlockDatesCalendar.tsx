'use client';

import { useState, useEffect, useCallback } from 'react';
import styles from './BlockDatesCalendar.module.css';
import { createClient } from '@/lib/supabase/client';
import { Card } from '@/components/ui';

interface BlockDatesCalendarProps {
    providerId: string;
}

// Icons
const ArrowLeft = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>;
const ArrowRight = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>;
const XMark = () => <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>;

export function BlockDatesCalendar({ providerId }: BlockDatesCalendarProps): React.ReactElement {
    const [viewDate, setViewDate] = useState(new Date());
    const [blockedDates, setBlockedDates] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(false);
    
    const formatDateKey = (date: Date) => {
        const offset = date.getTimezoneOffset();
        const localDate = new Date(date.getTime() - (offset*60*1000));
        return localDate.toISOString().split('T')[0];
    };

    const fetchBlockedDates = useCallback(async () => {
        setLoading(true);
        const supabase = createClient();
        
        const { data } = await supabase
            .from('availability_overrides')
            .select('date')
            .eq('provider_id', providerId)
            .eq('is_unavailable', true);

        if (data) {
            setBlockedDates(new Set((data as unknown as { date: string }[]).map(d => d.date)));
        }
        setLoading(false);
    }, [providerId]);

    useEffect(() => {
        fetchBlockedDates();
    }, [fetchBlockedDates]);

    const toggleDate = async (date: Date) => {
        const dateStr = formatDateKey(date);
        const isBlocked = blockedDates.has(dateStr);
        const supabase = createClient();

        // Optimistic
        const newBlocked = new Set(blockedDates);
        if (isBlocked) {
            newBlocked.delete(dateStr);
        } else {
            newBlocked.add(dateStr);
        }
        setBlockedDates(newBlocked);

        try {
            if (isBlocked) {
                await supabase.from('availability_overrides').delete().eq('provider_id', providerId).eq('date', dateStr);
            } else {
                await supabase.from('availability_overrides').insert({
                    provider_id: providerId, date: dateStr, is_unavailable: true, intervals: []
                } as never);
            }
            await supabase.from('availability_cache').delete().eq('provider_id', providerId);
        } catch (error) {
            console.error(error);
            fetchBlockedDates();
        }
    };

    const changeMonth = (delta: number) => {
        setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + delta, 1));
    };

    const renderCalendar = () => {
        const year = viewDate.getFullYear();
        const month = viewDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDayIndex = firstDay.getDay(); 
        const totalDays = lastDay.getDate();

        const cells = [];
        const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        // Labels
        dayLabels.forEach(d => cells.push(<div key={`label-${d}`} className={styles.dayLabel}>{d}</div>));

        // Empty
        for (let i = 0; i < startDayIndex; i++) {
            cells.push(<div key={`empty-${i}`} className={styles.emptyCell} />);
        }

        // Days
        for (let d = 1; d <= totalDays; d++) {
            const current = new Date(year, month, d);
            const dateStr = formatDateKey(current);
            const isBlocked = blockedDates.has(dateStr);
            const isToday = dateStr === formatDateKey(new Date());

            cells.push(
                <button
                    key={dateStr}
                    className={`${styles.dayCell} ${isBlocked ? styles.blocked : ''} ${isToday ? styles.today : ''}`}
                    onClick={() => toggleDate(current)}
                >
                    <span className={styles.dayNumber}>{d}</span>
                    {isBlocked && (
                        <div className={styles.xIcon}>
                            <XMark />
                        </div>
                    )}
                </button>
            );
        }

        return <div className={styles.calendarGrid}>{cells}</div>;
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.titleInfo}>
                    <h2 className={styles.title}>Block Dates</h2>
                    <p className={styles.subtitle}>Select dates you are unavailable</p>
                </div>
                {/* Could handle loading spinner here */}
            </div>

            <div className={styles.calendarCard}>
                <div className={styles.calendarHeader}>
                    <button className={styles.navBtn} onClick={() => changeMonth(-1)}><ArrowLeft /></button>
                    <div className={styles.monthTitle}>
                        {viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </div>
                    <button className={styles.navBtn} onClick={() => changeMonth(1)}><ArrowRight /></button>
                </div>
                {renderCalendar()}
            </div>
        </div>
    );
}

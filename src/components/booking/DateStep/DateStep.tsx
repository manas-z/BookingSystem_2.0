'use client';

import { useState, useMemo } from 'react';
import styles from './DateStep.module.css';
import { Button } from '@/components/ui';

interface DateStepProps {
    providerId: string;
    selectedDate: string | null;
    onSelect: (date: string) => void;
    onBack: () => void;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function DateStep({ selectedDate, onSelect, onBack }: DateStepProps): React.ReactElement {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [currentMonth, setCurrentMonth] = useState(today.getMonth());
    const [currentYear, setCurrentYear] = useState(today.getFullYear());

    const calendarDays = useMemo(() => {
        const firstDay = new Date(currentYear, currentMonth, 1);
        const lastDay = new Date(currentYear, currentMonth + 1, 0);
        const startPadding = firstDay.getDay();

        const days: Array<{ date: Date; isCurrentMonth: boolean; isPast: boolean }> = [];

        // Previous month padding
        for (let i = startPadding - 1; i >= 0; i--) {
            const date = new Date(currentYear, currentMonth, -i);
            days.push({ date, isCurrentMonth: false, isPast: true });
        }

        // Current month
        for (let i = 1; i <= lastDay.getDate(); i++) {
            const date = new Date(currentYear, currentMonth, i);
            days.push({
                date,
                isCurrentMonth: true,
                isPast: date < today,
            });
        }

        // Next month padding
        const remaining = 42 - days.length;
        for (let i = 1; i <= remaining; i++) {
            const date = new Date(currentYear, currentMonth + 1, i);
            days.push({ date, isCurrentMonth: false, isPast: false });
        }

        return days;
    }, [currentMonth, currentYear, today]);

    const goToPrevMonth = (): void => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear(currentYear - 1);
        } else {
            setCurrentMonth(currentMonth - 1);
        }
    };

    const goToNextMonth = (): void => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear(currentYear + 1);
        } else {
            setCurrentMonth(currentMonth + 1);
        }
    };

    const formatDateString = (date: Date): string => {
        return date.toISOString().split('T')[0];
    };

    const canGoBack = currentYear > today.getFullYear() ||
        (currentYear === today.getFullYear() && currentMonth > today.getMonth());

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Select a Date</h2>
            <p className={styles.subtitle}>Choose a date for your session.</p>

            <div className={styles.calendar}>
                <div className={styles.calendarHeader}>
                    <button
                        className={styles.navButton}
                        onClick={goToPrevMonth}
                        disabled={!canGoBack}
                        aria-label="Previous month"
                    >
                        ←
                    </button>
                    <span className={styles.monthYear}>
                        {MONTHS[currentMonth]} {currentYear}
                    </span>
                    <button
                        className={styles.navButton}
                        onClick={goToNextMonth}
                        aria-label="Next month"
                    >
                        →
                    </button>
                </div>

                <div className={styles.weekdays}>
                    {DAYS.map(day => (
                        <div key={day} className={styles.weekday}>{day}</div>
                    ))}
                </div>

                <div className={styles.days}>
                    {calendarDays.map(({ date, isCurrentMonth, isPast }, index) => {
                        const dateStr = formatDateString(date);
                        const isSelected = selectedDate === dateStr;
                        const isDisabled = !isCurrentMonth || isPast;
                        const isToday = formatDateString(today) === dateStr;

                        return (
                            <button
                                key={index}
                                className={`
                  ${styles.day}
                  ${!isCurrentMonth ? styles.otherMonth : ''}
                  ${isPast ? styles.past : ''}
                  ${isSelected ? styles.selected : ''}
                  ${isToday ? styles.today : ''}
                `}
                                disabled={isDisabled}
                                onClick={() => onSelect(dateStr)}
                            >
                                {date.getDate()}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className={styles.actions}>
                <Button variant="ghost" onClick={onBack}>Back</Button>
            </div>
        </div>
    );
}

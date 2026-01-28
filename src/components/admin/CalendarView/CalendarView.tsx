'use client';

import { useState } from 'react';
import styles from './CalendarView.module.css';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarEvent {
    date: Date;
    count: number;
    color?: 'blue' | 'green' | 'orange';
}

interface CalendarViewProps {
    events?: CalendarEvent[];
    onDateSelect?: (date: Date) => void;
}

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

export function CalendarView({ events = [], onDateSelect }: CalendarViewProps): React.ReactElement {
    const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const firstDayWeekday = firstDayOfMonth.getDay();
    const daysInMonth = lastDayOfMonth.getDate();

    const prevMonth = (): void => {
        setCurrentDate(new Date(year, month - 1, 1));
    };

    const nextMonth = (): void => {
        setCurrentDate(new Date(year, month + 1, 1));
    };

    const handleDateClick = (day: number): void => {
        const date = new Date(year, month, day);
        setSelectedDate(date);
        onDateSelect?.(date);
    };

    const getEventsForDay = (day: number): CalendarEvent[] => {
        return events.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate.getDate() === day &&
                   eventDate.getMonth() === month &&
                   eventDate.getFullYear() === year;
        });
    };

    const isToday = (day: number): boolean => {
        const today = new Date();
        return day === today.getDate() &&
               month === today.getMonth() &&
               year === today.getFullYear();
    };

    const isSelected = (day: number): boolean => {
        if (!selectedDate) return false;
        return day === selectedDate.getDate() &&
               month === selectedDate.getMonth() &&
               year === selectedDate.getFullYear();
    };

    // Generate calendar grid
    const calendarDays: (number | null)[] = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDayWeekday; i++) {
        calendarDays.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        calendarDays.push(day);
    }

    return (
        <div className={styles.container}>
            {/* View Toggle & Month Navigation */}
            <div className={styles.header}>
                <div className={styles.viewToggle}>
                    <button
                        className={`${styles.toggleBtn} ${viewMode === 'calendar' ? styles.active : ''}`}
                        onClick={() => setViewMode('calendar')}
                    >
                        Calendar View
                    </button>
                    <button
                        className={`${styles.toggleBtn} ${viewMode === 'list' ? styles.active : ''}`}
                        onClick={() => setViewMode('list')}
                    >
                        List View
                    </button>
                </div>

                <div className={styles.monthNav}>
                    <button className={styles.navBtn} onClick={prevMonth} aria-label="Previous month">
                        <ChevronLeft size={18} />
                    </button>
                    <span className={styles.monthLabel}>
                        {MONTHS[month]} {year}
                    </span>
                    <button className={styles.navBtn} onClick={nextMonth} aria-label="Next month">
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>

            {/* Calendar Grid */}
            <div className={styles.calendar}>
                {/* Day Headers */}
                <div className={styles.dayHeaders}>
                    {DAYS.map(day => (
                        <div key={day} className={styles.dayHeader}>{day}</div>
                    ))}
                </div>

                {/* Calendar Cells */}
                <div className={styles.grid}>
                    {calendarDays.map((day, index) => {
                        if (day === null) {
                            return <div key={`empty-${index}`} className={styles.cell} />;
                        }

                        const dayEvents = getEventsForDay(day);
                        const selected = isSelected(day);
                        const today = isToday(day);

                        return (
                            <button
                                key={day}
                                className={`${styles.cell} ${styles.dayCell} ${selected ? styles.selected : ''} ${today ? styles.today : ''}`}
                                onClick={() => handleDateClick(day)}
                            >
                                <span className={styles.dayNumber}>{day}</span>
                                {dayEvents.length > 0 && (
                                    <div className={styles.eventDots}>
                                        {dayEvents.slice(0, 3).map((event, i) => (
                                            <span
                                                key={i}
                                                className={`${styles.dot} ${styles[event.color || 'blue']}`}
                                            />
                                        ))}
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

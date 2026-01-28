import styles from './BookingProgress.module.css';
import type { BookingStep } from '@/app/[slug]/book/BookingPageClient';

interface BookingProgressProps {
    steps: BookingStep[];
    currentStep: BookingStep;
}

const STEP_LABELS: Record<BookingStep, string> = {
    service: 'Service',
    date: 'Date',
    time: 'Time',
    details: 'Details',
    confirm: 'Confirm',
    success: 'Done',
};

export function BookingProgress({ steps, currentStep }: BookingProgressProps): React.ReactElement {
    const currentIndex = steps.indexOf(currentStep);

    return (
        <div className={styles.progress}>
            {steps.map((step, index) => {
                const isCompleted = index < currentIndex;
                const isCurrent = index === currentIndex;

                return (
                    <div
                        key={step}
                        className={`${styles.step} ${isCompleted ? styles.completed : ''} ${isCurrent ? styles.current : ''}`}
                    >
                        <div className={styles.indicator}>
                            {isCompleted ? (
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                    <path d="M20 6L9 17l-5-5" />
                                </svg>
                            ) : (
                                <span>{index + 1}</span>
                            )}
                        </div>
                        <span className={styles.label}>{STEP_LABELS[step]}</span>
                    </div>
                );
            })}
        </div>
    );
}

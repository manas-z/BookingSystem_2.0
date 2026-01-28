import styles from './HowItWorks.module.css';
import type { BookingMode } from '@/lib/supabase/types';

interface HowItWorksProps {
    bookingMode: BookingMode;
}

export function HowItWorks({ bookingMode }: HowItWorksProps): React.ReactElement {
    const steps = bookingMode === 'approval_required'
        ? [
            {
                number: 1,
                title: 'Choose a Time',
                description: 'Browse available slots and select a time that works for you.',
                icon: '📅',
            },
            {
                number: 2,
                title: 'Submit Your Request',
                description: 'Share a bit about yourself and what you are looking for help with.',
                icon: '📝',
            },
            {
                number: 3,
                title: 'Get Confirmed',
                description: 'Once approved, you will receive a confirmation email with meeting details.',
                icon: '✅',
            },
        ]
        : [
            {
                number: 1,
                title: 'Choose a Time',
                description: 'Browse available slots and select a time that works for you.',
                icon: '📅',
            },
            {
                number: 2,
                title: 'Book Instantly',
                description: 'Confirm your booking and add it to your calendar immediately.',
                icon: '⚡',
            },
            {
                number: 3,
                title: 'Meet & Connect',
                description: 'Join the session and get the help you need.',
                icon: '🤝',
            },
        ];

    return (
        <div className={styles.grid}>
            {steps.map((step) => (
                <div key={step.number} className={styles.step}>
                    <div className={styles.icon}>{step.icon}</div>
                    <div className={styles.number}>Step {step.number}</div>
                    <h3 className={styles.title}>{step.title}</h3>
                    <p className={styles.description}>{step.description}</p>
                </div>
            ))}
        </div>
    );
}

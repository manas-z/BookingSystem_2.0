'use client';

import { useState } from 'react';
import styles from './DetailsStep.module.css';
import { Button, Input } from '@/components/ui';
import type { BookingData } from '@/app/[slug]/book/BookingPageClient';

interface DetailsStepProps {
    bookingData: BookingData;
    onUpdate: (updates: Partial<BookingData>) => void;
    onNext: () => void;
    onBack: () => void;
}

interface FormErrors {
    clientName?: string;
    clientEmail?: string;
}

export function DetailsStep({ bookingData, onUpdate, onNext, onBack }: DetailsStepProps): React.ReactElement {
    const [errors, setErrors] = useState<FormErrors>({});

    const validateEmail = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleSubmit = (e: React.FormEvent): void => {
        e.preventDefault();

        const newErrors: FormErrors = {};

        if (!bookingData.clientName.trim()) {
            newErrors.clientName = 'Name is required';
        }

        if (!bookingData.clientEmail.trim()) {
            newErrors.clientEmail = 'Email is required';
        } else if (!validateEmail(bookingData.clientEmail)) {
            newErrors.clientEmail = 'Please enter a valid email address';
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            onNext();
        }
    };

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Your Details</h2>
            <p className={styles.subtitle}>Tell us a bit about yourself.</p>

            <form onSubmit={handleSubmit} className={styles.form}>
                <Input
                    label="Full Name *"
                    placeholder="John Doe"
                    value={bookingData.clientName}
                    onChange={(e) => {
                        onUpdate({ clientName: e.target.value });
                        if (errors.clientName) setErrors(prev => ({ ...prev, clientName: undefined }));
                    }}
                    error={errors.clientName}
                />

                <Input
                    label="Email Address *"
                    type="email"
                    placeholder="john@example.com"
                    value={bookingData.clientEmail}
                    onChange={(e) => {
                        onUpdate({ clientEmail: e.target.value });
                        if (errors.clientEmail) setErrors(prev => ({ ...prev, clientEmail: undefined }));
                    }}
                    error={errors.clientEmail}
                />

                <Input
                    label="Phone Number (optional)"
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={bookingData.clientPhone}
                    onChange={(e) => onUpdate({ clientPhone: e.target.value })}
                />

                <div className={styles.textareaWrapper}>
                    <label className={styles.label}>
                        What would you like to focus on? (optional)
                    </label>
                    <textarea
                        className={styles.textarea}
                        placeholder="Share any context or goals for this session..."
                        value={bookingData.intakeResponses.goals || ''}
                        onChange={(e) => onUpdate({
                            intakeResponses: {
                                ...bookingData.intakeResponses,
                                goals: e.target.value
                            }
                        })}
                        rows={4}
                    />
                </div>

                <div className={styles.actions}>
                    <Button type="button" variant="ghost" onClick={onBack}>Back</Button>
                    <Button type="submit">Continue</Button>
                </div>
            </form>
        </div>
    );
}

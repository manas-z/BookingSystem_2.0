'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import styles from './page.module.css';
import { ServiceStep } from '@/components/booking/ServiceStep';
import { DateStep } from '@/components/booking/DateStep';
import { TimeStep } from '@/components/booking/TimeStep';
import { DetailsStep } from '@/components/booking/DetailsStep';
import { ConfirmStep } from '@/components/booking/ConfirmStep';
import { SuccessStep } from '@/components/booking/SuccessStep';
import { BookingProgress } from '@/components/booking/BookingProgress';
import type { Service, Provider, BookingStatus } from '@/lib/supabase/types';

interface BookingPageClientProps {
    provider: Provider;
    services: Service[];
}

export type BookingStep = 'service' | 'date' | 'time' | 'details' | 'confirm' | 'success';

export interface BookingData {
    serviceId: string | null;
    service: Service | null;
    date: string | null;
    time: string | null;
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    intakeResponses: Record<string, string>;
}

export interface BookingResult {
    bookingId: string;
    status: BookingStatus;
    providerName: string;
    serviceName: string;
    dateTime: string;
}

const STEPS: BookingStep[] = ['service', 'date', 'time', 'details', 'confirm'];

export function BookingPageClient({ provider, services }: BookingPageClientProps): React.ReactElement {
    const router = useRouter();
    const searchParams = useSearchParams();
    const preselectedServiceId = searchParams.get('service');

    const [currentStep, setCurrentStep] = useState<BookingStep>('service');
    const [bookingData, setBookingData] = useState<BookingData>({
        serviceId: preselectedServiceId,
        service: preselectedServiceId
            ? services.find(s => s.id === preselectedServiceId) || null
            : null,
        date: null,
        time: null,
        clientName: '',
        clientEmail: '',
        clientPhone: '',
        intakeResponses: {},
    });
    const [bookingResult, setBookingResult] = useState<BookingResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [checkingApproval, setCheckingApproval] = useState(provider.booking_mode === 'approval_required');

    useEffect(() => {
        if (provider.booking_mode !== 'approval_required') return;

        const checkApproval = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                router.push(`/${provider.slug}/register`);
                return;
            }

            const { data } = await supabase
                .from('client_provider_relationships')
                .select('status')
                .eq('provider_id', provider.id)
                .eq('client_id', user.id)
                .single();

            const rel = data as { status: string } | null;

            if (!rel || rel.status !== 'approved') {
                router.push(`/${provider.slug}/register`);
            } else {
                setCheckingApproval(false);
            }
        };

        checkApproval();
    }, [provider.booking_mode, provider.id, provider.slug, router]);

    // If service is preselected and valid, skip to date step
    useEffect(() => {
        if (preselectedServiceId && bookingData.service) {
            setCurrentStep('date');
        }
    }, [preselectedServiceId, bookingData.service]);

    const currentStepIndex = STEPS.indexOf(currentStep);

    const goToStep = (step: BookingStep): void => {
        setError(null);
        setCurrentStep(step);
    };

    const goBack = (): void => {
        if (currentStepIndex > 0) {
            goToStep(STEPS[currentStepIndex - 1]);
        }
    };

    const updateBookingData = (updates: Partial<BookingData>): void => {
        setBookingData(prev => ({ ...prev, ...updates }));
    };

    const handleBookingSuccess = (result: BookingResult): void => {
        setBookingResult(result);
        setCurrentStep('success');
    };

    const handleError = (errorMessage: string): void => {
        setError(errorMessage);
        // If slot taken, go back to time selection
        if (errorMessage.includes('slot')) {
            setCurrentStep('time');
        }
    };

    if (currentStep === 'success' && bookingResult) {
        return (
            <div className={styles.page}>
                <SuccessStep
                    result={bookingResult}
                    provider={provider}
                />
            </div>
        );
    }

    if (checkingApproval) {
        return (
            <div className={styles.page}>
                <div className={styles.container}>
                    <div className={styles.loading}>Verifying access...</div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    <span className={styles.logo}>BookingPro</span>
                </div>
            </header>

            <main className={styles.main}>
                <div className={styles.container}>
                    <h1 className={styles.title}>Book a Session with {provider.name}</h1>

                    <BookingProgress
                        steps={STEPS}
                        currentStep={currentStep}
                    />

                    {error && (
                        <div className={styles.error}>
                            <span className={styles.errorIcon}>⚠</span>
                            {error}
                        </div>
                    )}

                    <div className={styles.stepContent}>
                        {currentStep === 'service' && (
                            <ServiceStep
                                services={services}
                                selectedServiceId={bookingData.serviceId}
                                onSelect={(service) => {
                                    updateBookingData({ serviceId: service.id, service });
                                    goToStep('date');
                                }}
                            />
                        )}

                        {currentStep === 'date' && (
                            <DateStep
                                providerId={provider.id}
                                selectedDate={bookingData.date}
                                onSelect={(date) => {
                                    updateBookingData({ date, time: null });
                                    goToStep('time');
                                }}
                                onBack={goBack}
                            />
                        )}

                        {currentStep === 'time' && bookingData.date && bookingData.service && (
                            <TimeStep
                                providerId={provider.id}
                                date={bookingData.date}
                                duration={bookingData.service.duration_minutes}
                                selectedTime={bookingData.time}
                                onSelect={(time) => {
                                    updateBookingData({ time });
                                    goToStep('details');
                                }}
                                onBack={goBack}
                            />
                        )}

                        {currentStep === 'details' && (
                            <DetailsStep
                                bookingData={bookingData}
                                onUpdate={updateBookingData}
                                onNext={() => goToStep('confirm')}
                                onBack={goBack}
                            />
                        )}

                        {currentStep === 'confirm' && bookingData.service && bookingData.date && bookingData.time && (
                            <ConfirmStep
                                provider={provider}
                                bookingData={bookingData}
                                onSuccess={handleBookingSuccess}
                                onError={handleError}
                                onBack={goBack}
                            />
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './page.module.css';
import { Button, Input } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import React from 'react';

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

const ICONS = {
    individual: '👤',
    business: '🏢',
    public: '🌍',
    private: '🔒',
};

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type OnboardingStep = 'type' | 'details' | 'services' | 'availability' | 'branding' | 'success';

const STEPS: OnboardingStep[] = ['type', 'details', 'services', 'availability', 'branding', 'success'];

interface TimeSlot {
    startTime: string;
    endTime: string;
}

interface DaySchedule {
    dayIndex: number;
    dayName: string;
    active: boolean;
    slots: TimeSlot[];
}

function OnboardingContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    
    // State
    const [currentStep, setCurrentStep] = useState<OnboardingStep>('type');
    const [loading, setLoading] = useState(false);
    const [entityType, setEntityType] = useState<'individual' | 'business'>('individual');
    const [visibility, setVisibility] = useState<'public' | 'private'>('public');

    // Data
    const [profile, setProfile] = useState({ name: '', slug: '', email: '', password: '', bio: '', credentials: '', brandColor: '#4f46e5' });
    const [services, setServices] = useState([{ name: 'Discovery Call', duration: 30, price: 0 }]);
    
    // Initialize Schedule with Multi-Slot Support
    const [schedule, setSchedule] = useState<DaySchedule[]>(
        DAYS_OF_WEEK.map((day, index) => ({
            dayIndex: index,
            dayName: day,
            active: index >= 1 && index <= 5, // Mon-Fri active
            slots: [{ startTime: '09:00', endTime: '17:00' }]
        }))
    );
    
    const [staff, setStaff] = useState<{name: string, email: string}[]>([]);

    useEffect(() => {
        const mode = searchParams.get('mode');
        if (mode === 'directory') setVisibility('public');
        if (mode === 'private') setVisibility('private');
    }, [searchParams]);

    const currentIndex = STEPS.indexOf(currentStep);
    const progress = ((currentIndex + 1) / STEPS.length) * 100;
    const generateSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    const handleNext = async () => {
        if (currentStep === 'success') return;
        if (currentStep === 'branding') { await handlePublish(); return; }
        setCurrentStep(STEPS[currentIndex + 1]);
    };

    const handleBack = () => { if (currentIndex > 0) setCurrentStep(STEPS[currentIndex - 1]); };

    // Handlers
    const toggleDay = (index: number) => {
        const newSchedule = [...schedule];
        newSchedule[index].active = !newSchedule[index].active;
        // Ensure at least one slot if re-activating
        if (newSchedule[index].active && newSchedule[index].slots.length === 0) {
            newSchedule[index].slots = [{ startTime: '09:00', endTime: '17:00' }];
        }
        setSchedule(newSchedule);
    };

    const updateTime = (dayIndex: number, slotIndex: number, field: 'startTime' | 'endTime', value: string) => {
        const newSchedule = [...schedule];
        newSchedule[dayIndex].slots[slotIndex][field] = value;
        setSchedule(newSchedule);
    };

    const addSlot = (dayIndex: number) => {
        const newSchedule = [...schedule];
        const day = newSchedule[dayIndex];
        const lastSlot = day.slots[day.slots.length - 1];
        
        let newStart = '09:00';
        let newEnd = '17:00';

        if (lastSlot) {
            // Intelligent default: Start where last ended? Or just dup? 
            // Simple dup for now to be safe
            newStart = lastSlot.endTime;
             // Hacky +1 hour logic logic could go here, but let's keep it simple string for MVP
        }
        
        day.slots.push({ startTime: newStart, endTime: newEnd });
        setSchedule(newSchedule);
    };

    const removeSlot = (dayIndex: number, slotIndex: number) => {
        const newSchedule = [...schedule];
        newSchedule[dayIndex].slots.splice(slotIndex, 1);
        if (newSchedule[dayIndex].slots.length === 0) {
            newSchedule[dayIndex].active = false;
        }
        setSchedule(newSchedule);
    };

    const copyMondayToAll = () => {
        const monday = schedule[1];
        const newSchedule = schedule.map(day => {
            if (day.active) {
                return { ...day, slots: JSON.parse(JSON.stringify(monday.slots)) };
            }
            return day;
        });
        setSchedule(newSchedule);
    };

    const handlePublish = async () => {
        setLoading(true);
        try {
            const supabase = createClient();
            const { error: authError } = await supabase.auth.signUp({ email: profile.email, password: profile.password, options: { data: { name: profile.name } } });
            if (authError) throw authError;

            let businessId = null;
            if (entityType === 'business') {
                const { data: business, error: bizError } = await supabase.from('businesses').insert({
                    name: profile.name, slug: profile.slug || generateSlug(profile.name), bio: profile.bio, brand_color: profile.brandColor, is_discoverable: visibility === 'public'
                } as never).select().single();
                if (bizError) throw bizError;
                businessId = (business as any).id;
            }

            const { data: provider, error: provError } = await supabase.from('providers').insert({
                email: profile.email, name: profile.name, slug: entityType === 'individual' ? (profile.slug || generateSlug(profile.name)) : `${profile.slug}-owner`,
                bio: profile.bio, credentials: profile.credentials, booking_mode: 'instant', brand_color: profile.brandColor,
                timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, onboarding_completed: true, business_id: businessId,
                provider_type: entityType === 'business' ? 'staff' : 'individual', is_discoverable: visibility === 'public'
            } as never).select().single();
            if (provError) throw provError;
            const providerId = (provider as any).id;

            for (let i = 0; i < services.length; i++) {
                await supabase.from('services').insert({
                    provider_id: providerId, name: services[i].name, duration_minutes: services[i].duration,
                    price_cents: services[i].price * 100, is_active: true, display_order: i
                } as never);
            }

            // Loop through DAYS then SLOTS
            for (const day of schedule) {
                if (day.active) {
                    for (const slot of day.slots) {
                        await supabase.from('availability_rules_weekly').insert({
                            provider_id: providerId, day_of_week: day.dayIndex, is_active: true, start_time: slot.startTime, end_time: slot.endTime
                        } as never);
                    }
                }
            }

            await supabase.from('booking_constraints').insert({
                provider_id: providerId, buffer_minutes: 15, minimum_notice_hours: 24, max_advance_days: 60, slot_duration_minutes: 15
            } as never);

            setCurrentStep('success');
        } catch (error) { console.error(error); alert('Something went wrong.'); } finally { setLoading(false); }
    };

    return (
        <div className={styles.page}>
            <div className={styles.wizardContainer}>
                 {currentStep !== 'success' && (
                    <div className={styles.progressContainer}>
                         <div className={styles.stepLabel}>Step {currentIndex + 1} of {STEPS.length - 1}</div>
                         <div className={styles.progressBar}>
                           <div className={styles.progressFill} style={{ width: `${progress}%` }} />
                        </div>
                    </div>
                )}
                
                <div className={styles.content}>
                    {currentStep === 'type' && (
                        <>
                            <h1 className={styles.stepTitle}>Let's get you set up</h1>
                            <p className={styles.stepDescription}>Choose the profile type that best describes your services.</p>
                             <div className={styles.cardGrid}>
                                <div className={`${styles.selectionCard} ${entityType === 'individual' ? styles.selected : ''}`} onClick={() => setEntityType('individual')}>
                                    <div className={styles.cardIcon}>{ICONS.individual}</div>
                                    <div className={styles.cardContent}><span className={styles.cardTitle}>Individual Professional</span><span className={styles.cardDesc}>For coaches, consultants, and freelancers.</span></div>
                                    <div className={styles.radioCircle} />
                                </div>
                                <div className={`${styles.selectionCard} ${entityType === 'business' ? styles.selected : ''}`} onClick={() => setEntityType('business')}>
                                    <div className={styles.cardIcon}>{ICONS.business}</div>
                                    <div className={styles.cardContent}><span className={styles.cardTitle}>Business / Team</span><span className={styles.cardDesc}>For salons, clinics, and teams with multiple staff.</span></div>
                                    <div className={styles.radioCircle} />
                                </div>
                            </div>
                            <div style={{ marginTop: 24, padding: '16px 0', borderTop: '1px solid #efefef' }}>
                                <label style={{ display: 'block', fontWeight: 600, marginBottom: 12 }}>Visibility</label>
                                <div className={styles.cardGrid}>
                                    <div className={`${styles.selectionCard} ${visibility === 'public' ? styles.selected : ''}`} onClick={() => setVisibility('public')}>
                                        <div className={styles.cardIcon}>{ICONS.public}</div>
                                        <div className={styles.cardContent}><span className={styles.cardTitle}>Public Directory</span><span className={styles.cardDesc}>Get discovered on our marketplace.</span></div>
                                        <div className={styles.radioCircle} />
                                    </div>
                                    <div className={`${styles.selectionCard} ${visibility === 'private' ? styles.selected : ''}`} onClick={() => setVisibility('private')}>
                                        <div className={styles.cardIcon}>{ICONS.private}</div>
                                        <div className={styles.cardContent}><span className={styles.cardTitle}>Private (Link Only)</span><span className={styles.cardDesc}>Only people with your link can book.</span></div>
                                        <div className={styles.radioCircle} />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                    {currentStep === 'details' && (
                        <>
                            <h1 className={styles.stepTitle}>Tell us about yourself</h1>
                            <p className={styles.stepDescription}>This info will appear on your booking page.</p>
                            <div className={styles.formGrid}>
                                <Input label="Name" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} placeholder={entityType === 'business' ? "Business Name" : "Your Name"} />
                                <Input label="Email" type="email" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} placeholder="email@example.com" />
                                <Input label="Password" type="password" value={profile.password} onChange={e => setProfile({...profile, password: e.target.value})} placeholder="••••••••" />
                                <Input label="Bio" value={profile.bio} onChange={e => setProfile({...profile, bio: e.target.value})} placeholder="Short description..." />
                                <Input label="URL Slug" value={profile.slug} onChange={e => setProfile({...profile, slug: generateSlug(e.target.value)})} placeholder={generateSlug(profile.name)} />
                            </div>
                        </>
                    )}
                    {currentStep === 'services' && (
                        <>
                            <h1 className={styles.stepTitle}>Create your first offering</h1>
                            <p className={styles.stepDescription}>Set up the primary service clients will book.</p>
                            <div className={styles.formGrid}>
                                {services.map((s, i) => (
                                    <div key={i} className={styles.serviceItem}>
                                        <Input label="Service Name" value={s.name} onChange={e => { const newS = [...services]; newS[i].name = e.target.value; setServices(newS); }} />
                                        <div className={styles.row} style={{ marginTop: 16 }}>
                                            <Input label="Duration (min)" type="number" value={s.duration} onChange={e => { const newS = [...services]; newS[i].duration = Number(e.target.value); setServices(newS); }} />
                                            <Input label="Price ($)" type="number" value={s.price} onChange={e => { const newS = [...services]; newS[i].price = Number(e.target.value); setServices(newS); }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                    
                    {currentStep === 'availability' && (
                        <>
                            <div className={styles.scheduleHeader}>
                                <h1 className={styles.stepTitle} style={{margin:0}}>Weekly Hours</h1>
                                <button className={styles.copyButton} onClick={copyMondayToAll}>
                                    <CopyIcon /> Copy Mon to all
                                </button>
                            </div>

                            <div className={styles.gridHeader}>
                                <div className={styles.headerLabel}>DAY</div>
                                <div className={styles.headerLabel}>ACTIVE</div>
                                <div className={styles.headerLabel}>TIME SLOTS</div>
                                <div></div>
                            </div>

                            <div className={styles.scheduleList}>
                                {schedule.map((day, dayIndex) => (
                                    <div key={day.dayName} className={styles.scheduleRow} style={{ alignItems: 'flex-start' }}>
                                        <div className={styles.dayLabel} style={{ paddingTop: 12 }}>{day.dayName}</div>
                                        <div style={{ paddingTop: 10 }}>
                                             <div className={`${styles.switch} ${day.active ? styles.active : ''}`} onClick={() => toggleDay(dayIndex)}>
                                                <div className={styles.switchKnob} />
                                            </div>
                                        </div>
                                        
                                        <div style={{ flex: 1, paddingLeft: 12 }}>
                                            {day.active ? (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                                    {day.slots.map((slot, slotIndex) => (
                                                        <div key={slotIndex} className={styles.dayRowContent}>
                                                            <div className={styles.timeGroup}>
                                                                <div className={styles.timeInputWrapper}>
                                                                    <input type="time" className={styles.timeInput} value={slot.startTime} onChange={(e) => updateTime(dayIndex, slotIndex, 'startTime', e.target.value)} />
                                                                </div>
                                                                <span className={styles.separator}>-</span>
                                                                <div className={styles.timeInputWrapper}>
                                                                    <input type="time" className={styles.timeInput} value={slot.endTime} onChange={(e) => updateTime(dayIndex, slotIndex, 'endTime', e.target.value)} />
                                                                </div>
                                                                
                                                                <button className={styles.iconBtn} onClick={() => removeSlot(dayIndex, slotIndex)}>
                                                                    <TrashIcon />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span className={styles.unavailableText} style={{ paddingTop: 12, display: 'block' }}>Unavailable</span>
                                            )}
                                        </div>

                                        <div className={styles.actionIcons} style={{ paddingTop: 10 }}>
                                            {day.active && (
                                                <button className={styles.iconBtn + ' ' + styles.plusBtn} onClick={() => addSlot(dayIndex)}>
                                                    <PlusIcon />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {currentStep === 'branding' && (
                        <>
                            <h1 className={styles.stepTitle}>Make it yours</h1>
                            <p className={styles.stepDescription}>Choose a brand color.</p>
                            <div className={styles.formGrid}>
                                <Input label="Brand Color" type="color" value={profile.brandColor} onChange={e => setProfile({...profile, brandColor: e.target.value})} style={{ height: 60, width: '100%', cursor: 'pointer' }} />
                            </div>
                        </>
                    )}

                    {currentStep === 'success' && (
                        <div className={styles.successContainer}>
                            <div className={styles.successIcon}>🎉</div>
                            <h1 className={styles.stepTitle}>You are live!</h1>
                            <p className={styles.stepDescription}>Your booking page is ready.</p>
                            <div className={styles.linkBox}>
                                <input readOnly value={`${window.location.origin}/${entityType === 'individual' ? 'p' : 'b'}/${profile.slug || generateSlug(profile.name)}`} className={styles.linkInput} />
                                <Button size="sm" onClick={() => navigator.clipboard.writeText(`${window.location.origin}/${entityType === 'individual' ? 'p' : 'b'}/${profile.slug || generateSlug(profile.name)}`)}>Copy</Button>
                            </div>
                            <div style={{ marginTop: 40 }}>
                                <Button onClick={() => router.push('/admin/dashboard')}>Go to Dashboard</Button>
                            </div>
                        </div>
                    )}
                </div>

                {currentStep !== 'success' && (
                    <div className={styles.footer}>
                        <Button variant="ghost" onClick={handleBack} disabled={currentIndex === 0}>Back</Button>
                        <Button onClick={handleNext} loading={loading}>{currentStep === 'branding' ? 'Finish Setup' : 'Next Step'}</Button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function OnboardingPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <OnboardingContent />
        </Suspense>
    );
}

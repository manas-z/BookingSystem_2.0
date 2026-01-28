import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import styles from './page.module.css';
import { AdminSidebar, AdminLayout, WeeklyScheduleEditor, ConstraintsEditor, DateOverrideManager, BlockDatesCalendar } from '@/components/admin';
import type { Provider, AvailabilityRule, BookingConstraints } from '@/lib/supabase/types';

async function getAvailabilityData(email: string) {
    const supabase = await createClient();

    const { data: provider } = await supabase
        .from('providers')
        .select('*')
        .eq('email', email)
        .single();

    if (!provider) return null;

    const typedProvider = provider as Provider;

    const { data: rules } = await supabase
        .from('availability_rules_weekly')
        .select('*')
        .eq('provider_id', typedProvider.id)
        .order('day_of_week');

    const { data: constraints } = await supabase
        .from('booking_constraints')
        .select('*')
        .eq('provider_id', typedProvider.id)
        .single();

    return {
        provider: typedProvider,
        rules: (rules || []) as AvailabilityRule[],
        constraints: constraints as BookingConstraints | null,
    };
}

export default async function AvailabilityPage(): Promise<React.ReactElement> {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user?.email) {
        redirect('/admin');
    }

    const data = await getAvailabilityData(user.email);

    if (!data) {
        redirect('/admin');
    }

    const { provider, rules, constraints } = data;

    return (
        <div className={styles.page}>
            <AdminSidebar provider={provider} activeItem="settings" />

            <AdminLayout>
                <main className={styles.main}>
                    <header className={styles.header}>
                        <div>
                            <h1 className={styles.title}>Availability & Schedule</h1>
                            <p className={styles.subtitle}>Define your weekly recurring schedule, set buffer times, and manage specific date overrides for time off.</p>
                        </div>
                        {/* Could put a Save Changes button here if we wanted global save, but editors handle their own saving usually */}
                    </header>

                    <div className={styles.contentGrid}>
                        <div className={styles.leftColumn}>
                             {/* Weekly Hours (Main) */}
                             <div className={styles.sectionCard}>
                                <WeeklyScheduleEditor providerId={provider.id} rules={rules} />
                            </div>
                        </div>

                        <div className={styles.rightColumn}>
                            {/* Block Dates Calendar (Top Right) */}
                            <BlockDatesCalendar providerId={provider.id} />
                            
                            {/* Date Specific Hours (Bottom Right - Restored) */}
                            <DateOverrideManager providerId={provider.id} />
                        </div>
                    </div>
                </main>
            </AdminLayout>
        </div>
    );
}

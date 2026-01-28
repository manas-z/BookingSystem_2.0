import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import styles from './page.module.css';
import { ClientBookingsList } from '@/components/client';
import type { Booking, Service, Provider } from '@/lib/supabase/types';

interface BookingWithDetails extends Booking {
    service: Service | null;
    provider: Provider;
}

async function getClientBookings(email: string): Promise<{
    upcoming: BookingWithDetails[];
    past: BookingWithDetails[];
} | null> {
    const supabase = await createClient();

    // Get client by email
    const { data: clientData } = await supabase
        .from('clients')
        .select('id')
        .eq('email', email)
        .single();

    if (!clientData) return null;

    const clientId = (clientData as { id: string }).id;
    const now = new Date().toISOString();

    // Get all bookings with related data
    const { data: bookings } = await supabase
        .from('bookings')
        .select(`
      *,
      service:services(*),
      provider:providers(*)
    `)
        .eq('client_id', clientId)
        .order('start_time', { ascending: true });

    if (!bookings) return { upcoming: [], past: [] };

    const typedBookings = bookings as unknown as BookingWithDetails[];

    const upcoming = typedBookings.filter(
        b => b.start_time >= now && !['cancelled'].includes(b.status)
    );
    const past = typedBookings.filter(
        b => b.start_time < now || b.status === 'cancelled'
    );

    return { upcoming, past };
}

export default async function ClientDashboardPage(): Promise<React.ReactElement> {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user?.email) {
        redirect('/client');
    }

    const bookingsData = await getClientBookings(user.email);

    if (!bookingsData) {
        redirect('/client');
    }

    const { upcoming, past } = bookingsData;

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    <span className={styles.logo}>BookingPro</span>
                    <span className={styles.userEmail}>{user.email}</span>
                </div>
            </header>

            <main className={styles.main}>
                <div className={styles.container}>
                    <h1 className={styles.title}>Your Bookings</h1>

                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>
                            Upcoming Sessions
                            {upcoming.length > 0 && (
                                <span className={styles.count}>{upcoming.length}</span>
                            )}
                        </h2>
                        <ClientBookingsList
                            bookings={upcoming}
                            emptyMessage="No upcoming sessions. Book your next session to get started!"
                            showActions
                        />
                    </section>

                    <section className={styles.section}>
                        <h2 className={styles.sectionTitle}>Past Sessions</h2>
                        <ClientBookingsList
                            bookings={past}
                            emptyMessage="No past sessions yet."
                            showActions={false}
                        />
                    </section>
                </div>
            </main>
        </div>
    );
}

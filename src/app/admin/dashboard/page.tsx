import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import styles from './page.module.css';
import { AdminSidebar, AdminLayout, DashboardStats, PendingApprovals, CalendarView, UpNextToday } from '@/components/admin';
import type { Provider, Booking, Service, Client } from '@/lib/supabase/types';
import { Bell, Plus } from 'lucide-react';

interface BookingWithDetails extends Booking {
    service: Service | null;
    client: Client;
}

async function getProviderDashboardData(email: string) {
    const supabase = await createClient();

    // Get provider
    const { data: provider } = await supabase
        .from('providers')
        .select('*')
        .eq('email', email)
        .single();

    if (!provider) return null;

    const typedProvider = provider as Provider;
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString();

    // Get today's bookings
    const { data: todaysBookings } = await supabase
        .from('bookings')
        .select(`*, service:services(*), client:clients(*)`)
        .eq('provider_id', typedProvider.id)
        .gte('start_time', todayStart)
        .lt('start_time', todayEnd)
        .neq('status', 'cancelled')
        .order('start_time');

    // Get pending approvals
    const { data: pendingApprovals } = await supabase
        .from('bookings')
        .select(`*, service:services(*), client:clients(*)`)
        .eq('provider_id', typedProvider.id)
        .eq('status', 'pending_approval')
        .order('created_at', { ascending: false });

    // Get all bookings for calendar view (fetch current month + next month generally, but simplified for now)
    // For demo purposes, we'll reuse todaysBookings + pendingApprovals + some past bookings
    // In a real app, you'd fetch a specific date range.

    // Get stats
    const { count: totalBookings } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .eq('provider_id', typedProvider.id)
        .neq('status', 'cancelled');

    const { count: pendingCount } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .eq('provider_id', typedProvider.id)
        .eq('status', 'pending_approval');

    const nextClient = todaysBookings?.[0] ? {
        name: (todaysBookings[0] as any).client.name,
        minutesUntil: Math.max(0, Math.round((new Date((todaysBookings[0] as any).start_time).getTime() - now.getTime()) / 60000)),
        serviceName: (todaysBookings[0] as any).service?.name || 'Session'
    } : null;

    // Convert bookings to calendar events
    // Convert bookings to calendar events
    // This is a simplified transformation. Real implementation would aggregate counts per day.
    const bookingsList = (todaysBookings || []) as unknown as BookingWithDetails[];
    const pendingList = (pendingApprovals || []) as unknown as BookingWithDetails[];
    const allBookings = [...bookingsList, ...pendingList];
    const calendarEvents = allBookings.map(b => ({
        date: new Date(b.start_time),
        count: 1,
        color: b.status === 'confirmed' ? 'green' : b.status === 'pending_approval' ? 'orange' : 'blue'
    }));

    return {
        provider: typedProvider,
        todaysBookings: (todaysBookings || []) as unknown as BookingWithDetails[],
        pendingApprovals: (pendingApprovals || []) as unknown as BookingWithDetails[],
        calendarEvents,
        nextClient,
        stats: {
            totalBookings: totalBookings || 0,
            pendingApprovals: pendingCount || 0,
            todaysSessions: todaysBookings?.length || 0,
        },
    };
}

export default async function AdminDashboardPage(): Promise<React.ReactElement> {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user?.email) {
        redirect('/admin');
    }

    const data = await getProviderDashboardData(user.email);

    if (!data) {
        redirect('/admin');
    }

    const { provider, todaysBookings, pendingApprovals, stats, calendarEvents, nextClient } = data;

    // Split name for greeting
    const firstName = provider.name.split(' ')[0];

    return (
        <div className={styles.page}>
            <AdminSidebar provider={provider} activeItem="dashboard" />

            <AdminLayout>
                <main className={styles.main}>
                    <header className={styles.header}>
                        <div className={styles.welcome}>
                            <h1 className={styles.title}>Welcome back, {firstName}</h1>
                            <p className={styles.subtitle}>You have {stats.pendingApprovals} pending approvals today.</p>
                        </div>
                        <div className={styles.actions}>
                            <button className={styles.iconBtn}>
                                <Bell size={20} />
                                <span className={styles.notifDot} />
                            </button>
                            <button className={styles.primaryBtn}>
                                <Plus size={18} strokeWidth={3} />
                                New Booking
                            </button>
                        </div>
                    </header>

                    <div className={styles.dashboardGrid}>
                        {/* Left Column (Main) */}
                        <div className={styles.leftColumn}>
                            <DashboardStats stats={stats} nextClient={nextClient} />
                            
                            <section className={styles.section}>
                                <CalendarView events={calendarEvents as any} />
                            </section>
                        </div>

                        {/* Right Column (Sidebar) */}
                        <div className={styles.rightColumn}>
                            <section className={styles.section}>
                                <PendingApprovals bookings={pendingApprovals} />
                            </section>

                            <section className={styles.section}>
                                <div className={styles.sectionHeader}>
                                    <h2 className={styles.sectionTitle}>Up Next Today</h2>
                                </div>
                                <div className={styles.card}>
                                    <UpNextToday bookings={todaysBookings} />
                                </div>
                            </section>
                        </div>
                    </div>
                </main>
            </AdminLayout>
        </div>
    );
}

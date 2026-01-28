import { createClient } from '@/lib/supabase/server';
import { notFound, redirect } from 'next/navigation';
import styles from './page.module.css';
import { StaffSelection } from '@/components/booking/StaffSelection/StaffSelection';
import { BookingPageClient } from '@/app/[slug]/book/BookingPageClient';
import Link from 'next/link';
import { StaffSelectionWrapper } from './StaffSelectionWrapper';

interface PageProps {
    params: Promise<{ businessSlug: string }>;
    searchParams: Promise<{ staff?: string }>;
}

export default async function BusinessBookingPage({ params, searchParams }: PageProps) {
    const { businessSlug } = await params;
    const { staff: staffId } = await searchParams;
    const supabase = await createClient();

    // 1. Fetch Business Details
    const { data: businessData, error: businessError } = await supabase.rpc(
        'get_business_public_by_slug',
        { p_slug: businessSlug } as any
    ).single();

    const business = businessData as any;

    if (businessError || !business) {
        notFound();
    }

    // 2. If staff ID is provided, fetch specific staff provider and render booking flow
    if (staffId) {
        const { data: providerData, error: providerError } = await supabase
            .from('providers')
            .select('*')
            .eq('id', staffId)
            .eq('business_id', business.id)
            .single();

        const provider = providerData as any;

        if (providerError || !provider) {
            // Invalid staff ID, redirect back to selection
            redirect(`/b/${businessSlug}/book`);
        }

        // Fetch services for this staff member
        const { data: services } = await supabase
            .from('services')
            .select('*')
            .eq('provider_id', provider.id)
            .eq('is_active', true)
            .order('display_order');

        return (
            <BookingPageClient 
                provider={provider} 
                services={services || []} 
            />
        );
    }

    // 3. If no staff ID, fetch all staff and show selection
    const { data: staffData, error: staffError } = await supabase.rpc(
        'get_business_staff_public_by_slug',
        { p_business_slug: businessSlug } as any
    );

    const staffMembers = (staffData || []) as any[];

    // Redirect to staff selection function (client-side navigation helper)
    // We can't pass a function to server component, so we handle it via Link in StaffSelection or wrapper
    // Actually StaffSelection component takes onSelect, but here we can just make cards Links or use a client wrapper.
    // Let's modify StaffSelection to use Links or handle navigation.
    // For now, I will assume StaffSelection uses client-side navigation or I wrap it.
    // Wait, I defined StaffSelection with onSelect callback.
    // I should create a Client Wrapper for StaffSelection to handle the router push.

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.container}>
                    <Link href="/" className={styles.logo}>BookingPro</Link>
                </div>
            </header>
            <main className={styles.container}>
                <h1 className={styles.title}>Book with {business.name}</h1>
                <StaffSelectionWrapper 
                    staff={staffMembers} 
                    businessSlug={businessSlug} 
                    brandColor={business.brand_color} 
                />
            </main>
        </div>
    );
}



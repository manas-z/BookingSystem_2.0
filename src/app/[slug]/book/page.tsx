import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { BookingPageClient } from './BookingPageClient';
import type { Provider, Service } from '@/lib/supabase/types';

interface PageProps {
    params: Promise<{ slug: string }>;
}

async function getBookingData(slug: string): Promise<{
    provider: Provider;
    services: Service[];
} | null> {
    const supabase = await createClient();

    const { data: providerData, error } = await supabase
        .from('providers')
        .select('*')
        .eq('slug', slug)
        .eq('onboarding_completed', true)
        .single();

    if (error || !providerData) {
        return null;
    }

    // Cast to proper type after validation
    const provider = providerData as Provider;

    const { data: servicesData } = await supabase
        .from('services')
        .select('*')
        .eq('provider_id', provider.id)
        .eq('is_active', true)
        .order('display_order');

    return {
        provider,
        services: (servicesData as Service[]) || [],
    };
}

export default async function BookingPage({ params }: PageProps): Promise<React.ReactElement> {
    const { slug } = await params;
    const data = await getBookingData(slug);

    if (!data) {
        notFound();
    }

    return <BookingPageClient provider={data.provider} services={data.services} />;
}

export async function generateMetadata({ params }: PageProps) {
    const { slug } = await params;
    const data = await getBookingData(slug);

    if (!data) {
        return { title: 'Book a Session' };
    }

    return {
        title: `Book with ${data.provider.name}`,
        description: `Schedule a session with ${data.provider.name}`,
    };
}

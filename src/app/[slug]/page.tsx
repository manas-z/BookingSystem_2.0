import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import styles from './page.module.css';
import { ProviderHero } from '@/components/provider/ProviderHero';
import { ServicesList } from '@/components/provider/ServicesList';
import { TestimonialsList } from '@/components/provider/TestimonialsList';
import { HowItWorks } from '@/components/provider/HowItWorks';
import { BookingCTA } from '@/components/provider/BookingCTA';
import type { Provider, Service, Testimonial } from '@/lib/supabase/types';

interface PageProps {
    params: Promise<{ slug: string }>;
}

async function getProviderData(slug: string): Promise<{
    provider: Provider;
    services: Service[];
    testimonials: Testimonial[];
} | null> {
    const supabase = await createClient();

    // Fetch provider
    const { data: provider, error: providerError } = await supabase
        .from('providers')
        .select('*')
        .eq('slug', slug)
        .eq('onboarding_completed', true)
        // CRITICAL: Only allow Individual providers on this route.
        // Staff should be accessed via Business page.
        .eq('provider_type', 'individual')
        .single();

    if (providerError || !provider) {
        return null;
    }

    const typedProvider = provider as Provider;

    // Fetch services
    const { data: services } = await supabase
        .from('services')
        .select('*')
        .eq('provider_id', typedProvider.id)
        .eq('is_active', true)
        .order('display_order');

    // Fetch testimonials
    const { data: testimonials } = await supabase
        .from('testimonials')
        .select('*')
        .eq('provider_id', typedProvider.id)
        .eq('is_featured', true)
        .order('display_order');

    return {
        provider: typedProvider,
        services: (services || []) as Service[],
        testimonials: (testimonials || []) as Testimonial[],
    };
}

export default async function ProviderPage({ params }: PageProps): Promise<React.ReactElement> {
    const { slug } = await params;
    const data = await getProviderData(slug);

    if (!data) {
        notFound();
    }

    const { provider, services, testimonials } = data;
    const ctaText = provider.booking_mode === 'approval_required'
        ? 'Request a Session'
        : 'Book a Session';

    const ctaLink = provider.booking_mode === 'approval_required'
        ? `/${slug}/register`
        : `/${slug}/book`;

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    <span className={styles.logo}>BookingPro</span>
                </div>
            </header>

            <main>
                <ProviderHero provider={provider} ctaText={ctaText} ctaLink={ctaLink} />

                <section className={styles.section} id="services">
                    <div className={styles.container}>
                        <h2 className={styles.sectionTitle}>Services</h2>
                        <ServicesList services={services} providerSlug={slug} />
                    </div>
                </section>

                {testimonials.length > 0 && (
                    <section className={`${styles.section} ${styles.testimonialSection}`} id="testimonials">
                        <div className={styles.container}>
                            <h2 className={styles.sectionTitle}>Client Success Stories</h2>
                            <TestimonialsList testimonials={testimonials} />
                        </div>
                    </section>
                )}

                <section className={styles.section} id="how-it-works">
                    <div className={styles.container}>
                        <h2 className={styles.sectionTitle}>How It Works</h2>
                        <HowItWorks bookingMode={provider.booking_mode} />
                    </div>
                </section>

                <BookingCTA
                    providerName={provider.name}
                    providerSlug={slug}
                    ctaText={ctaText}
                    ctaLink={ctaLink}
                    brandColor={provider.brand_color}
                />
            </main>

            <footer className={styles.footer}>
                <div className={styles.container}>
                    <p>© {new Date().getFullYear()} {provider.name}. Powered by BookingPro.</p>
                </div>
            </footer>
        </div>
    );
}

export async function generateMetadata({ params }: PageProps) {
    const { slug } = await params;
    const data = await getProviderData(slug);

    if (!data) {
        return { title: 'Provider Not Found' };
    }

    return {
        title: `${data.provider.name} - Book a Session`,
        description: data.provider.bio?.slice(0, 160),
    };
}

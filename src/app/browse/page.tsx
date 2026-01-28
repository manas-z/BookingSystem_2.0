import { createClient } from '@/lib/supabase/server';
import styles from './page.module.css';
import { DirectoryCard } from '@/components/directory/DirectoryCard/DirectoryCard';
import { SearchBar } from '@/components/directory/SearchBar/SearchBar';
import Link from 'next/link';

interface BrowsePageProps {
    searchParams: Promise<{
        q?: string;
        type?: 'all' | 'business' | 'individual';
    }>;
}

export const metadata = {
    title: 'Browse Directory - BookingPro',
    description: 'Find and book top-rated businesses and professionals.',
};

export default async function BrowsePage({ searchParams }: BrowsePageProps) {
    const { q: query, type = 'all' } = await searchParams;
    const supabase = await createClient();

    let businesses = [];
    let providers = [];

    // Fetch Businesses (if type is all or business)
    if (type === 'all' || type === 'business') {
        let businessQuery = supabase
            .from('businesses')
            .select('*')
            .eq('is_discoverable', true);

        if (query) {
            businessQuery = businessQuery.or(`name.ilike.%${query}%,slug.ilike.%${query}%`);
        }

        const { data: businessData } = await businessQuery;
        businesses = (businessData || []) as any[];
    }

    // Fetch Individual Providers (if type is all or individual)
    // CRITICAL: Exclude staff (provider_type != 'staff') and require business_id IS NULL
    if (type === 'all' || type === 'individual') {
        let providerQuery = supabase
            .from('providers')
            .select('*')
            .eq('is_discoverable', true)
            .is('business_id', null)
            .eq('provider_type', 'individual');

        if (query) {
            providerQuery = providerQuery.or(`name.ilike.%${query}%,slug.ilike.%${query}%`);
        }

        const { data: providerData } = await providerQuery;
        providers = (providerData || []) as any[];
    }

    // Combine and Sort
    const allResults = [
        ...businesses.map(b => ({ ...b, type: 'business' as const })),
        ...providers.map(p => ({ ...p, type: 'individual' as const, brand_color: p.brand_color || '#6366f1' }))
    ].sort((a, b) => a.name.localeCompare(b.name));

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.container}>
                    <Link href="/" className={styles.logo}>BookingPro</Link>
                    <nav className={styles.nav}>
                        <Link href="/start" className={styles.navLink}>For Providers</Link>
                    </nav>
                </div>
            </header>

            <main className={styles.main}>
                <div className={styles.hero}>
                    <h1 className={styles.title}>Find Your Service</h1>
                    <p className={styles.subtitle}>
                        Discover top-rated businesses and professionals nearby.
                    </p>
                    <SearchBar />
                </div>

                <div className={styles.container}>
                    <div className={styles.tabs}>
                        <Link 
                            href={`/browse?${new URLSearchParams({ q: query || '', type: 'all' })}`}
                            className={`${styles.tab} ${type === 'all' ? styles.activeTab : ''}`}
                        >
                            All
                        </Link>
                        <Link 
                            href={`/browse?${new URLSearchParams({ q: query || '', type: 'business' })}`}
                            className={`${styles.tab} ${type === 'business' ? styles.activeTab : ''}`}
                        >
                            Businesses
                        </Link>
                        <Link 
                            href={`/browse?${new URLSearchParams({ q: query || '', type: 'individual' })}`}
                            className={`${styles.tab} ${type === 'individual' ? styles.activeTab : ''}`}
                        >
                            Individuals
                        </Link>
                    </div>

                    {allResults.length > 0 ? (
                        <div className={styles.grid}>
                            {allResults.map((item) => (
                                <DirectoryCard
                                    key={`${item.type}-${item.id}`}
                                    name={item.name}
                                    slug={item.slug}
                                    description={item.bio}
                                    imageUrl={item.type === 'business' ? item.logo_url : (item as any).photo_url}
                                    type={item.type}
                                    brandColor={item.brand_color}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className={styles.empty}>
                            <p>No results found for "{query}". Try a different search term.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

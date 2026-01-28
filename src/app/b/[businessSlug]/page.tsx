import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import styles from './page.module.css';
import { Badge, Button, Card, CardContent } from '@/components/ui';
import Link from 'next/link';

interface PageProps {
    params: Promise<{ businessSlug: string }>;
}

export default async function BusinessPage({ params }: PageProps) {
    const { businessSlug } = await params;
    const supabase = await createClient();

    // 1. Fetch Business Public Details (RPC)
    const { data: businessData, error: businessError } = await supabase.rpc(
        'get_business_public_by_slug',
        { p_slug: businessSlug } as any
    ).single();

    const business = businessData as any;

    if (businessError || !business) {
        notFound();
    }

    // 2. Fetch Staff Public Details (RPC)
    const { data: staffData, error: staffError } = await supabase.rpc(
        'get_business_staff_public_by_slug',
        { p_business_slug: businessSlug } as any
    );

    const staffMembers = (staffData || []) as any[];

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.container}>
                    <Link href="/" className={styles.logo}>BookingPro</Link>
                </div>
            </header>

            <main className={styles.main}>
                {/* Business Hero */}
                <div className={styles.hero} style={{ borderTop: `4px solid ${business.brand_color || '#6366f1'}` }}>
                    <div className={styles.container}>
                        <div className={styles.businessHeader}>
                            {business.logo_url && (
                                <img src={business.logo_url} alt={business.name} className={styles.logoImage} />
                            )}
                            <div>
                                <h1 className={styles.businessName}>{business.name}</h1>
                                <p className={styles.businessBio}>{business.bio || 'Professional Service Business'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Staff List */}
                <div className={styles.container}>
                    <div className={styles.content}>
                        <h2 className={styles.sectionTitle}>Select a Professional</h2>
                        <div className={styles.staffGrid}>
                            {staffMembers.map((member: any) => (
                                <Card key={member.id} className={styles.staffCard}>
                                    <div className={styles.staffHeader}>
                                        {member.photo_url ? (
                                            <img src={member.photo_url} alt={member.name} className={styles.staffPhoto} />
                                        ) : (
                                            <div className={styles.staffPlaceholder}>{member.name[0]}</div>
                                        )}
                                        <div>
                                            <h3 className={styles.staffName}>{member.name}</h3>
                                            <p className={styles.staffCredentials}>{member.credentials}</p>
                                        </div>
                                    </div>
                                    <CardContent>
                                        <p className={styles.staffBio}>{member.bio}</p>
                                        <div className={styles.actions}>
                                            <Link href={`/b/${businessSlug}/book?staff=${member.id}`}>
                                                <Button className={styles.bookButton} style={{ backgroundColor: business.brand_color }}>
                                                    Book with {member.name.split(' ')[0]}
                                                </Button>
                                            </Link>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

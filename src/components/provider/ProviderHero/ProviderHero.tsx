import Link from 'next/link';
import Image from 'next/image';
import styles from './ProviderHero.module.css';
import { Button } from '@/components/ui';
import type { Provider } from '@/lib/supabase/types';

interface ProviderHeroProps {
    provider: Provider;
    ctaText: string;
    ctaLink: string;
}

export function ProviderHero({ provider, ctaText, ctaLink }: ProviderHeroProps): React.ReactElement {
    return (
        <section className={styles.hero}>
            <div className={styles.container}>
                <div className={styles.content}>
                    <div className={styles.photoWrapper}>
                        {provider.photo_url ? (
                            <Image
                                src={provider.photo_url}
                                alt={provider.name}
                                width={200}
                                height={200}
                                className={styles.photo}
                                priority
                            />
                        ) : (
                            <div className={styles.photoPlaceholder}>
                                {provider.name.charAt(0)}
                            </div>
                        )}
                    </div>

                    <h1 className={styles.name}>{provider.name}</h1>

                    {provider.credentials && (
                        <p className={styles.credentials}>{provider.credentials}</p>
                    )}

                    {provider.bio && (
                        <p className={styles.bio}>{provider.bio}</p>
                    )}

                    <div className={styles.fitSection}>
                        {provider.ideal_client && (
                            <div className={styles.fitCard}>
                                <h3 className={styles.fitTitle}>
                                    <span className={styles.fitIcon}>✓</span>
                                    This is for you if...
                                </h3>
                                <p className={styles.fitText}>{provider.ideal_client}</p>
                            </div>
                        )}

                        {provider.not_ideal_client && (
                            <div className={`${styles.fitCard} ${styles.notFit}`}>
                                <h3 className={styles.fitTitle}>
                                    <span className={styles.fitIcon}>✕</span>
                                    This is not for you if...
                                </h3>
                                <p className={styles.fitText}>{provider.not_ideal_client}</p>
                            </div>
                        )}
                    </div>

                    <div className={styles.ctaWrapper}>
                        <Link href={ctaLink}>
                            <Button size="lg">{ctaText}</Button>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

import Link from 'next/link';
import styles from './DirectoryCard.module.css';
import { Badge } from '@/components/ui';

interface DirectoryCardProps {
    name: string;
    slug: string;
    description: string | null;
    imageUrl: string | null;
    type: 'business' | 'individual';
    brandColor?: string;
}

export function DirectoryCard({
    name,
    slug,
    description,
    imageUrl,
    type,
    brandColor = '#6366f1'
}: DirectoryCardProps) {
    const href = type === 'business' ? `/b/${slug}` : `/p/${slug}`;

    return (
        <div className={styles.card}>
            <div className={styles.header} style={{ backgroundColor: brandColor }}>
                {imageUrl && (
                    <img src={imageUrl} alt={name} className={styles.image} />
                )}
            </div>
            <div className={styles.content}>
                <div className={styles.typeBadge}>
                    <Badge variant={type === 'business' ? 'default' : 'info'}>
                        {type === 'business' ? 'Business' : 'Individual'}
                    </Badge>
                </div>
                <h3 className={styles.name}>{name}</h3>
                <p className={styles.description}>
                    {description || 'No description available.'}
                </p>
                <Link href={href} className={styles.cta}>
                    View & Book
                </Link>
            </div>
        </div>
    );
}

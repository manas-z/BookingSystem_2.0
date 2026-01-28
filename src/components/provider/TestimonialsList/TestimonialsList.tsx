import styles from './TestimonialsList.module.css';
import type { Testimonial } from '@/lib/supabase/types';

interface TestimonialsListProps {
    testimonials: Testimonial[];
}

export function TestimonialsList({ testimonials }: TestimonialsListProps): React.ReactElement {
    return (
        <div className={styles.grid}>
            {testimonials.map((testimonial) => (
                <article key={testimonial.id} className={styles.card}>
                    <blockquote className={styles.quote}>
                        "{testimonial.content}"
                    </blockquote>

                    {testimonial.outcome && (
                        <div className={styles.outcome}>
                            <span className={styles.outcomeIcon}>🎯</span>
                            <span className={styles.outcomeText}>{testimonial.outcome}</span>
                        </div>
                    )}

                    <footer className={styles.author}>
                        <div className={styles.avatar}>
                            {testimonial.client_name.charAt(0)}
                        </div>
                        <div className={styles.authorInfo}>
                            <cite className={styles.name}>{testimonial.client_name}</cite>
                            {testimonial.client_title && (
                                <p className={styles.title}>{testimonial.client_title}</p>
                            )}
                        </div>
                    </footer>
                </article>
            ))}
        </div>
    );
}

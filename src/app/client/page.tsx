'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import { Button, Input, Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';

export default function ClientLoginPage(): React.ReactElement {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const supabase = createClient();

            // Check if email exists in clients table
            const { data: client } = await supabase
                .from('clients')
                .select('id, email')
                .eq('email', email.toLowerCase())
                .single();

            if (!client) {
                setError('No bookings found for this email. Please book a session first.');
                setLoading(false);
                return;
            }

            // Send magic link
            const { error: authError } = await supabase.auth.signInWithOtp({
                email: email.toLowerCase(),
                options: {
                    emailRedirectTo: `${window.location.origin}/auth/callback?next=/client/dashboard`,
                },
            });

            if (authError) throw authError;

            setSent(true);
        } catch (err) {
            console.error('Login error:', err);
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (sent) {
        return (
            <div className={styles.page}>
                <div className={styles.container}>
                    <Card>
                        <CardContent>
                            <div className={styles.success}>
                                <div className={styles.successIcon}>✉️</div>
                                <h1 className={styles.successTitle}>Check your email</h1>
                                <p className={styles.successText}>
                                    We sent a login link to <strong>{email}</strong>.
                                    Click the link in the email to access your bookings.
                                </p>
                                <Button variant="ghost" onClick={() => setSent(false)}>
                                    Use a different email
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <span className={styles.logo}>BookingPro</span>
            </header>

            <div className={styles.container}>
                <Card>
                    <CardHeader>
                        <CardTitle>Access Your Bookings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className={styles.subtitle}>
                            Enter the email you used when booking to view and manage your sessions.
                        </p>

                        <form onSubmit={handleSubmit} className={styles.form}>
                            <Input
                                label="Email Address"
                                type="email"
                                placeholder="your@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                error={error || undefined}
                                required
                            />

                            <Button type="submit" loading={loading} fullWidth>
                                Send Login Link
                            </Button>
                        </form>

                        <p className={styles.hint}>
                            No account needed. We will send a secure link to your email.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

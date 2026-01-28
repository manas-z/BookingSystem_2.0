'use client';

import { useState } from 'react';
import styles from './page.module.css';
import { Button, Input, Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';

export default function AdminLoginPage(): React.ReactElement {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const supabase = createClient();

            // Check if email exists in providers table
            const { data: provider } = await supabase
                .from('providers')
                .select('id, email')
                .eq('email', email.toLowerCase())
                .single();

            // Verify provider exists first (optional, but good for specific error msg)
            if (!provider) {
                setError('No provider account found for this email.');
                setLoading(false);
                return;
            }

            // Sign in with password
            const { error: authError } = await supabase.auth.signInWithPassword({
                email: email.toLowerCase(),
                password: password,
            });

            if (authError) {
                if (authError.message.includes('Invalid login credentials')) {
                    setError('Invalid email or password');
                } else {
                    throw authError;
                }
                setLoading(false);
                return;
            }

            // Redirect to dashboard
            window.location.href = '/admin/dashboard';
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
                                    Click the link to access your Provider Dashboard.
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
                        <CardTitle>Provider Dashboard</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className={styles.subtitle}>
                            Sign in to manage your bookings, availability, and profile.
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
                            <Input
                                label="Password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                error={error || undefined}
                                required
                            />

                            <Button type="submit" loading={loading} fullWidth>
                                Sign In
                            </Button>
                        </form>

                        <p className={styles.hint}>
                            New provider? <a href="/onboarding" className={styles.link}>Get started here</a>
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

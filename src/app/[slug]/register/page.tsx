'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import styles from './page.module.css';
import { Button, Input, Card, CardContent } from '@/components/ui';
import type { Provider, Database } from '@/lib/supabase/types';
import { SupabaseClient } from '@supabase/supabase-js';

export default function RegistrationPage({ params }: { params: { slug: string } }): React.ReactElement {
    const router = useRouter();
    const [provider, setProvider] = useState<Provider | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        introduction: '',
        goals: '',
    });

    useEffect(() => {
        const fetchProvider = async () => {
            const supabase = createClient();
            const { data } = await supabase
                .from('providers')
                .select('*')
                .eq('slug', params.slug)
                .single();

            if (data) {
                setProvider(data);
            }
            setLoading(false);
        };
        fetchProvider();
    }, [params.slug]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!provider) return;

        setSubmitting(true);
        try {
            const supabase = createClient() as SupabaseClient<Database>;

            // 1. Upsert client
            const { data: clientData, error: clientError } = await supabase
                .rpc('upsert_client', {
                    p_email: formData.email,
                    p_name: formData.name,
                    p_phone: formData.phone,
                } as any);

            if (clientError) throw clientError;

            // Explicitly cast because RPC return type inference failed
            const client = clientData as { id: string } | null;
            if (!client) throw new Error('Failed to create client');

            // 2. Create relationship request
            const { error: relError } = await (supabase
                .from('client_provider_relationships') as any)
                .insert({
                    client_id: client.id,
                    provider_id: provider.id,
                    status: 'pending',
                    introduction: formData.introduction,
                    goals: formData.goals,
                });

            if (relError) {
                if (relError.code === '23505') { // Unique violation
                    alert('You have already registered with this provider.');
                } else {
                    throw relError;
                }
            } else {
                setSuccess(true);
            }

        } catch (err) {
            console.error('Registration error:', err);
            alert('Something went wrong. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!provider) return <div>Provider not found</div>;

    if (success) {
        return (
            <div className={styles.page}>
                <main className={styles.main}>
                    <Card className={styles.container}>
                        <CardContent>
                            <div className={styles.success}>
                                <div className={styles.successIcon}>✅</div>
                                <h1 className={styles.successTitle}>Request Sent!</h1>
                                <p className={styles.successDesc}>
                                    Your registration request has been sent to {provider.name}.
                                    You will be notified via email once approved.
                                </p>
                                <Link href={`/${provider.slug}`}>
                                    <Button variant="outline">Back to Profile</Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </main>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <main className={styles.main}>
                <div className={styles.container}>
                    <div className={styles.header}>
                        <h1 className={styles.title}>Register with {provider.name}</h1>
                        <p className={styles.subtitle}>
                            Please provide some details about yourself and why you'd like to connect.
                        </p>
                    </div>

                    <Card>
                        <CardContent>
                            <form onSubmit={handleSubmit} className={styles.form}>
                                <Input
                                    label="Full Name *"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                                <Input
                                    label="Email Address *"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                                <Input
                                    label="Phone Number"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />

                                <div className={styles.textarea}>
                                    <label>Introduction *</label>
                                    <textarea
                                        value={formData.introduction}
                                        onChange={(e) => setFormData({ ...formData, introduction: e.target.value })}
                                        placeholder="Tell us a bit about yourself..."
                                        required
                                    />
                                </div>

                                <div className={styles.textarea}>
                                    <label>What are your goals? *</label>
                                    <textarea
                                        value={formData.goals}
                                        onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
                                        placeholder="What are you hoping to achieve?"
                                        required
                                    />
                                </div>

                                <Button type="submit" loading={submitting} fullWidth>
                                    Submit Request
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <div className={styles.footer}>
                        <Link href={`/${provider.slug}`}>Cancel</Link>
                    </div>
                </div>
            </main>
        </div>
    );
}

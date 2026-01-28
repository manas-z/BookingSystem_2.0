'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminLayout } from '@/components/admin/AdminLayout/AdminLayout';
import { Button } from '@/components/ui';
import type { Provider, Database } from '@/lib/supabase/types';
import { SupabaseClient } from '@supabase/supabase-js';

interface ClientRequest {
    id: string;
    client_id: string;
    status: 'pending' | 'approved' | 'blocked';
    introduction: string | null;
    goals: string | null;
    created_at: string;
    clients: {
        first_name: string;
        last_name: string;
        email: string;
        phone: string | null;
    };
}

export default function AdminClientsPage() {
    const router = useRouter();
    const [provider, setProvider] = useState<Provider | null>(null);
    const [requests, setRequests] = useState<ClientRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'pending' | 'approved' | 'blocked'>('pending');

    useEffect(() => {
        const fetchData = async () => {
            const supabase = createClient() as SupabaseClient<Database>;

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
                return;
            }

            // Fetch provider
            const { data: providerData } = await supabase
                .from('providers')
                .select('*')
                .eq('user_id', user.id)
                .single();

            if (!providerData) {
                router.push('/onboarding');
                return;
            }

            setProvider(providerData as Provider);

            // Fetch client requests
            const { data: requestsData, error } = await supabase
                .from('client_provider_relationships')
                .select(`
                    *,
                    clients (
                        first_name,
                        last_name,
                        email,
                        phone
                    )
                `)
                .eq('provider_id', (providerData as any).id)
                .order('created_at', { ascending: false });

            if (!error && requestsData) {
                // @ts-ignore - Supabase type inference for join is tricky here
                setRequests(requestsData as unknown as ClientRequest[]);
            }

            setLoading(false);
        };

        fetchData();
    }, [router]);

    const handleUpdateStatus = async (id: string, newStatus: 'approved' | 'blocked') => {
        const supabase = createClient() as SupabaseClient<Database>;

        const { error } = await (supabase
            .from('client_provider_relationships') as any)
            .update({ status: newStatus })
            .eq('id', id);

        if (!error) {
            setRequests(requests.map(req =>
                req.id === id ? { ...req, status: newStatus } : req
            ));
        }
    };

    const filteredRequests = requests.filter(req => req.status === filter);

    if (loading || !provider) {
        return (
            <div className={styles.page}>
                <div className={styles.loading}>Loading...</div>
            </div>
        );
    }

    return (
        <div className={styles.page}>
            <AdminSidebar provider={provider} activeItem="clients" />

            <AdminLayout>
                <main className={styles.main}>
                    <header className={styles.header}>
                        <h1 className={styles.title}>Client Management</h1>
                        <p className={styles.subtitle}>Manage your client base and registration requests.</p>
                    </header>

                    <div className={styles.tabs}>
                        <button
                            className={`${styles.tab} ${filter === 'pending' ? styles.activeTab : ''}`}
                            onClick={() => setFilter('pending')}
                        >
                            Pending Requests
                        </button>
                        <button
                            className={`${styles.tab} ${filter === 'approved' ? styles.activeTab : ''}`}
                            onClick={() => setFilter('approved')}
                        >
                            Active Clients
                        </button>
                    </div>

                    <div className={styles.list}>
                        {filteredRequests.length === 0 ? (
                            <div className={styles.emptyState}>
                                <p>No {filter} clients found.</p>
                            </div>
                        ) : (
                            filteredRequests.map((req) => (
                                <div key={req.id} className={styles.card}>
                                    <div className={styles.clientInfo}>
                                        <div className={styles.headerRow}>
                                            <h3 className={styles.name}>
                                                {req.clients.first_name} {req.clients.last_name}
                                            </h3>
                                            <span className={styles.date}>
                                                {new Date(req.created_at).toLocaleDateString()}
                                            </span>
                                        </div>

                                        <div className={styles.contact}>
                                            <span>{req.clients.email}</span>
                                            {req.clients.phone && <span>• {req.clients.phone}</span>}
                                        </div>

                                        {(req.introduction || req.goals) && (
                                            <>
                                                {req.introduction && (
                                                    <div className={styles.section}>
                                                        <h4 className={styles.sectionTitle}>Introduction</h4>
                                                        <p className={styles.sectionText}>{req.introduction}</p>
                                                    </div>
                                                )}
                                                {req.goals && (
                                                    <div className={styles.section}>
                                                        <h4 className={styles.sectionTitle}>Goals</h4>
                                                        <p className={styles.sectionText}>{req.goals}</p>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>

                                    {filter === 'pending' && (
                                        <div className={styles.actions}>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleUpdateStatus(req.id, 'blocked')}
                                            >
                                                Reject
                                            </Button>
                                            <Button
                                                size="sm"
                                                onClick={() => handleUpdateStatus(req.id, 'approved')}
                                            >
                                                Approve
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </main>
            </AdminLayout>
        </div>
    );
}

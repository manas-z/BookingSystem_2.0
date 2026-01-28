'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useDebounce } from 'use-debounce';
import styles from './SearchBar.module.css';
import { Input } from '@/components/ui';

export function SearchBar() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialQuery = searchParams.get('q') || '';
    
    const [text, setText] = useState(initialQuery);
    const [query] = useDebounce(text, 500);

    useEffect(() => {
        const params = new URLSearchParams(searchParams);
        if (query) {
            params.set('q', query);
        } else {
            params.delete('q');
        }
        router.push(`?${params.toString()}`);
    }, [query, router, searchParams]);

    return (
        <div className={styles.wrapper}>
            <div className={styles.inputContainer}>
                <Input
                    placeholder="Search businesses or providers..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className={styles.input}
                />
                {text && (
                    <button 
                        onClick={() => setText('')}
                        className={styles.clearButton}
                        aria-label="Clear search"
                    >
                        ✕
                    </button>
                )}
            </div>
        </div>
    );
}

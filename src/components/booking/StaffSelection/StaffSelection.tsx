'use client';

import { useState } from 'react';
import styles from './StaffSelection.module.css';
import { Card, CardContent, Button } from '@/components/ui';

interface StaffMember {
    id: string;
    name: string;
    photo_url: string | null;
    credentials: string | null;
    bio: string | null;
}

interface StaffSelectionProps {
    staff: StaffMember[];
    onSelect: (staffId: string) => void;
    brandColor?: string;
}

export function StaffSelection({ staff, onSelect, brandColor }: StaffSelectionProps) {
    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Choose Your Professional</h2>
            <div className={styles.grid}>
                {staff.map((member) => (
                    <Card key={member.id} className={styles.card}>
                        <div className={styles.header}>
                            {member.photo_url ? (
                                <img src={member.photo_url} alt={member.name} className={styles.photo} />
                            ) : (
                                <div className={styles.placeholder}>{member.name[0]}</div>
                            )}
                            <div>
                                <h3 className={styles.name}>{member.name}</h3>
                                <p className={styles.credentials}>{member.credentials}</p>
                            </div>
                        </div>
                        <CardContent>
                            <p className={styles.bio}>{member.bio}</p>
                            <Button 
                                onClick={() => onSelect(member.id)}
                                className={styles.button}
                                style={{ backgroundColor: brandColor }}
                            >
                                Select
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
}

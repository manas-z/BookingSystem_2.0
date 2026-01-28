'use client';

import { useRouter } from 'next/navigation';
import { StaffSelection } from '@/components/booking/StaffSelection/StaffSelection';

interface WrapperProps {
    staff: any[];
    businessSlug: string;
    brandColor?: string;
}

export function StaffSelectionWrapper({ staff, businessSlug, brandColor }: WrapperProps) {
    const router = useRouter();

    const handleSelect = (staffId: string) => {
        router.push(`/b/${businessSlug}/book?staff=${staffId}`);
    };

    return (
        <StaffSelection 
            staff={staff} 
            onSelect={handleSelect} 
            brandColor={brandColor} 
        />
    );
}

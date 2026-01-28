export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[];

export type BookingStatus =
    | 'pending_approval'
    | 'pending_calendar'
    | 'confirmed'
    | 'cancelled'
    | 'rescheduled';

export type BookingMode = 'instant' | 'approval_required';

export type ClientProviderStatus = 'pending' | 'approved' | 'blocked';

export type CalendarSyncStatus = 'pending' | 'synced' | 'failed';

export interface Database {
    public: {
        Tables: {
            providers: {
                Row: {
                    id: string;
                    business_id: string | null;
                    provider_type: 'individual' | 'staff';
                    is_discoverable: boolean;
                    email: string;
                    name: string;
                    slug: string;
                    photo_url: string | null;
                    bio: string | null;
                    credentials: string | null;
                    ideal_client: string | null;
                    not_ideal_client: string | null;
                    booking_mode: BookingMode;
                    timezone: string;
                    brand_color: string;
                    logo_url: string | null;
                    google_calendar_connected: boolean;
                    onboarding_completed: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: Omit<Database['public']['Tables']['providers']['Row'], 'id' | 'created_at' | 'updated_at'> & {
                    id?: string;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: Partial<Database['public']['Tables']['providers']['Insert']>;
            };
            businesses: {
                Row: {
                    id: string;
                    name: string;
                    slug: string;
                    bio: string | null;
                    logo_url: string | null;
                    brand_color: string;
                    is_discoverable: boolean;
                    created_at: string;
                    updated_at: string;
                };
                Insert: Omit<Database['public']['Tables']['businesses']['Row'], 'id' | 'created_at' | 'updated_at'> & {
                    id?: string;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: Partial<Database['public']['Tables']['businesses']['Insert']>;
            };
            services: {
                Row: {
                    id: string;
                    provider_id: string;
                    name: string;
                    description: string | null;
                    duration_minutes: number;
                    price_cents: number;
                    is_active: boolean;
                    display_order: number;
                    created_at: string;
                };
                Insert: Omit<Database['public']['Tables']['services']['Row'], 'id' | 'created_at'> & {
                    id?: string;
                    created_at?: string;
                };
                Update: Partial<Database['public']['Tables']['services']['Insert']>;
            };
            clients: {
                Row: {
                    id: string;
                    email: string;
                    name: string;
                    phone: string | null;
                    created_at: string;
                };
                Insert: Omit<Database['public']['Tables']['clients']['Row'], 'id' | 'created_at'> & {
                    id?: string;
                    created_at?: string;
                };
                Update: Partial<Database['public']['Tables']['clients']['Insert']>;
            };
            client_provider_relationships: {
                Row: {
                    id: string;
                    client_id: string;
                    provider_id: string;
                    status: ClientProviderStatus;
                    introduction: string | null;
                    goals: string | null;
                    rejection_reason: string | null;
                    created_at: string;
                };
                Insert: Omit<Database['public']['Tables']['client_provider_relationships']['Row'], 'id' | 'created_at'> & {
                    id?: string;
                    created_at?: string;
                };
                Update: Partial<Database['public']['Tables']['client_provider_relationships']['Insert']>;
            };
            availability_rules_weekly: {
                Row: {
                    id: string;
                    provider_id: string;
                    day_of_week: number;
                    is_active: boolean;
                    start_time: string;
                    end_time: string;
                };
                Insert: Omit<Database['public']['Tables']['availability_rules_weekly']['Row'], 'id'> & {
                    id?: string;
                };
                Update: Partial<Database['public']['Tables']['availability_rules_weekly']['Insert']>;
            };
            availability_overrides: {
                Row: {
                    created_at: string;
                    date: string;
                    id: string;
                    intervals: Json;
                    is_unavailable: boolean;
                    provider_id: string;
                };
                Insert: Omit<Database['public']['Tables']['availability_overrides']['Row'], 'id' | 'created_at'> & {
                    id?: string;
                    created_at?: string;
                };
                Update: Partial<Database['public']['Tables']['availability_overrides']['Insert']>;
            };
            booking_constraints: {
                Row: {
                    provider_id: string;
                    buffer_minutes: number;
                    minimum_notice_hours: number;
                    max_advance_days: number;
                    slot_duration_minutes: number;
                };
                Insert: Database['public']['Tables']['booking_constraints']['Row'];
                Update: Partial<Database['public']['Tables']['booking_constraints']['Insert']>;
            };
            availability_cache: {
                Row: {
                    id: string;
                    provider_id: string;
                    date: string;
                    slots_json: Json;
                    updated_at: string;
                };
                Insert: Omit<Database['public']['Tables']['availability_cache']['Row'], 'id' | 'updated_at'> & {
                    id?: string;
                    updated_at?: string;
                };
                Update: Partial<Database['public']['Tables']['availability_cache']['Insert']>;
            };
            bookings: {
                Row: {
                    id: string;
                    provider_id: string;
                    client_id: string;
                    service_id: string | null;
                    start_time: string;
                    end_time: string;
                    status: BookingStatus;
                    intake_responses: Json | null;
                    cancellation_reason: string | null;
                    created_at: string;
                    updated_at: string;
                };
                Insert: Omit<Database['public']['Tables']['bookings']['Row'], 'id' | 'created_at' | 'updated_at'> & {
                    id?: string;
                    created_at?: string;
                    updated_at?: string;
                };
                Update: Partial<Database['public']['Tables']['bookings']['Insert']>;
            };
            booked_slots: {
                Row: {
                    id: string;
                    provider_id: string;
                    slot_start: string;
                    booking_id: string;
                };
                Insert: Omit<Database['public']['Tables']['booked_slots']['Row'], 'id'> & {
                    id?: string;
                };
                Update: Partial<Database['public']['Tables']['booked_slots']['Insert']>;
            };
            booking_events: {
                Row: {
                    id: string;
                    booking_id: string;
                    google_event_id: string | null;
                    sync_status: CalendarSyncStatus;
                    last_sync_attempt: string | null;
                    sync_error: string | null;
                    retry_count: number;
                };
                Insert: Omit<Database['public']['Tables']['booking_events']['Row'], 'id'> & {
                    id?: string;
                };
                Update: Partial<Database['public']['Tables']['booking_events']['Insert']>;
            };
            testimonials: {
                Row: {
                    id: string;
                    provider_id: string;
                    client_name: string;
                    client_title: string | null;
                    content: string;
                    outcome: string | null;
                    is_featured: boolean;
                    display_order: number;
                    created_at: string;
                };
                Insert: Omit<Database['public']['Tables']['testimonials']['Row'], 'id' | 'created_at'> & {
                    id?: string;
                    created_at?: string;
                };
                Update: Partial<Database['public']['Tables']['testimonials']['Insert']>;
            };
        };
        Functions: {
            create_booking_with_slots: {
                Args: {
                    p_provider_id: string;
                    p_client_id: string;
                    p_service_id: string;
                    p_start_time: string;
                    p_end_time: string;
                    p_status: BookingStatus;
                    p_intake_responses: Json;
                    p_slot_times: string[];
                };
                Returns: Database['public']['Tables']['bookings']['Row'];
            };
            upsert_client: {
                Args: {
                    p_email: string;
                    p_name: string;
                    p_phone?: string | null;
                };
                Returns: Database['public']['Tables']['clients']['Row'];
            };
            get_business_public_by_slug: {
                Args: {
                    p_slug: string;
                };
                Returns: {
                    id: string;
                    name: string;
                    slug: string;
                    bio: string | null;
                    logo_url: string | null;
                    brand_color: string;
                };
            };
            get_business_staff_public_by_slug: {
                Args: {
                    p_business_slug: string;
                };
                Returns: {
                    id: string;
                    name: string;
                    slug: string;
                    bio: string | null;
                    photo_url: string | null;
                    credentials: string | null;
                    booking_mode: string;
                }[];
            };
            get_provider_public_by_slug: {
                Args: {
                    p_slug: string;
                };
                Returns: {
                    id: string;
                    name: string;
                    slug: string;
                    bio: string | null;
                    photo_url: string | null;
                    credentials: string | null;
                    booking_mode: string;
                    brand_color: string;
                    logo_url: string | null;
                    business_id: string | null;
                };
            };
        };
    };
}

// Convenience types
export type Provider = Database['public']['Tables']['providers']['Row'];
export type Business = Database['public']['Tables']['businesses']['Row'];
export type Service = Database['public']['Tables']['services']['Row'];
export type Client = Database['public']['Tables']['clients']['Row'];
export type Booking = Database['public']['Tables']['bookings']['Row'];
export type AvailabilityRule = Database['public']['Tables']['availability_rules_weekly']['Row'];
export type BookingConstraints = Database['public']['Tables']['booking_constraints']['Row'];
export type AvailabilityOverride = Database['public']['Tables']['availability_overrides']['Row'];
export type Testimonial = Database['public']['Tables']['testimonials']['Row'];

export interface AvailabilitySlot {
    time: string;
    available: boolean;
    reason?: 'booked' | 'buffer' | 'minimum_notice' | 'outside_hours' | 'override';
}

export interface CachedAvailability {
    slots: AvailabilitySlot[];
    generated_at: string;
}

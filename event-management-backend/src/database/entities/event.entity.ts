import {
    Entity,
    PrimaryColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn,
    BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { User } from './user.entity';
import { EventCategory } from './event-category.entity';
import { TicketType } from './ticket-type.entity';
import { Order } from './order.entity';
import { Ticket } from './ticket.entity';
import { Checkin } from './checkin.entity';
import { Feedback } from './feedback.entity';
import { PromoCode } from './promo-code.entity';

export enum EventStatus {
    DRAFT = 'draft',
    PENDING_APPROVAL = 'pending_approval',
    APPROVED = 'approved',
    PUBLISHED = 'published',
    CANCELLED = 'cancelled',
    COMPLETED = 'completed',
    ARCHIVED = 'archived',
}

export enum EventVisibility {
    PUBLIC = 'public',
    PRIVATE = 'private',
    UNLISTED = 'unlisted',
}

@Entity('events')
export class Event {
    @PrimaryColumn('varchar', { length: 36 })
    id: string;

    @Column({ name: 'organizer_id', type: 'varchar', length: 36 })
    organizerId: string;

    @Column({ name: 'category_id', type: 'integer', nullable: true })
    categoryId?: number | null;

    @Column({ type: 'varchar', length: 255 })
    title: string;

    @Column({ type: 'varchar', length: 255, unique: true })
    slug: string;

    @Column({ type: 'text', nullable: true })
    description?: string | null;

    @Column({ name: 'short_description', type: 'varchar', length: 500, nullable: true })
    shortDescription?: string | null;

    @Column({ name: 'venue_name', type: 'varchar', length: 255, nullable: true })
    venueName?: string | null;

    @Column({ name: 'venue_address', type: 'text', nullable: true })
    venueAddress?: string | null;

    @Column({ name: 'venue_city', type: 'varchar', length: 100, nullable: true })
    venueCity?: string | null;

    @Column({ name: 'venue_state', type: 'varchar', length: 100, nullable: true })
    venueState?: string | null;

    @Column({ name: 'venue_country', type: 'varchar', length: 100, nullable: true })
    venueCountry?: string | null;

    @Column({ name: 'venue_zip', type: 'varchar', length: 20, nullable: true })
    venueZip?: string | null;

    @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
    latitude?: number | null;

    @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
    longitude?: number | null;

    @Column({ name: 'start_date', type: 'datetime' })
    startDate: Date;

    @Column({ name: 'end_date', type: 'datetime' })
    endDate: Date;

    @Column({ type: 'varchar', length: 50, default: 'UTC' })
    timezone: string;

    @Column({ name: 'banner_url', type: 'varchar', length: 500, nullable: true })
    bannerUrl?: string | null;

    @Column({ name: 'thumbnail_url', type: 'varchar', length: 500, nullable: true })
    thumbnailUrl?: string | null;

    @Column({ name: 'max_attendees', type: 'integer', nullable: true })
    maxAttendees?: number | null;

    @Column({ name: 'current_attendees', type: 'integer', default: 0 })
    currentAttendees: number;

    @Column({
        type: 'simple-enum',
        enum: EventStatus,
        default: EventStatus.DRAFT,
    })
    status: EventStatus;

    @Column({
        type: 'simple-enum',
        enum: EventVisibility,
        default: EventVisibility.PUBLIC,
    })
    visibility: EventVisibility;

    @Column({ name: 'is_featured', type: 'boolean', default: false })
    isFeatured: boolean;

    @Column({ name: 'is_free', type: 'boolean', default: false })
    isFree: boolean;

    @Column({ name: 'approval_notes', type: 'text', nullable: true })
    approvalNotes?: string | null;

    @Column({ name: 'approved_by', type: 'varchar', length: 36, nullable: true })
    approvedBy?: string | null;

    @Column({ name: 'approved_at', type: 'datetime', nullable: true })
    approvedAt?: Date | null;

    @Column({ name: 'published_at', type: 'datetime', nullable: true })
    publishedAt?: Date | null;

    @Column({ name: 'cancelled_at', type: 'datetime', nullable: true })
    cancelledAt?: Date | null;

    @Column({ name: 'cancellation_reason', type: 'text', nullable: true })
    cancellationReason?: string | null;

    @Column({ name: 'is_demo', type: 'boolean', default: false })
    isDemo: boolean;

    @Column({ name: 'organizer_earnings', type: 'decimal', precision: 12, scale: 2, default: 0 })
    organizerEarnings: number;

    @Column({ name: 'meta_title', type: 'varchar', length: 255, nullable: true })
    metaTitle?: string | null;

    @Column({ name: 'meta_description', type: 'varchar', length: 500, nullable: true })
    metaDescription?: string | null;

    @Column({ type: 'simple-json', nullable: true })
    tags?: string[] | null;

    @Column({ type: 'simple-json', nullable: true })
    settings?: Record<string, any> | null;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    // Relations
    @ManyToOne('User', (user: User) => user.organizedEvents)
    @JoinColumn({ name: 'organizer_id' })
    organizer: User;

    @ManyToOne(() => EventCategory)
    @JoinColumn({ name: 'category_id' })
    category: EventCategory;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'approved_by' })
    approver: User;

    @OneToMany(() => TicketType, (ticketType) => ticketType.event, { cascade: true, eager: true })
    ticketTypes: TicketType[];

    @OneToMany(() => Order, (order) => order.event)
    orders: Order[];

    @OneToMany(() => Ticket, (ticket) => ticket.event)
    tickets: Ticket[];

    @OneToMany(() => Checkin, (checkin) => checkin.event)
    checkins: Checkin[];

    @OneToMany(() => Feedback, (feedback) => feedback.event)
    feedbacks: Feedback[];

    @OneToMany(() => PromoCode, (promoCode) => promoCode.event)
    promoCodes: PromoCode[];

    @BeforeInsert()
    generateId() {
        if (!this.id) {
            this.id = uuidv4();
        }
    }
}

import {
    Entity,
    PrimaryColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
    BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Event } from './event.entity';

export enum DiscountType {
    PERCENTAGE = 'percentage',
    FIXED = 'fixed',
}

@Entity('promo_codes')
export class PromoCode {
    @PrimaryColumn('varchar', { length: 36 })
    id: string;

    @Column({ name: 'event_id', type: 'varchar', length: 36 })
    eventId: string;

    @Column({ type: 'varchar', length: 50 })
    code: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    description: string;

    @Column({
        name: 'discount_type',
        type: 'simple-enum',
        enum: DiscountType,
    })
    discountType: DiscountType;

    @Column({ name: 'discount_value', type: 'decimal', precision: 10, scale: 2 })
    discountValue: number;

    @Column({ name: 'max_uses', nullable: true })
    maxUses: number;

    @Column({ name: 'used_count', default: 0 })
    usedCount: number;

    @Column({ name: 'min_order_amount', type: 'decimal', precision: 10, scale: 2, nullable: true })
    minOrderAmount: number;

    @Column({ name: 'valid_from', type: 'datetime', nullable: true })
    validFrom: Date;

    @Column({ name: 'valid_until', type: 'datetime', nullable: true })
    validUntil: Date;

    @Column({ name: 'is_active', default: true })
    isActive: boolean;

    @Column({ name: 'applicable_ticket_types', type: 'simple-json', nullable: true })
    applicableTicketTypes: string[];

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    // Relations
    @ManyToOne(() => Event, (event) => event.promoCodes)
    @JoinColumn({ name: 'event_id' })
    event: Event;

    @BeforeInsert()
    generateId() {
        if (!this.id) {
            this.id = uuidv4();
        }
    }

    // Check if promo code is valid
    get isValid(): boolean {
        if (!this.isActive) return false;

        const now = new Date();
        if (this.validFrom && now < this.validFrom) return false;
        if (this.validUntil && now > this.validUntil) return false;
        if (this.maxUses && this.usedCount >= this.maxUses) return false;

        return true;
    }

    // Calculate discount
    calculateDiscount(amount: number): number {
        if (this.minOrderAmount && amount < this.minOrderAmount) {
            return 0;
        }

        if (this.discountType === DiscountType.PERCENTAGE) {
            return (amount * this.discountValue) / 100;
        }

        return Math.min(this.discountValue, amount);
    }
}

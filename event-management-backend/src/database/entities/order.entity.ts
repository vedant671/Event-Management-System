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
import { Event } from './event.entity';
import { OrderItem } from './order-item.entity';
import { Payment } from './payment.entity';
import { Ticket } from './ticket.entity';
import { PromoCode } from './promo-code.entity';

export enum OrderStatus {
    PENDING = 'pending',
    PROCESSING = 'processing',
    COMPLETED = 'completed',
    FAILED = 'failed',
    REFUNDED = 'refunded',
    CANCELLED = 'cancelled',
}

@Entity('orders')
export class Order {
    @PrimaryColumn('varchar', { length: 36 })
    id: string;

    @Column({ name: 'order_number', type: 'varchar', length: 20, unique: true })
    orderNumber: string;

    @Column({ name: 'user_id', type: 'varchar', length: 36 })
    userId: string;

    @Column({ name: 'event_id', type: 'varchar', length: 36 })
    eventId: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    subtotal: number;

    @Column({ name: 'discount_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
    discountAmount: number;

    @Column({ name: 'tax_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
    taxAmount: number;

    @Column({ name: 'fee_amount', type: 'decimal', precision: 10, scale: 2, default: 0 })
    feeAmount: number;

    @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 2 })
    totalAmount: number;

    @Column({ type: 'varchar', length: 3, default: 'USD' })
    currency: string;

    @Column({ name: 'promo_code_id', type: 'varchar', length: 36, nullable: true })
    promoCodeId?: string | null;

    @Column({
        type: 'simple-enum',
        enum: OrderStatus,
        default: OrderStatus.PENDING,
    })
    status: OrderStatus;

    @Column({ name: 'billing_name', type: 'varchar', length: 200, nullable: true })
    billingName?: string | null;

    @Column({ name: 'billing_email', type: 'varchar', length: 255, nullable: true })
    billingEmail?: string | null;

    @Column({ name: 'billing_phone', type: 'varchar', length: 20, nullable: true })
    billingPhone?: string | null;

    @Column({ name: 'billing_address', type: 'text', nullable: true })
    billingAddress?: string | null;

    @Column({ type: 'text', nullable: true })
    notes?: string | null;

    @Column({ name: 'expires_at', type: 'datetime', nullable: true })
    expiresAt?: Date | null;

    @Column({ name: 'completed_at', type: 'datetime', nullable: true })
    completedAt?: Date | null;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    // Relations
    @ManyToOne(() => User, (user) => user.orders)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @ManyToOne(() => Event, (event) => event.orders)
    @JoinColumn({ name: 'event_id' })
    event: Event;

    @ManyToOne(() => PromoCode)
    @JoinColumn({ name: 'promo_code_id' })
    promoCode: PromoCode;

    @OneToMany(() => OrderItem, (orderItem) => orderItem.order, { cascade: true })
    items: OrderItem[];

    @OneToMany(() => Payment, (payment) => payment.order)
    payments: Payment[];

    @OneToMany(() => Ticket, (ticket) => ticket.order)
    tickets: Ticket[];

    @BeforeInsert()
    generateId() {
        if (!this.id) {
            this.id = uuidv4();
        }
        if (!this.orderNumber) {
            this.orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;
        }
    }
}

import {
    Entity,
    PrimaryColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
    BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Order } from './order.entity';

export enum PaymentStatus {
    PENDING = 'pending',
    PROCESSING = 'processing',
    SUCCEEDED = 'succeeded',
    FAILED = 'failed',
    REFUNDED = 'refunded',
    PARTIALLY_REFUNDED = 'partially_refunded',
}

export enum PaymentProvider {
    STRIPE = 'stripe',
    RAZORPAY = 'razorpay',
    PAYPAL = 'paypal',
    MANUAL = 'manual',
}

@Entity('payments')
export class Payment {
    @PrimaryColumn('varchar', { length: 36 })
    id: string;

    @Column({ name: 'order_id', type: 'varchar', length: 36 })
    orderId: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    amount: number;

    @Column({ length: 3, default: 'USD' })
    currency: string;

    @Column({ name: 'payment_method', type: 'varchar', length: 50, nullable: true })
    paymentMethod: string;

    @Column({
        type: 'simple-enum',
        enum: PaymentProvider,
    })
    provider: PaymentProvider;

    @Column({ name: 'stripe_payment_intent_id', type: 'varchar', length: 255, unique: true, nullable: true })
    providerPaymentId: string;

    @Column({ name: 'provider_customer_id', type: 'varchar', length: 255, nullable: true })
    providerCustomerId: string;

    @Column({
        type: 'simple-enum',
        enum: PaymentStatus,
        default: PaymentStatus.PENDING,
    })
    status: PaymentStatus;

    @Column({ name: 'failure_reason', type: 'text', nullable: true })
    failureReason: string;

    @Column({ name: 'refund_amount', type: 'decimal', precision: 10, scale: 2, nullable: true })
    refundAmount: number;

    @Column({ name: 'refunded_at', type: 'datetime', nullable: true })
    refundedAt: Date;

    @Column({ type: 'simple-json', nullable: true })
    metadata: Record<string, any>;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    // Relations
    @ManyToOne(() => Order, (order) => order.payments)
    @JoinColumn({ name: 'order_id' })
    order: Order;

    @BeforeInsert()
    generateId() {
        if (!this.id) {
            this.id = uuidv4();
        }
    }
}

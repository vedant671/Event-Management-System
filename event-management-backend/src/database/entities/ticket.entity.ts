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
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { TicketType } from './ticket-type.entity';
import { Event } from './event.entity';
import { User } from './user.entity';
import { Checkin } from './checkin.entity';

export enum TicketStatus {
    ACTIVE = 'active',
    USED = 'used',
    CANCELLED = 'cancelled',
    TRANSFERRED = 'transferred',
    EXPIRED = 'expired',
}

@Entity('tickets')
export class Ticket {
    @PrimaryColumn('varchar', { length: 36 })
    id: string;

    @Column({ name: 'ticket_number', type: 'varchar', length: 20, unique: true })
    ticketNumber: string;

    @Column({ name: 'order_id', type: 'varchar', length: 36 })
    orderId: string;

    @Column({ name: 'order_item_id', type: 'varchar', length: 36 })
    orderItemId: string;

    @Column({ name: 'ticket_type_id', type: 'varchar', length: 36 })
    ticketTypeId: string;

    @Column({ name: 'event_id', type: 'varchar', length: 36 })
    eventId: string;

    @Column({ name: 'holder_id', type: 'varchar', length: 36, nullable: true })
    holderId?: string | null;

    @Column({ name: 'holder_name', type: 'varchar', length: 200, nullable: true })
    holderName?: string | null;

    @Column({ name: 'holder_email', type: 'varchar', length: 255, nullable: true })
    holderEmail?: string | null;

    @Column({ name: 'holder_phone', type: 'varchar', length: 20, nullable: true })
    holderPhone?: string | null;

    @Column({ name: 'qr_code', type: 'varchar', length: 255, unique: true })
    qrCode: string;

    @Column({ type: 'varchar', length: 50, unique: true, nullable: true })
    barcode?: string | null;

    @Column({
        type: 'simple-enum',
        enum: TicketStatus,
        default: TicketStatus.ACTIVE,
    })
    status: TicketStatus;

    @Column({ name: 'checked_in_at', type: 'datetime', nullable: true })
    checkedInAt?: Date | null;

    @Column({ name: 'checked_in_by', type: 'varchar', length: 36, nullable: true })
    checkedInBy?: string | null;

    @Column({ name: 'transferred_at', type: 'datetime', nullable: true })
    transferredAt?: Date | null;

    @Column({ name: 'transferred_to', type: 'varchar', length: 36, nullable: true })
    transferredTo?: string | null;

    @Column({ name: 'cancelled_at', type: 'datetime', nullable: true })
    cancelledAt?: Date | null;

    @Column({ name: 'cancellation_reason', type: 'text', nullable: true })
    cancellationReason?: string | null;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    // Relations
    @ManyToOne(() => Order, (order) => order.tickets)
    @JoinColumn({ name: 'order_id' })
    order: Order;

    @ManyToOne(() => OrderItem, (orderItem) => orderItem.tickets)
    @JoinColumn({ name: 'order_item_id' })
    orderItem: OrderItem;

    @ManyToOne(() => TicketType, (ticketType) => ticketType.tickets)
    @JoinColumn({ name: 'ticket_type_id' })
    ticketType: TicketType;

    @ManyToOne(() => Event, (event) => event.tickets)
    @JoinColumn({ name: 'event_id' })
    event: Event;

    @ManyToOne(() => User, (user) => user.tickets)
    @JoinColumn({ name: 'holder_id' })
    holder: User;

    @OneToMany(() => Checkin, (checkin) => checkin.ticket)
    checkins: Checkin[];

    @BeforeInsert()
    generateId() {
        if (!this.id) {
            this.id = uuidv4();
        }
        if (!this.ticketNumber) {
            this.ticketNumber = `TKT-${Date.now().toString(36).toUpperCase()}`;
        }
        if (!this.qrCode) {
            this.qrCode = `QR-${uuidv4()}`;
        }
    }
}

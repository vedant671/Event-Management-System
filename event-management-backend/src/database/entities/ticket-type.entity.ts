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
import { Event } from './event.entity';
import { OrderItem } from './order-item.entity';
import { Ticket } from './ticket.entity';

@Entity('ticket_types')
export class TicketType {
    @PrimaryColumn('varchar', { length: 36 })
    id: string;

    @Column({ name: 'event_id', type: 'varchar', length: 36 })
    eventId: string;

    @Column({ type: 'varchar', length: 100 })
    name: string;

    @Column({ type: 'text', nullable: true })
    description?: string | null;

    @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
    price: number;

    @Column({ type: 'varchar', length: 3, default: 'USD' })
    currency: string;

    @Column({ type: 'integer' })
    capacity: number;

    @Column({ name: 'sold_count', type: 'integer', default: 0 })
    soldCount: number;

    @Column({ name: 'reserved_count', type: 'integer', default: 0 })
    reservedCount: number;

    @Column({ name: 'min_per_order', type: 'integer', default: 1 })
    minPerOrder: number;

    @Column({ name: 'max_per_order', type: 'integer', default: 10 })
    maxPerOrder: number;

    @Column({ name: 'sale_start_date', type: 'datetime', nullable: true })
    saleStartDate?: Date | null;

    @Column({ name: 'sale_end_date', type: 'datetime', nullable: true })
    saleEndDate?: Date | null;

    @Column({ name: 'early_bird_price', type: 'decimal', precision: 10, scale: 2, nullable: true })
    earlyBirdPrice?: number | null;

    @Column({ name: 'early_bird_end_date', type: 'datetime', nullable: true })
    earlyBirdEndDate?: Date | null;

    @Column({ name: 'is_visible', type: 'boolean', default: true })
    isVisible: boolean;

    @Column({ name: 'is_transferable', type: 'boolean', default: true })
    isTransferable: boolean;

    @Column({ name: 'sort_order', type: 'integer', default: 0 })
    sortOrder: number;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    // Relations
    @ManyToOne(() => Event, (event) => event.ticketTypes)
    @JoinColumn({ name: 'event_id' })
    event: Event;

    @OneToMany(() => OrderItem, (orderItem) => orderItem.ticketType)
    orderItems: OrderItem[];

    @OneToMany(() => Ticket, (ticket) => ticket.ticketType)
    tickets: Ticket[];

    @BeforeInsert()
    generateId() {
        if (!this.id) {
            this.id = uuidv4();
        }
    }

    // Virtual property for available capacity
    get availableCapacity(): number {
        return this.capacity - this.soldCount - this.reservedCount;
    }

    // Check if ticket is on sale
    get isOnSale(): boolean {
        const now = new Date();
        const startOk = !this.saleStartDate || this.saleStartDate <= now;
        const endOk = !this.saleEndDate || this.saleEndDate >= now;
        return this.isVisible && startOk && endOk && this.availableCapacity > 0;
    }

    // Get current price (considering early bird)
    get currentPrice(): number {
        if (this.earlyBirdPrice && this.earlyBirdEndDate) {
            const now = new Date();
            if (now <= this.earlyBirdEndDate) {
                return this.earlyBirdPrice;
            }
        }
        return this.price;
    }
}

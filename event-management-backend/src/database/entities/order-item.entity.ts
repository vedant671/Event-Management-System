import {
    Entity,
    PrimaryColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    OneToMany,
    JoinColumn,
    BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Order } from './order.entity';
import { TicketType } from './ticket-type.entity';
import { Ticket } from './ticket.entity';

@Entity('order_items')
export class OrderItem {
    @PrimaryColumn('varchar', { length: 36 })
    id: string;

    @Column({ name: 'order_id', type: 'varchar', length: 36 })
    orderId: string;

    @Column({ name: 'ticket_type_id', type: 'varchar', length: 36 })
    ticketTypeId: string;

    @Column({ type: 'integer' })
    quantity: number;

    @Column({ name: 'unit_price', type: 'decimal', precision: 10, scale: 2 })
    unitPrice: number;

    @Column({ name: 'total_price', type: 'decimal', precision: 10, scale: 2 })
    totalPrice: number;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    // Relations
    @ManyToOne(() => Order, (order) => order.items)
    @JoinColumn({ name: 'order_id' })
    order: Order;

    @ManyToOne(() => TicketType, (ticketType) => ticketType.orderItems)
    @JoinColumn({ name: 'ticket_type_id' })
    ticketType: TicketType;

    @OneToMany(() => Ticket, (ticket) => ticket.orderItem)
    tickets: Ticket[];

    @BeforeInsert()
    generateId() {
        if (!this.id) {
            this.id = uuidv4();
        }
    }
}

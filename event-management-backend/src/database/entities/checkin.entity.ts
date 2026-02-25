import {
    Entity,
    PrimaryColumn,
    Column,
    ManyToOne,
    JoinColumn,
    BeforeInsert,
} from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Ticket } from './ticket.entity';
import { Event } from './event.entity';
import { User } from './user.entity';

export enum ScanType {
    ENTRY = 'entry',
    EXIT = 'exit',
    REENTRY = 'reentry',
}

export enum ScanResult {
    SUCCESS = 'success',
    ALREADY_USED = 'already_used',
    INVALID = 'invalid',
    EXPIRED = 'expired',
    CANCELLED = 'cancelled',
}

@Entity('check_ins')
export class Checkin {
    @PrimaryColumn('varchar', { length: 36 })
    id: string;

    @Column({ name: 'ticket_id', type: 'varchar', length: 36 })
    ticketId: string;

    @Column({ name: 'event_id', type: 'varchar', length: 36 })
    eventId: string;

    @Column({ name: 'scanned_by', type: 'varchar', length: 36 })
    scannedBy: string;

    @Column({
        name: 'scan_type',
        type: 'simple-enum',
        enum: ScanType,
        default: ScanType.ENTRY,
    })
    scanType: ScanType;

    @Column({
        name: 'scan_result',
        type: 'simple-enum',
        enum: ScanResult,
    })
    scanResult: ScanResult;

    @Column({ name: 'scan_location', length: 255, nullable: true })
    scanLocation: string;

    @Column({ name: 'device_info', length: 255, nullable: true })
    deviceInfo: string;

    @Column({ name: 'ip_address', length: 45, nullable: true })
    ipAddress: string;

    @Column({ type: 'text', nullable: true })
    notes: string;

    @Column({ name: 'scanned_at', type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
    scannedAt: Date;

    // Relations
    @ManyToOne(() => Ticket, (ticket) => ticket.checkins)
    @JoinColumn({ name: 'ticket_id' })
    ticket: Ticket;

    @ManyToOne(() => Event, (event) => event.checkins)
    @JoinColumn({ name: 'event_id' })
    event: Event;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'scanned_by' })
    scanner: User;

    @BeforeInsert()
    generateId() {
        if (!this.id) {
            this.id = uuidv4();
        }
    }
}

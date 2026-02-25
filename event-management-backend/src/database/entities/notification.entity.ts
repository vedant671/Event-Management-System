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
import { User } from './user.entity';

export enum NotificationChannel {
    EMAIL = 'email',
    SMS = 'sms',
    PUSH = 'push',
    IN_APP = 'in_app',
}

@Entity('notifications')
export class Notification {
    @PrimaryColumn('varchar', { length: 36 })
    id: string;

    @Column({ name: 'user_id', type: 'varchar', length: 36 })
    userId: string;

    @Column({ type: 'varchar', length: 50 })
    type: string;

    @Column({ type: 'varchar', length: 255 })
    title: string;

    @Column({ type: 'text' })
    message: string;

    @Column({ type: 'simple-json', nullable: true })
    data: Record<string, any>;

    @Column({
        type: 'simple-enum',
        enum: NotificationChannel,
        default: NotificationChannel.IN_APP,
    })
    channel: NotificationChannel;

    @Column({ name: 'is_read', default: false })
    isRead: boolean;

    @Column({ name: 'read_at', type: 'datetime', nullable: true })
    readAt: Date;

    @Column({ name: 'sent_at', type: 'datetime', nullable: true })
    sentAt: Date;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    // Relations
    @ManyToOne(() => User, (user) => user.notifications)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @BeforeInsert()
    generateId() {
        if (!this.id) {
            this.id = uuidv4();
        }
    }
}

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
import { Event } from './event.entity';
import { User } from './user.entity';

@Entity('feedback')
export class Feedback {
    @PrimaryColumn('varchar', { length: 36 })
    id: string;

    @Column({ name: 'event_id', type: 'varchar', length: 36 })
    eventId: string;

    @Column({ name: 'user_id', type: 'varchar', length: 36 })
    userId: string;

    @Column({ type: 'integer' })
    rating: number;

    @Column({ type: 'text', nullable: true })
    review: string;

    @Column({ name: 'is_anonymous', type: 'boolean', default: false })
    isAnonymous: boolean;

    @Column({ name: 'is_published', type: 'boolean', default: true })
    isPublished: boolean;

    @Column({ name: 'helpful_count', type: 'integer', default: 0 })
    helpfulCount: number;

    @Column({ name: 'organizer_response', type: 'text', nullable: true })
    organizerResponse: string;

    @Column({ name: 'organizer_responded_at', type: 'datetime', nullable: true })
    organizerRespondedAt: Date;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;

    // Relations
    @ManyToOne(() => Event, (event) => event.feedbacks)
    @JoinColumn({ name: 'event_id' })
    event: Event;

    @ManyToOne(() => User, (user) => user.feedbacks)
    @JoinColumn({ name: 'user_id' })
    user: User;

    @BeforeInsert()
    generateId() {
        if (!this.id) {
            this.id = uuidv4();
        }
    }
}

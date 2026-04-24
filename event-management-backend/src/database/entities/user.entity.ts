import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  BeforeInsert,
} from "typeorm";
import { Exclude } from "class-transformer";
import { v4 as uuidv4 } from "uuid";
import { Event } from "./event.entity";
import { Order } from "./order.entity";
import { Ticket } from "./ticket.entity";
import { Notification } from "./notification.entity";
import { Feedback } from "./feedback.entity";

@Entity("users")
export class User {
  @PrimaryColumn("varchar", { length: 36 })
  id: string;

  @Column({ unique: true, type: "varchar", length: 255 })
  email: string;

  @Column({ name: "password_hash", type: "varchar", length: 255 })
  @Exclude()
  passwordHash: string;

  @Column({ name: "first_name", type: "varchar", length: 100 })
  firstName: string;

  @Column({ name: "last_name", type: "varchar", length: 100 })
  lastName: string;

  @Column({ name: "phone_number", type: "varchar", length: 20, nullable: true })
  phoneNumber?: string | null;

  @Column({ name: "avatar_url", type: "varchar", length: 500, nullable: true })
  avatarUrl?: string | null;

  @Column({ name: "is_active", type: "boolean", default: true })
  isActive: boolean;

  @Column({ type: "varchar", default: "user" })
  role: string;

  @Column({ name: "last_login_at", type: "datetime", nullable: true })
  lastLoginAt?: Date | null;

  @Column({
    name: "refresh_token_hash",
    type: "varchar",
    length: 255,
    nullable: true,
  })
  @Exclude()
  refreshTokenHash?: string | null;

  @Column({ unique: true, type: "varchar", length: 255, nullable: true })
  username?: string | null;

  @Column({ name: "security_question", type: "varchar", length: 255, nullable: true })
  securityQuestion?: string | null;

  @Column({ name: "security_answer", type: "varchar", length: 255, nullable: true })
  @Exclude()
  securityAnswer?: string | null;

  @Column({ name: "reset_password_token", type: "varchar", length: 255, nullable: true })
  @Exclude()
  resetPasswordToken?: string | null;

  @Column({ name: "reset_password_expires", type: "datetime", nullable: true })
  @Exclude()
  resetPasswordExpires?: Date | null;


  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt: Date;

  // Relations

  @OneToMany("Event", (event: Event) => event.organizer)
  organizedEvents: Event[];

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];

  @OneToMany(() => Ticket, (ticket) => ticket.holder)
  tickets: Ticket[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];

  @OneToMany(() => Feedback, (feedback) => feedback.user)
  feedbacks: Feedback[];

  @BeforeInsert()
  generateId() {
    if (!this.id) {
      this.id = uuidv4();
    }
  }

  // Virtual property
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}


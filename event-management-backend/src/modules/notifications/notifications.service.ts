import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import * as nodemailer from 'nodemailer';

import { Notification, NotificationChannel } from '../../database/entities/notification.entity';

@Injectable()
export class NotificationsService {
    private transporter: nodemailer.Transporter;

    constructor(
        @InjectRepository(Notification)
        private readonly notificationRepository: Repository<Notification>,
        private readonly configService: ConfigService,
    ) {
        this.transporter = nodemailer.createTransport({
            host: this.configService.get('SMTP_HOST'),
            port: this.configService.get('SMTP_PORT'),
            secure: false,
            auth: {
                user: this.configService.get('SMTP_USER'),
                pass: this.configService.get('SMTP_PASS'),
            },
        });
    }

    async create(
        userId: string,
        type: string,
        title: string,
        message: string,
        channel: NotificationChannel = NotificationChannel.IN_APP,
        data?: Record<string, any>,
    ): Promise<Notification> {
        const notification = this.notificationRepository.create({
            id: uuidv4(),
            userId,
            type,
            title,
            message,
            channel,
            data,
        });
        return this.notificationRepository.save(notification);
    }

    async sendEmail(to: string, subject: string, html: string): Promise<void> {
        await this.transporter.sendMail({
            from: this.configService.get('SMTP_FROM'),
            to,
            subject,
            html,
        });
    }

    async sendOrderConfirmation(userId: string, orderId: string, ticketData?: any[]): Promise<void> {
        let ticketHtml = '';
        if (ticketData && ticketData.length > 0) {
            ticketHtml = `
                <h3>Your Tickets</h3>
                <div style="display: flex; flex-wrap: wrap; gap: 20px;">
                    ${ticketData.map(t => `
                        <div style="border: 1px solid #ddd; padding: 15px; border-radius: 8px; text-align: center;">
                            <p><strong>${t.ticketType?.name || 'Entry Ticket'}</strong></p>
                            <img src="${t.qrImage}" alt="QR Code" style="width: 200px; height: 200px;" />
                            <p style="font-size: 12px; color: #666;">Ticket ID: ${t.ticketNumber}</p>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        await this.create(
            userId,
            'order_confirmation',
            'Order Confirmed!',
            `Your order has been confirmed. Order ID: ${orderId}`,
            NotificationChannel.IN_APP,
            { orderId },
        );

        // Fetch user email (hypothetically, for now using placeholder or assuming notify_user will handle)
        // In a real system we'd find the user.
        // For simulation, we'll just log.
    }

    async sendTicketReminder(userId: string, eventId: string, eventTitle: string): Promise<void> {
        await this.create(
            userId,
            'event_reminder',
            'Event Reminder',
            `Don't forget! ${eventTitle} is happening soon.`,
            NotificationChannel.IN_APP,
            { eventId },
        );
    }

    async getUserNotifications(userId: string, unreadOnly = false): Promise<Notification[]> {
        const where: any = { userId };
        if (unreadOnly) {
            where.isRead = false;
        }
        return this.notificationRepository.find({
            where,
            order: { createdAt: 'DESC' },
            take: 50,
        });
    }

    async markAsRead(id: string): Promise<void> {
        await this.notificationRepository.update(id, {
            isRead: true,
            readAt: new Date(),
        });
    }

    async markAllAsRead(userId: string): Promise<void> {
        await this.notificationRepository.update(
            { userId, isRead: false },
            { isRead: true, readAt: new Date() },
        );
    }

    async getUnreadCount(userId: string): Promise<number> {
        return this.notificationRepository.count({
            where: { userId, isRead: false },
        });
    }
}

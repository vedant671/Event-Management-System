import {
    Injectable,
    BadRequestException,
    Inject,
    forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { v4 as uuidv4 } from 'uuid';
import Stripe from 'stripe';

import { Payment, PaymentStatus, PaymentProvider } from '../../database/entities/payment.entity';
import { OrderStatus } from '../../database/entities/order.entity';
import { OrdersService } from '../orders/orders.service';
import { TicketsService } from '../tickets/tickets.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class PaymentsService {
    private stripe: Stripe;

    constructor(
        @InjectRepository(Payment)
        private readonly paymentRepository: Repository<Payment>,
        private readonly configService: ConfigService,
        @Inject(forwardRef(() => OrdersService))
        private readonly ordersService: OrdersService,
        @Inject(forwardRef(() => TicketsService))
        private readonly ticketsService: TicketsService,
        @Inject(forwardRef(() => NotificationsService))
        private readonly notificationsService: NotificationsService,
    ) {
        this.stripe = new Stripe(this.configService.get('STRIPE_SECRET_KEY') || '', {
            apiVersion: '2023-10-16',
        });
    }

    async createPaymentIntent(orderId: string): Promise<{ clientSecret: string; paymentId: string }> {
        const order = await this.ordersService.findOne(orderId);

        if (order.status !== OrderStatus.PENDING) {
            throw new BadRequestException('Order is not in pending status');
        }

        // Check if order has expired
        if (order.expiresAt && new Date() > order.expiresAt) {
            await this.ordersService.updateStatus(orderId, OrderStatus.CANCELLED);
            throw new BadRequestException('Order has expired');
        }

        // Create Stripe PaymentIntent
        const paymentIntent = await this.stripe.paymentIntents.create({
            amount: Math.round(order.totalAmount * 100), // Convert to cents
            currency: order.currency.toLowerCase(),
            metadata: {
                orderId: order.id,
                orderNumber: order.orderNumber,
                eventId: order.eventId,
            },
        });

        // Create payment record
        const payment = this.paymentRepository.create({
            id: uuidv4(),
            orderId: order.id,
            amount: order.totalAmount,
            currency: order.currency,
            provider: PaymentProvider.STRIPE,
            providerPaymentId: paymentIntent.id,
            status: PaymentStatus.PENDING,
        });

        await this.paymentRepository.save(payment);

        // Update order status
        await this.ordersService.updateStatus(orderId, OrderStatus.PROCESSING);

        return {
            clientSecret: paymentIntent.client_secret!,
            paymentId: payment.id,
        };
    }

    async handleStripeWebhook(signature: string, payload: Buffer): Promise<void> {
        const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET');
        let event: Stripe.Event;

        try {
            event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret || '');
        } catch (err) {
            throw new BadRequestException(`Webhook signature verification failed`);
        }

        switch (event.type) {
            case 'payment_intent.succeeded':
                await this.handlePaymentSuccess(event.data.object as Stripe.PaymentIntent);
                break;
            case 'payment_intent.payment_failed':
                await this.handlePaymentFailure(event.data.object as Stripe.PaymentIntent);
                break;
        }
    }

    private async handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent): Promise<void> {
        const payment = await this.paymentRepository.findOne({
            where: { providerPaymentId: paymentIntent.id },
        });

        if (!payment) return;

        // Update payment status
        payment.status = PaymentStatus.SUCCEEDED;
        payment.paymentMethod = paymentIntent.payment_method_types[0];
        await this.paymentRepository.save(payment);

        // Update order status
        const order = await this.ordersService.findOne(payment.orderId);
        await this.ordersService.updateStatus(order.id, OrderStatus.COMPLETED);

        // Generate tickets and finalize sales
        const allTickets: any[] = [];
        for (const item of order.items) {
            await this.ticketsService.finalizeSale(item.ticketTypeId, item.quantity);
            const tickets = await this.ticketsService.generateTickets(
                item.ticketTypeId,
                order.id,
                item.id,
                order.eventId,
                item.quantity,
                {
                    userId: order.userId,
                    name: order.billingName || undefined,
                    email: order.billingEmail || undefined,
                    phone: order.billingPhone || undefined,
                },
            );

            for (const ticket of tickets) {
                const qrImage = await this.ticketsService.generateQRCodeImage(ticket.qrCode);
                allTickets.push({ ...ticket, qrImage });
            }
        }

        // Apply promo code usage
        if (order.promoCodeId) {
            await this.ticketsService.applyPromoCode(order.promoCodeId);
        }

        // Send notification with QR codes
        await this.notificationsService.sendOrderConfirmation(order.userId, order.id, allTickets);

        // Update Event Earnings
        await this.paymentRepository.manager.increment(
            Event,
            { id: order.eventId },
            'organizerEarnings',
            order.totalAmount
        );
    }

    private async handlePaymentFailure(paymentIntent: Stripe.PaymentIntent): Promise<void> {
        const payment = await this.paymentRepository.findOne({
            where: { providerPaymentId: paymentIntent.id },
        });

        if (!payment) return;

        payment.status = PaymentStatus.FAILED;
        payment.failureReason = paymentIntent.last_payment_error?.message || 'Payment failed';
        await this.paymentRepository.save(payment);

        await this.ordersService.updateStatus(payment.orderId, OrderStatus.FAILED);
    }

    async refundPayment(paymentId: string, amount?: number): Promise<Payment> {
        const payment = await this.paymentRepository.findOne({
            where: { id: paymentId },
        });

        if (!payment) {
            throw new BadRequestException('Payment not found');
        }

        if (payment.status !== PaymentStatus.SUCCEEDED) {
            throw new BadRequestException('Only succeeded payments can be refunded');
        }

        const refundAmount = amount || payment.amount;

        // Create Stripe refund
        await this.stripe.refunds.create({
            payment_intent: payment.providerPaymentId!,
            amount: Math.round(refundAmount * 100),
        });

        // Update payment
        payment.status = amount && amount < payment.amount
            ? PaymentStatus.PARTIALLY_REFUNDED
            : PaymentStatus.REFUNDED;
        payment.refundAmount = refundAmount;
        payment.refundedAt = new Date();

        return this.paymentRepository.save(payment);
    }

    async getPaymentsByOrder(orderId: string): Promise<Payment[]> {
        return this.paymentRepository.find({
            where: { orderId },
            order: { createdAt: 'DESC' },
        });
    }
}

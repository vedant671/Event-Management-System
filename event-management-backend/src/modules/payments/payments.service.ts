import {
  Injectable,
  BadRequestException,
  Inject,
  forwardRef,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ConfigService } from "@nestjs/config";
import { v4 as uuidv4 } from "uuid";
import Stripe from 'stripe';

import {
  Payment,
  PaymentStatus,
  PaymentProvider,
} from "../../database/entities/payment.entity";
import { OrderStatus } from "../../database/entities/order.entity";
import { OrdersService } from "../orders/orders.service";
import { Event } from "../../database/entities/event.entity";

@Injectable()
export class PaymentsService {
  private stripe: any;

  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    private readonly configService: ConfigService,
    @Inject(forwardRef(() => OrdersService))
    private readonly ordersService: OrdersService,
  ) {
    this.stripe = new Stripe(
      this.configService.get("STRIPE_SECRET_KEY") || "sk_test_placeholder",
      { apiVersion: "2024-12-18.acacia" as any },
    );
  }

  /**
   * Create a Stripe Checkout Session for an existing internal order
   */
  async createCheckoutSession(
    orderId: string,
    success_url: string,
    cancel_url: string,
  ): Promise<{ url: string; sessionId: string }> {
    const order = await this.ordersService.findOne(orderId);

    if (order.status === OrderStatus.COMPLETED) {
      throw new BadRequestException("Order is already completed");
    }

    if (Number(order.totalAmount) <= 0) {
      throw new BadRequestException(
        "Cannot create a payment session for a free event. Use direct booking instead.",
      );
    }

    if (order.expiresAt && new Date() > order.expiresAt) {
      await this.ordersService.updateStatus(orderId, OrderStatus.CANCELLED);
      throw new BadRequestException("Order has expired");
    }

    const amountInPaise = Math.round(Number(order.totalAmount) * 100);
    const eventTitle = order.event?.title || "Event Booking";

    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        line_items: [
          {
            price_data: {
              currency: "inr",
              product_data: {
                name: eventTitle,
                description: `Order #${order.orderNumber}`,
              },
              unit_amount: amountInPaise,
            },
            quantity: 1,
          },
        ],
        metadata: {
          orderId: order.id,
          eventId: order.eventId,
        },
        success_url: `${success_url}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: cancel_url,
      });

      return {
        url: session.url!,
        sessionId: session.id,
      };
    } catch (error) {
      console.error("Stripe Checkout Session Failed:", error?.message || error);
      throw new BadRequestException(
        "Failed to create payment session. Please try again.",
      );
    }
  }

  /**
   * Verify a Stripe Checkout Session and fulfill the order
   */
  async verifySession(sessionId: string): Promise<boolean> {
    try {
      const session = await this.stripe.checkout.sessions.retrieve(sessionId);

      if (session.payment_status !== "paid") {
        throw new BadRequestException("Payment not completed");
      }

      const orderId = session.metadata?.orderId;
      if (!orderId) {
        throw new BadRequestException("Order ID missing in session metadata");
      }

      await this.fulfillOrder(orderId, session.payment_intent as string);
      return true;
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      console.error("Stripe session verification failed:", error);
      throw new BadRequestException("Payment verification failed");
    }
  }

  private async fulfillOrder(
    orderId: string,
    providerPaymentId: string,
  ): Promise<void> {
    const order = await this.ordersService.findOne(orderId);

    // Skip if already completed
    if (order.status === OrderStatus.COMPLETED) {
      return;
    }

    // Save payment record
    const payment = this.paymentRepository.create({
      id: uuidv4(),
      orderId: order.id,
      amount: order.totalAmount,
      currency: "INR",
      provider: PaymentProvider.STRIPE,
      providerPaymentId: providerPaymentId,
      status: PaymentStatus.SUCCEEDED,
    });
    await this.paymentRepository.save(payment);

    // Finalize order (this generates tickets)
    await this.ordersService.completeOrder(order.id);

    // Update Event Earnings
    await this.paymentRepository.manager.increment(
      Event,
      { id: order.eventId },
      "organizerEarnings",
      order.totalAmount,
    );
  }

  async getPaymentsByOrder(orderId: string): Promise<Payment[]> {
    return this.paymentRepository.find({
      where: { orderId },
      order: { createdAt: "DESC" },
    });
  }
}

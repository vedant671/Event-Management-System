import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { OrdersService } from '../orders/orders.service';

@Injectable()
export class BookingsService {
  constructor(private readonly ordersService: OrdersService) {}

  async confirmBooking(body: any, userId: string) {
    try {
      const { orderId, paymentId, eventId, items, billingName, billingEmail, billingPhone } = body;

      // STEP 2: Validation
      if (!userId) throw new UnauthorizedException('User not authenticated');

      // RULE 4/5: Direct creation for free events
      if (!orderId && eventId && items) {
          // Create a temporary order to handle ticket generation
          const order = await this.ordersService.create({
              eventId,
              items,
              billingName,
              billingEmail,
              billingPhone
          }, userId);

          if (Number(order.totalAmount) > 0) {
              throw new BadRequestException('Paid events must go through the payment initiation phase');
          }

          return this.ordersService.completeOrder(order.id);
      }

      if (!orderId) {
        throw new BadRequestException('OrderId is required for paid events');
      }

      const order = await this.ordersService.findOne(orderId);

      // Security Rule 2: Extract user from JWT ONLY
      if (order.userId !== userId) {
        throw new UnauthorizedException('You are not authorized to confirm this booking');
      }

      // Phase 2 Logic: If paid (totalAmount > 0), verify "paymentId" or "paymentStatus" presence
      // Rule 1/6: No booking without payment / Never trust frontend
      if (Number(order.totalAmount) > 0) {
          if (!paymentId || body.paymentStatus !== 'SUCCESS') {
              throw new BadRequestException('Valid payment success confirmation is required for this booking');
          }
      }

      return this.ordersService.completeOrder(order.id);
    } catch (error) {
      console.error("BOOKING ERROR [BookingsService.confirmBooking]:", error);
      if (error instanceof BadRequestException || error instanceof UnauthorizedException) throw error;
      throw new BadRequestException(error.message || "Booking confirmation failed unexpectedly");
    }
  }
}

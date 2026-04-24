import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { v4 as uuidv4 } from "uuid";

import { Order, OrderStatus } from "../../database/entities/order.entity";
import { OrderItem } from "../../database/entities/order-item.entity";
import { Event } from "../../database/entities/event.entity";
import { TicketType } from "../../database/entities/ticket-type.entity";
import { TicketsService } from "../tickets/tickets.service";
import { CreateOrderDto } from "./dto/create-order.dto";

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    @InjectRepository(TicketType)
    private readonly ticketTypeRepository: Repository<TicketType>,
    @Inject(forwardRef(() => TicketsService))
    private readonly ticketsService: TicketsService,
  ) {}

  /**
   * STEP 1: WRAP COMPLETE BOOKING LOGIC (Requirement 10)
   */
  async create(createOrderDto: CreateOrderDto, userId: string): Promise<Order> {
    try {
      const {
        eventId,
        items: rawItems,
        ticketType: singularTicketType,
        quantity: singularQuantity,
        promoCode,
        billingName,
        billingEmail,
        billingPhone,
        billingAddress,
      } = createOrderDto;

      // STEP 2: VALIDATE INPUT STRICTLY (Requirement 10)
      if (!eventId) throw new BadRequestException("Event ID is required");
      if (!userId) throw new BadRequestException("User not authenticated");

      let finalQuantity = Number(singularQuantity);
      if (!finalQuantity || finalQuantity <= 0) finalQuantity = 1;

      let finalTicketType = singularTicketType || "General Admission";



      // STEP 3: FETCH EVENT SAFELY (Requirement 10)
      const event = await this.eventRepository.findOne({
        where: { id: eventId },
        relations: ["ticketTypes"],
      });

      if (!event) {
        throw new BadRequestException("Event not found or invalid ID");
      }

      // STEP 4: FIX TICKET TYPE SAFELY (Requirement 10)
      // Ensure "General Admission" fallback logic is active
      await this.ticketsService.ensureGeneralAdmission(eventId);
      
      // Re-fetch to get updated ticket types if needed
      const ticketTypes = await this.ticketTypeRepository.find({ where: { eventId } });
      let selectedType = ticketTypes.find(t => t.id === finalTicketType || t.name === finalTicketType);

      if (!selectedType && ticketTypes.length > 0) {
          // Fallback to the first available type if requested one is missing
          selectedType = ticketTypes[0];
          finalTicketType = selectedType.name;
      }

      if (!selectedType) {
          throw new BadRequestException("No valid ticket types found for this event");
      }

      // STEP 5: FIX PRICE HANDLING (Requirement 10)
      const price = typeof selectedType.currentPrice === 'number' ? selectedType.currentPrice : Number(selectedType.price || 0);

      // STEP 6: HANDLE FREE VS PAID EVENTS (Requirement 10)
      // Note: We always create a PENDING order first to satisfy DB relations and Payment IDs,
      // but for price === 0, we will mark it COMPLETED immediately.

      const subtotal = price * finalQuantity;

      // Apply promo code if provided
      let discountAmount = 0;
      let promoCodeId: string | undefined;

      if (promoCode && subtotal > 0) {
        try {
          const validPromoCode = await this.ticketsService.validatePromoCode(eventId, promoCode);
          discountAmount = this.ticketsService.calculateDiscount(validPromoCode, subtotal);
          promoCodeId = validPromoCode.id;
        } catch (e) {
          console.warn("Promo code ignored:", e.message);
        }
      }

      const totalAmount = Math.max(0, subtotal - discountAmount);
      
      // STEP 7: CREATE BOOKING (Requirement 10)
      const order = this.orderRepository.create({
        id: uuidv4(),
        orderNumber: `ORD-${Date.now().toString(36).toUpperCase()}`,
        userId,
        eventId: event.id, // Use safe event ID
        subtotal,
        discountAmount,
        taxAmount: 0,
        feeAmount: totalAmount > 0 ? (totalAmount * 0.02 + 0.1) : 0, // Sample fee
        totalAmount: totalAmount > 0 ? (totalAmount + (totalAmount * 0.02 + 0.1)) : 0,
        promoCodeId,
        status: OrderStatus.PENDING,
        billingName,
        billingEmail,
        billingPhone,
        billingAddress,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 min expiry
      });

      const savedOrder = await this.orderRepository.save(order);

      // Create Order Item
      const orderItem = this.orderItemRepository.create({
        id: uuidv4(),
        orderId: savedOrder.id,
        ticketTypeId: selectedType.id,
        quantity: finalQuantity,
        unitPrice: price,
        totalPrice: subtotal,
      });
      await this.orderItemRepository.save(orderItem);

      // STEP 9: RETURN SUCCESS (Requirement 10)
      if (savedOrder.totalAmount === 0) {
          // If free, complete immediately
          return await this.completeOrder(savedOrder.id);
      }

      return this.findOne(savedOrder.id);

    } catch (error) {
      console.error("BOOKING ERROR [OrdersService.create]:", error);
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException(error.message || "Booking initialization failed unexpectedly");
    }
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: [
        "items",
        "items.ticketType",
        "user",
        "event",
        "payments",
        "tickets",
      ],
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    return order;
  }

  async findByOrderNumber(orderNumber: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { orderNumber },
      relations: ["items", "items.ticketType", "event", "tickets"],
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    return order;
  }

  async findByUser(userId: string): Promise<Order[]> {
    return this.orderRepository.find({
      where: { userId },
      relations: ["event", "items", "items.ticketType"],
      order: { createdAt: "DESC" },
    });
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    const order = await this.findOne(id);
    const previousStatus = order.status;
    order.status = status;

    if (status === OrderStatus.COMPLETED) {
      order.completedAt = new Date();
    }

    // Release reservations if moving from active to inactive status without success
    if (
      (status === OrderStatus.CANCELLED || status === OrderStatus.FAILED) &&
      (previousStatus === OrderStatus.PENDING ||
        previousStatus === OrderStatus.PROCESSING)
    ) {
      for (const item of order.items) {
        await this.ticketsService.decrementReservedCount(
          item.ticketTypeId,
          item.quantity,
        );
      }
    }

    return this.orderRepository.save(order);
  }

  async completeOrder(id: string): Promise<Order> {
    const order = await this.findOne(id);

    if (order.status === OrderStatus.COMPLETED) {
      return order;
    }

    // 1. Update status
    await this.updateStatus(id, OrderStatus.COMPLETED);

    // 2. Generate tickets and finalize sales
    for (const item of order.items) {
      await this.ticketsService.finalizeSale(item.ticketTypeId, item.quantity);
      await this.ticketsService.generateTickets(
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
    }

    return this.findOne(id);
  }

  async cancelOrder(id: string, userId: string): Promise<Order> {
    const order = await this.findOne(id);

    if (order.userId !== userId) {
      throw new BadRequestException("You cannot cancel this order");
    }

    if (
      order.status !== OrderStatus.PENDING &&
      order.status !== OrderStatus.PROCESSING
    ) {
      throw new BadRequestException(
        "Only pending or processing orders can be cancelled",
      );
    }

    return this.updateStatus(id, OrderStatus.CANCELLED);
  }

  async getOrdersByEvent(eventId: string): Promise<Order[]> {
    return this.orderRepository.find({
      where: { eventId, status: OrderStatus.COMPLETED },
      relations: ["user", "items", "items.ticketType"],
      order: { createdAt: "DESC" },
    });
  }

  async getEventRevenue(
    eventId: string,
  ): Promise<{ total: number; count: number }> {
    const result = await this.orderRepository
      .createQueryBuilder("order")
      .select("SUM(order.totalAmount)", "total")
      .addSelect("COUNT(order.id)", "count")
      .where("order.eventId = :eventId", { eventId })
      .andWhere("order.status = :status", { status: OrderStatus.COMPLETED })
      .getRawOne();

    return {
      total: parseFloat(result.total) || 0,
      count: parseInt(result.count) || 0,
    };
  }
}

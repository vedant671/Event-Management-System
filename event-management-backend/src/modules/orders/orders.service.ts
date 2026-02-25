import {
    Injectable,
    NotFoundException,
    BadRequestException,
    Inject,
    forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

import { Order, OrderStatus } from '../../database/entities/order.entity';
import { OrderItem } from '../../database/entities/order-item.entity';
import { TicketsService } from '../tickets/tickets.service';
import { CreateOrderDto, OrderItemDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
    constructor(
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,
        @InjectRepository(OrderItem)
        private readonly orderItemRepository: Repository<OrderItem>,
        @Inject(forwardRef(() => TicketsService))
        private readonly ticketsService: TicketsService,
    ) { }

    async create(createOrderDto: CreateOrderDto, userId: string): Promise<Order> {
        const { eventId, items, promoCode, billingName, billingEmail, billingPhone, billingAddress } = createOrderDto;

        // Validate and calculate pricing
        let subtotal = 0;
        const orderItems: OrderItem[] = [];

        for (const item of items) {
            const ticketType = await this.ticketsService.getTicketType(item.ticketTypeId);

            // Check availability
            if (ticketType.availableCapacity < item.quantity) {
                throw new BadRequestException(`Not enough tickets available for ${ticketType.name}`);
            }

            // Check min/max per order
            if (item.quantity < ticketType.minPerOrder) {
                throw new BadRequestException(`Minimum ${ticketType.minPerOrder} tickets required for ${ticketType.name}`);
            }
            if (item.quantity > ticketType.maxPerOrder) {
                throw new BadRequestException(`Maximum ${ticketType.maxPerOrder} tickets allowed for ${ticketType.name}`);
            }

            // Reserve tickets
            await this.ticketsService.incrementReservedCount(ticketType.id, item.quantity);

            const unitPrice = ticketType.currentPrice;
            const totalPrice = unitPrice * item.quantity;
            subtotal += totalPrice;

            const orderItem = this.orderItemRepository.create({
                id: uuidv4(),
                ticketTypeId: item.ticketTypeId,
                quantity: item.quantity,
                unitPrice,
                totalPrice,
            });

            orderItems.push(orderItem);
        }

        // Apply promo code if provided
        let discountAmount = 0;
        let promoCodeId: string | undefined;

        if (promoCode) {
            const validPromoCode = await this.ticketsService.validatePromoCode(eventId, promoCode);
            discountAmount = this.ticketsService.calculateDiscount(validPromoCode, subtotal);
            promoCodeId = validPromoCode.id;
        }

        // Calculate totals
        const taxAmount = 0; // Can be calculated based on location
        const feeAmount = subtotal * 0.029 + 0.30; // Example: Stripe-like fees
        const totalAmount = subtotal - discountAmount + taxAmount + feeAmount;

        // Create order
        const order = this.orderRepository.create({
            id: uuidv4(),
            orderNumber: `ORD-${Date.now().toString(36).toUpperCase()}`,
            userId,
            eventId,
            subtotal,
            discountAmount,
            taxAmount,
            feeAmount,
            totalAmount,
            promoCodeId,
            status: OrderStatus.PENDING,
            billingName,
            billingEmail,
            billingPhone,
            billingAddress,
            expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes expiry
        });

        // Save order first
        const savedOrder = await this.orderRepository.save(order);

        // Link items to order and save
        for (const item of orderItems) {
            item.orderId = savedOrder.id;
        }
        await this.orderItemRepository.save(orderItems);

        // Reload with relations
        return this.findOne(savedOrder.id);
    }

    async findOne(id: string): Promise<Order> {
        const order = await this.orderRepository.findOne({
            where: { id },
            relations: ['items', 'items.ticketType', 'user', 'event', 'payments', 'tickets'],
        });

        if (!order) {
            throw new NotFoundException('Order not found');
        }

        return order;
    }

    async findByOrderNumber(orderNumber: string): Promise<Order> {
        const order = await this.orderRepository.findOne({
            where: { orderNumber },
            relations: ['items', 'items.ticketType', 'event', 'tickets'],
        });

        if (!order) {
            throw new NotFoundException('Order not found');
        }

        return order;
    }

    async findByUser(userId: string): Promise<Order[]> {
        return this.orderRepository.find({
            where: { userId },
            relations: ['event', 'items', 'items.ticketType'],
            order: { createdAt: 'DESC' },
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
            (previousStatus === OrderStatus.PENDING || previousStatus === OrderStatus.PROCESSING)
        ) {
            for (const item of order.items) {
                await this.ticketsService.decrementReservedCount(item.ticketTypeId, item.quantity);
            }
        }

        return this.orderRepository.save(order);
    }

    async cancelOrder(id: string, userId: string): Promise<Order> {
        const order = await this.findOne(id);

        if (order.userId !== userId) {
            throw new BadRequestException('You cannot cancel this order');
        }

        if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.PROCESSING) {
            throw new BadRequestException('Only pending or processing orders can be cancelled');
        }

        return this.updateStatus(id, OrderStatus.CANCELLED);
    }

    async getOrdersByEvent(eventId: string): Promise<Order[]> {
        return this.orderRepository.find({
            where: { eventId, status: OrderStatus.COMPLETED },
            relations: ['user', 'items', 'items.ticketType'],
            order: { createdAt: 'DESC' },
        });
    }

    async getEventRevenue(eventId: string): Promise<{ total: number; count: number }> {
        const result = await this.orderRepository
            .createQueryBuilder('order')
            .select('SUM(order.totalAmount)', 'total')
            .addSelect('COUNT(order.id)', 'count')
            .where('order.eventId = :eventId', { eventId })
            .andWhere('order.status = :status', { status: OrderStatus.COMPLETED })
            .getRawOne();

        return {
            total: parseFloat(result.total) || 0,
            count: parseInt(result.count) || 0,
        };
    }
}

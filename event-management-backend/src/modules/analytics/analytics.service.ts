import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event, EventStatus } from '../../database/entities/event.entity';
import { Order, OrderStatus } from '../../database/entities/order.entity';
import { Ticket, TicketStatus } from '../../database/entities/ticket.entity';
import { Checkin, ScanResult } from '../../database/entities/checkin.entity';
import { User } from '../../database/entities/user.entity';

@Injectable()
export class AnalyticsService {
    constructor(
        @InjectRepository(Event)
        private readonly eventRepository: Repository<Event>,
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,
        @InjectRepository(Ticket)
        private readonly ticketRepository: Repository<Ticket>,
        @InjectRepository(Checkin)
        private readonly checkinRepository: Repository<Checkin>,
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    async getPlatformStats(): Promise<any> {
        const [totalUsers, totalEvents, totalOrders, totalRevenue] = await Promise.all([
            this.userRepository.count(),
            this.eventRepository.count(),
            this.orderRepository.count({ where: { status: OrderStatus.COMPLETED } }),
            this.orderRepository
                .createQueryBuilder('order')
                .select('SUM(order.totalAmount)', 'total')
                .where('order.status = :status', { status: OrderStatus.COMPLETED })
                .getRawOne(),
        ]);

        return {
            totalUsers,
            totalEvents,
            totalOrders,
            totalRevenue: parseFloat(totalRevenue?.total) || 0,
        };
    }

    async getEventAnalytics(eventId: string): Promise<any> {
        const [ticketsSold, revenue, checkIns, ticketTypeBreakdown, salesOverTime] = await Promise.all([
            this.ticketRepository.count({ where: { eventId } }),
            this.orderRepository
                .createQueryBuilder('order')
                .select('SUM(order.totalAmount)', 'total')
                .where('order.eventId = :eventId', { eventId })
                .andWhere('order.status = :status', { status: OrderStatus.COMPLETED })
                .getRawOne(),
            this.checkinRepository.count({
                where: { eventId, scanResult: ScanResult.SUCCESS },
            }),
            this.ticketRepository
                .createQueryBuilder('ticket')
                .leftJoin('ticket.ticketType', 'ticketType')
                .select('ticketType.name', 'ticketType')
                .addSelect('COUNT(*)', 'count')
                .where('ticket.eventId = :eventId', { eventId })
                .groupBy('ticketType.id')
                .getRawMany(),
            this.orderRepository
                .createQueryBuilder('order')
                .select("DATE_FORMAT(order.createdAt, '%Y-%m-%d')", 'date')
                .addSelect('COUNT(*)', 'orders')
                .addSelect('SUM(order.totalAmount)', 'revenue')
                .where('order.eventId = :eventId', { eventId })
                .andWhere('order.status = :status', { status: OrderStatus.COMPLETED })
                .groupBy('date')
                .orderBy('date', 'ASC')
                .getRawMany(),
        ]);

        return {
            ticketsSold,
            revenue: parseFloat(revenue?.total) || 0,
            checkIns,
            checkInRate: ticketsSold > 0 ? ((checkIns / ticketsSold) * 100).toFixed(1) : 0,
            ticketTypeBreakdown,
            salesOverTime,
        };
    }

    async getOrganizerAnalytics(organizerId: string): Promise<any> {
        const events = await this.eventRepository.find({
            where: { organizerId },
            select: ['id', 'title', 'startDate', 'status'],
        });

        const eventIds = events.map((e) => e.id);

        if (eventIds.length === 0) {
            return { events: [], totalRevenue: 0, totalTickets: 0, totalCheckIns: 0 };
        }

        const [totalRevenue, totalTickets, totalCheckIns] = await Promise.all([
            this.orderRepository
                .createQueryBuilder('order')
                .select('SUM(order.totalAmount)', 'total')
                .where('order.eventId IN (:...eventIds)', { eventIds })
                .andWhere('order.status = :status', { status: OrderStatus.COMPLETED })
                .getRawOne(),
            this.ticketRepository
                .createQueryBuilder('ticket')
                .where('ticket.eventId IN (:...eventIds)', { eventIds })
                .getCount(),
            this.checkinRepository
                .createQueryBuilder('checkin')
                .where('checkin.eventId IN (:...eventIds)', { eventIds })
                .andWhere('checkin.scanResult = :result', { result: ScanResult.SUCCESS })
                .getCount(),
        ]);

        return {
            totalEvents: events.length,
            totalRevenue: parseFloat(totalRevenue?.total) || 0,
            totalTickets,
            totalCheckIns,
            events: events.slice(0, 10),
        };
    }
}

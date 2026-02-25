import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

import { Checkin, ScanType, ScanResult } from '../../database/entities/checkin.entity';
import { Ticket, TicketStatus } from '../../database/entities/ticket.entity';
import { Event, EventStatus } from '../../database/entities/event.entity';
import { ScanTicketDto } from './dto/scan-ticket.dto';

@Injectable()
export class CheckinService {
    constructor(
        @InjectRepository(Checkin)
        private readonly checkinRepository: Repository<Checkin>,
        @InjectRepository(Ticket)
        private readonly ticketRepository: Repository<Ticket>,
        @InjectRepository(Event)
        private readonly eventRepository: Repository<Event>,
    ) { }

    async scanTicket(
        dto: ScanTicketDto,
        scannedBy: string,
        ipAddress?: string,
    ): Promise<{ success: boolean; message: string; ticket?: Ticket; checkin?: Checkin }> {
        const { qrCode, eventId, scanType, scanLocation, deviceInfo } = dto;

        // Find ticket
        const ticket = await this.ticketRepository.findOne({
            where: { qrCode },
            relations: ['event', 'ticketType', 'holder'],
        });

        if (!ticket) {
            const checkin = await this.logCheckin(
                null!,
                eventId,
                scannedBy,
                scanType || ScanType.ENTRY,
                ScanResult.INVALID,
                scanLocation,
                deviceInfo,
                ipAddress,
                'Ticket not found',
            );
            return {
                success: false,
                message: 'Invalid ticket - QR code not found',
                checkin,
            };
        }

        // Verify event matches
        if (ticket.eventId !== eventId) {
            const checkin = await this.logCheckin(
                ticket.id,
                eventId,
                scannedBy,
                scanType || ScanType.ENTRY,
                ScanResult.INVALID,
                scanLocation,
                deviceInfo,
                ipAddress,
                'Ticket is for a different event',
            );
            return {
                success: false,
                message: 'This ticket is for a different event',
                ticket,
                checkin,
            };
        }

        // Check ticket status
        if (ticket.status === TicketStatus.CANCELLED) {
            const checkin = await this.logCheckin(
                ticket.id,
                eventId,
                scannedBy,
                scanType || ScanType.ENTRY,
                ScanResult.CANCELLED,
                scanLocation,
                deviceInfo,
                ipAddress,
            );
            return {
                success: false,
                message: 'This ticket has been cancelled',
                ticket,
                checkin,
            };
        }

        if (ticket.status === TicketStatus.USED) {
            const checkin = await this.logCheckin(
                ticket.id,
                eventId,
                scannedBy,
                scanType || ScanType.ENTRY,
                ScanResult.ALREADY_USED,
                scanLocation,
                deviceInfo,
                ipAddress,
            );
            return {
                success: false,
                message: `Ticket already used at ${ticket.checkedInAt?.toLocaleString()}`,
                ticket,
                checkin,
            };
        }

        // Check event date
        const now = new Date();
        if (ticket.event.endDate < now) {
            const checkin = await this.logCheckin(
                ticket.id,
                eventId,
                scannedBy,
                scanType || ScanType.ENTRY,
                ScanResult.EXPIRED,
                scanLocation,
                deviceInfo,
                ipAddress,
            );
            return {
                success: false,
                message: 'This event has ended',
                ticket,
                checkin,
            };
        }

        // Successful check-in
        ticket.status = TicketStatus.USED;
        ticket.checkedInAt = now;
        ticket.checkedInBy = scannedBy;
        await this.ticketRepository.save(ticket);

        // Update event attendee count
        await this.eventRepository.increment({ id: eventId }, 'currentAttendees', 1);

        const checkin = await this.logCheckin(
            ticket.id,
            eventId,
            scannedBy,
            scanType || ScanType.ENTRY,
            ScanResult.SUCCESS,
            scanLocation,
            deviceInfo,
            ipAddress,
        );

        return {
            success: true,
            message: `Welcome, ${ticket.holderName || 'Guest'}!`,
            ticket,
            checkin,
        };
    }

    private async logCheckin(
        ticketId: string,
        eventId: string,
        scannedBy: string,
        scanType: ScanType,
        scanResult: ScanResult,
        scanLocation?: string,
        deviceInfo?: string,
        ipAddress?: string,
        notes?: string,
    ): Promise<Checkin> {
        const checkin = this.checkinRepository.create({
            id: uuidv4(),
            ticketId,
            eventId,
            scannedBy,
            scanType,
            scanResult,
            scanLocation,
            deviceInfo,
            ipAddress,
            notes,
        });

        return this.checkinRepository.save(checkin);
    }

    async getCheckinsByEvent(eventId: string): Promise<Checkin[]> {
        return this.checkinRepository.find({
            where: { eventId },
            relations: ['ticket', 'ticket.ticketType', 'scanner'],
            order: { scannedAt: 'DESC' },
        });
    }

    async getCheckinStats(eventId: string): Promise<{
        totalCheckedIn: number;
        totalTickets: number;
        checkinsPerHour: { hour: string; count: number }[];
        ticketTypeBreakdown: { type: string; checkedIn: number; total: number }[];
    }> {
        // Total checked in
        const totalCheckedIn = await this.checkinRepository.count({
            where: { eventId, scanResult: ScanResult.SUCCESS },
        });

        // Total tickets for event
        const totalTickets = await this.ticketRepository.count({
            where: { eventId, status: TicketStatus.ACTIVE },
        });

        // Check-ins per hour (last 24 hours)
        const checkinsPerHour = await this.checkinRepository
            .createQueryBuilder('checkin')
            .select("DATE_FORMAT(checkin.scannedAt, '%Y-%m-%d %H:00')", 'hour')
            .addSelect('COUNT(*)', 'count')
            .where('checkin.eventId = :eventId', { eventId })
            .andWhere('checkin.scanResult = :result', { result: ScanResult.SUCCESS })
            .andWhere('checkin.scannedAt >= DATE_SUB(NOW(), INTERVAL 24 HOUR)')
            .groupBy('hour')
            .orderBy('hour', 'ASC')
            .getRawMany();

        // Ticket type breakdown
        const ticketTypeBreakdown = await this.ticketRepository
            .createQueryBuilder('ticket')
            .leftJoin('ticket.ticketType', 'ticketType')
            .select('ticketType.name', 'type')
            .addSelect('SUM(CASE WHEN ticket.status = :used THEN 1 ELSE 0 END)', 'checkedIn')
            .addSelect('COUNT(*)', 'total')
            .where('ticket.eventId = :eventId', { eventId, used: TicketStatus.USED })
            .groupBy('ticketType.id')
            .getRawMany();

        return {
            totalCheckedIn,
            totalTickets,
            checkinsPerHour,
            ticketTypeBreakdown,
        };
    }
}

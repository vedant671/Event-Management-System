import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket, TicketStatus } from '../../database/entities/ticket.entity';
import { Event } from '../../database/entities/event.entity';

@Injectable()
export class ScanService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepo: Repository<Ticket>,
    @InjectRepository(Event)
    private readonly eventRepo: Repository<Event>
  ) {}

  async verifyTicket(bookingId: string, user: any) {
    if (!user.role) {
      user.role = 'user';
    }

    if (user.role !== 'organizer') {
      throw new UnauthorizedException('Unauthorized access');
    }

    // Try finding by QR code, ticketNumber, or DB id (incase the frontend sends either)
    const ticket = await this.ticketRepo.findOne({
      where: [
        { id: bookingId },
        { ticketNumber: bookingId },
        { qrCode: bookingId }
      ],
      relations: ['event']
    });

    if (!ticket) {
      return { status: 'error', message: 'Invalid ticket' };
    }

    if (ticket.event.organizerId !== user.id) {
      return { status: 'error', message: 'Unauthorized' };
    }

    if (ticket.status === TicketStatus.USED) {
      return { status: 'error', message: 'Already used' };
    }

    // Valid case
    ticket.status = TicketStatus.USED;
    ticket.checkedInAt = new Date();
    ticket.checkedInBy = user.id;
    await this.ticketRepo.save(ticket);

    return { status: 'success', message: 'Entry allowed' };
  }
}

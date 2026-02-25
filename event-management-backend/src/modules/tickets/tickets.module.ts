import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketsController } from './tickets.controller';
import { TicketsService } from './tickets.service';
import { TicketType } from '../../database/entities/ticket-type.entity';
import { Ticket } from '../../database/entities/ticket.entity';
import { PromoCode } from '../../database/entities/promo-code.entity';

@Module({
    imports: [TypeOrmModule.forFeature([TicketType, Ticket, PromoCode])],
    controllers: [TicketsController],
    providers: [TicketsService],
    exports: [TicketsService],
})
export class TicketsModule { }

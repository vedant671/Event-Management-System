import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinController } from './checkin.controller';
import { CheckinService } from './checkin.service';
import { Checkin } from '../../database/entities/checkin.entity';
import { Ticket } from '../../database/entities/ticket.entity';
import { Event } from '../../database/entities/event.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Checkin, Ticket, Event])],
    controllers: [CheckinController],
    providers: [CheckinService],
    exports: [CheckinService],
})
export class CheckinModule { }

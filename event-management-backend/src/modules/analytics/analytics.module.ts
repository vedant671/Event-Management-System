import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { Event } from '../../database/entities/event.entity';
import { Order } from '../../database/entities/order.entity';
import { Ticket } from '../../database/entities/ticket.entity';
import { Checkin } from '../../database/entities/checkin.entity';
import { User } from '../../database/entities/user.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Event, Order, Ticket, Checkin, User])],
    controllers: [AnalyticsController],
    providers: [AnalyticsService],
    exports: [AnalyticsService],
})
export class AnalyticsModule { }

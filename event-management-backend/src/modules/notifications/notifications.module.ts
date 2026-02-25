import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { NotificationsService } from './notifications.service';
import { Notification } from '../../database/entities/notification.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Notification]), ConfigModule],
    providers: [NotificationsService],
    exports: [NotificationsService],
})
export class NotificationsModule { }

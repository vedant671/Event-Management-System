import { Module, forwardRef } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { EventsModule } from '../events/events.module';
import { UsersModule } from '../users/users.module';
import { AnalyticsModule } from '../analytics/analytics.module';

@Module({
    imports: [
        forwardRef(() => EventsModule),
        forwardRef(() => UsersModule),
        forwardRef(() => AnalyticsModule),
    ],
    controllers: [AdminController],
})
export class AdminModule { }

import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { APP_GUARD } from "@nestjs/core";

// Modules
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { EventsModule } from "./modules/events/events.module";
import { TicketsModule } from "./modules/tickets/tickets.module";
import { OrdersModule } from "./modules/orders/orders.module";
import { PaymentsModule } from "./modules/payments/payments.module";
import { CheckinModule } from "./modules/checkin/checkin.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { FeedbackModule } from "./modules/feedback/feedback.module";
import { AnalyticsModule } from "./modules/analytics/analytics.module";
import { AdminModule } from "./modules/admin/admin.module";
import { BookingsModule } from "./modules/bookings/bookings.module";
import { ScanModule } from "./modules/scan/scan.module";
import { JwtAuthGuard } from "./modules/auth/guards/jwt-auth.guard";

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env.local", ".env"],
    }),

    // Database (MySQL)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const dbType = configService.get("DB_TYPE", "mysql");
        const commonConfig = {
          type: dbType,
          database: configService.get("DB_DATABASE", "event_management"),
          entities: [__dirname + "/database/entities/*.entity{.ts,.js}"],
          synchronize: configService.get("NODE_ENV") === "development",
          logging: configService.get("NODE_ENV") === "development",
        };

        if (dbType === "mysql") {
          return {
            ...commonConfig,
            host: configService.get("DB_HOST", "localhost"),
            port: configService.get("DB_PORT", 3306),
            username: configService.get("DB_USERNAME", "root"),
            password: configService.get("DB_PASSWORD", ""),
            charset: "utf8mb4",
          };
        }

        return commonConfig;
      },
      inject: [ConfigService],
    }),

    // Feature Modules
    AuthModule,
    UsersModule,
    EventsModule,
    TicketsModule,
    OrdersModule,
    PaymentsModule,
    CheckinModule,
    NotificationsModule,
    FeedbackModule,
    AnalyticsModule,
    AdminModule,
    BookingsModule,
    ScanModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}

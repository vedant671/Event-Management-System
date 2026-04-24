import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { EventsController } from "./events.controller";
import { EventsService } from "./events.service";
import { Event } from "../../database/entities/event.entity";
import { EventCategory } from "../../database/entities/event-category.entity";

import { User } from "../../database/entities/user.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Event, EventCategory, User])],
  controllers: [EventsController],
  providers: [EventsService],
  exports: [EventsService],
})
export class EventsModule {}

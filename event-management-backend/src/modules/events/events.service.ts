import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { v4 as uuidv4 } from "uuid";

import { Event, EventStatus } from "../../database/entities/event.entity";
import { EventCategory } from "../../database/entities/event-category.entity";
import { TicketType } from "../../database/entities/ticket-type.entity";
import { Ticket } from "../../database/entities/ticket.entity";
import { User } from "../../database/entities/user.entity";
import { Checkin, ScanResult } from "../../database/entities/checkin.entity";
import { CreateEventDto } from "./dto/create-event.dto";
import { UpdateEventDto } from "./dto/update-event.dto";
import { QueryEventsDto } from "./dto/query-events.dto";

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    @InjectRepository(EventCategory)
    private readonly categoryRepository: Repository<EventCategory>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(
    createEventDto: CreateEventDto,
    organizerId: string,
  ): Promise<Event> {
    const slug = this.generateSlug(createEventDto.title);

    // Check if slug already exists
    const existingEvent = await this.eventRepository.findOne({
      where: { slug },
    });
    if (existingEvent) {
      throw new BadRequestException("An event with this title already exists");
    }

    const {
      category,
      location,
      imageUrl,
      ...dto
    } = createEventDto;

    const event = this.eventRepository.create({
      id: uuidv4(),
      ...dto,
      venueName: createEventDto.venueName || location,
      bannerUrl: createEventDto.bannerUrl || imageUrl,
      organizerId,
      slug,
      status: EventStatus.PUBLISHED,
      publishedAt: new Date(),
    });

    const savedEvent = await this.eventRepository.save(event);

    // Auto-upgrade user to organizer role
    const user = await this.userRepository.findOne({ where: { id: organizerId } });
    if (user && (!user.role || user.role !== "organizer")) {
      user.role = "organizer";
      await this.userRepository.save(user);
    }

    return savedEvent;
  }

  async findAll(
    query: QueryEventsDto,
  ): Promise<{ events: Event[]; total: number; page: number; limit: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      category,
      status,
      startDate,
      endDate,
      isFeatured,
    } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.eventRepository
      .createQueryBuilder("event")
      .leftJoinAndSelect("event.organizer", "organizer")
      .leftJoinAndSelect("event.category", "category")
      .leftJoinAndSelect("event.ticketTypes", "ticketTypes");

    // Apply filters
    if (search) {
      queryBuilder.andWhere(
        "(event.title LIKE :search OR event.description LIKE :search OR event.venueCity LIKE :search)",
        { search: `%${search}%` },
      );
    }

    if (category) {
      queryBuilder.andWhere("category.slug = :category", { category });
    }

    if (status) {
      queryBuilder.andWhere("event.status = :status", { status });
    } else {
      // Public browse: only show published events
      queryBuilder.andWhere("event.status = :status", {
        status: EventStatus.PUBLISHED,
      });
    }

    if (startDate) {
      queryBuilder.andWhere("event.startDate >= :startDate", { startDate });
    }

    if (endDate) {
      queryBuilder.andWhere("event.endDate <= :endDate", { endDate });
    }

    if (isFeatured !== undefined) {
      queryBuilder.andWhere("event.isFeatured = :isFeatured", { isFeatured });
    }

    // Order by start date
    queryBuilder.orderBy("event.startDate", "ASC");

    // Pagination
    queryBuilder.skip(skip).take(limit);

    const [events, total] = await queryBuilder.getManyAndCount();

    return {
      events,
      total,
      page,
      limit,
    };
  }

  async findOne(id: string): Promise<Event> {
    const event = await this.eventRepository.findOne({
      where: { id },
      relations: ["organizer", "category", "ticketTypes"],
    });

    if (!event) {
      throw new NotFoundException("Event not found");
    }

    return event;
  }

  async findBySlug(slug: string): Promise<Event> {
    const event = await this.eventRepository.findOne({
      where: { slug },
      relations: ["organizer", "category", "ticketTypes"],
    });

    if (!event) {
      throw new NotFoundException("Event not found");
    }

    return event;
  }

  async update(
    id: string,
    updateEventDto: UpdateEventDto,
    userId: string,
    isAdmin: boolean = false,
  ): Promise<Event> {
    const event = await this.findOne(id);

    if (!isAdmin && event.organizerId !== userId) {
      throw new ForbiddenException(
        "You do not have permission to update this event",
      );
    }

    // Update slug if title changed
    let slug = updateEventDto.slug;
    if (updateEventDto.title && updateEventDto.title !== event.title) {
      const newSlug = this.generateSlug(updateEventDto.title);
      const existingEvent = await this.eventRepository.findOne({
        where: { slug: newSlug },
      });
      if (existingEvent && existingEvent.id !== id) {
        throw new BadRequestException(
          "An event with this title already exists",
        );
      }
      slug = newSlug;
    }

    // Create update object, safely handling slug
    const updateData = { ...updateEventDto };
    if (slug) {
      updateData.slug = slug;
    }

    Object.assign(event, updateData);
    return this.eventRepository.save(event);
  }

  async remove(
    id: string,
    userId: string,
    isAdmin: boolean = false,
  ): Promise<void> {
    const event = await this.findOne(id);

    if (!isAdmin && event.organizerId !== userId) {
      throw new ForbiddenException(
        "You do not have permission to delete this event",
      );
    }

    await this.eventRepository.remove(event);
  }

  async submitForApproval(id: string, userId: string): Promise<Event> {
    const event = await this.findOne(id);

    if (event.organizerId !== userId) {
      throw new ForbiddenException(
        "You do not have permission to submit this event",
      );
    }

    if (event.status !== EventStatus.DRAFT) {
      throw new BadRequestException(
        "Only draft events can be submitted for approval",
      );
    }

    event.status = EventStatus.PENDING_APPROVAL;
    return this.eventRepository.save(event);
  }

  async approve(id: string, adminId: string, notes?: string): Promise<Event> {
    const event = await this.findOne(id);

    if (event.status !== EventStatus.PENDING_APPROVAL) {
      throw new BadRequestException("Only pending events can be approved");
    }

    event.status = EventStatus.APPROVED;
    event.approvedBy = adminId;
    event.approvedAt = new Date();
    event.approvalNotes = notes ?? null;

    return this.eventRepository.save(event);
  }

  async reject(id: string, adminId: string, notes: string): Promise<Event> {
    const event = await this.findOne(id);

    if (event.status !== EventStatus.PENDING_APPROVAL) {
      throw new BadRequestException("Only pending events can be rejected");
    }

    event.status = EventStatus.DRAFT;
    event.approvalNotes = notes;

    return this.eventRepository.save(event);
  }

  async publish(
    id: string,
    userId: string,
    isAdmin: boolean = false,
  ): Promise<Event> {
    const event = await this.findOne(id);

    if (!isAdmin && event.organizerId !== userId) {
      throw new ForbiddenException(
        "You do not have permission to publish this event",
      );
    }

    if (
      event.status !== EventStatus.APPROVED &&
      event.status !== EventStatus.DRAFT
    ) {
      throw new BadRequestException(
        "Only approved or draft events can be published",
      );
    }

    event.status = EventStatus.PUBLISHED;
    event.publishedAt = new Date();

    return this.eventRepository.save(event);
  }

  async cancel(
    id: string,
    userId: string,
    reason: string,
    isAdmin: boolean = false,
  ): Promise<Event> {
    const event = await this.findOne(id);

    if (!isAdmin && event.organizerId !== userId) {
      throw new ForbiddenException(
        "You do not have permission to cancel this event",
      );
    }

    event.status = EventStatus.CANCELLED;
    event.cancelledAt = new Date();
    event.cancellationReason = reason;

    return this.eventRepository.save(event);
  }

  async findByOrganizer(organizerId: string): Promise<Event[]> {
    return this.eventRepository.find({
      where: { organizerId },
      relations: ["category", "ticketTypes"],
      order: { createdAt: "DESC" },
    });
  }

  async getCategories(): Promise<EventCategory[]> {
    return this.categoryRepository.find({
      where: { isActive: true },
      order: { name: "ASC" },
    });
  }

  async getPendingEvents(): Promise<Event[]> {
    return this.eventRepository.find({
      where: { status: EventStatus.PENDING_APPROVAL },
      relations: ["organizer", "category"],
      order: { createdAt: "ASC" },
    });
  }

  async getEventStats(eventId: string) {
    const event = await this.findOne(eventId);
    const totalTickets = await this.eventRepository.manager.count(Ticket, {
      where: { eventId },
    });
    const checkedInCount = await this.eventRepository.manager.count(Checkin, {
      where: { eventId, scanResult: ScanResult.SUCCESS },
    });

    return {
      currentAttendees: event.currentAttendees,
      maxAttendees: event.maxAttendees,
      totalTickets,
      checkedIn: checkedInCount,
      earnings: event.organizerEarnings,
    };
  }

  async seedDemoEvents(organizerId: string): Promise<void> {
    const demoEvents = [
      {
        title: "React Basics Workshop",
        description: "Learn the core concepts of React, including components, props, and state in this hands-on workshop.",
        startDate: new Date(Date.now() + 86400000 * 5),
        endDate: new Date(Date.now() + 86400000 * 5 + 3600000 * 3),
        venueName: "Virtual Lab",
        venueCity: "Online",
        isDemo: true,
        isFree: true,
        price: 0,
      },
      {
        title: "Startup Networking Meetup",
        description: "Connect with entrepreneurs, investors, and developers in your local startup ecosystem.",
        startDate: new Date(Date.now() + 86400000 * 10),
        endDate: new Date(Date.now() + 86400000 * 10 + 3600000 * 4),
        venueName: "Innovation Hub",
        venueCity: "Bangalore",
        isDemo: true,
        isFree: true,
        price: 0,
      },
      {
        title: "Open Mic Night",
        description: "A fun evening of music, poetry, and comedy. Everyone is welcome to perform!",
        startDate: new Date(Date.now() + 86400000 * 3),
        endDate: new Date(Date.now() + 86400000 * 3 + 3600000 * 4),
        venueName: "The Coffee House",
        venueCity: "Mumbai",
        isDemo: true,
        isFree: true,
        price: 0,
      },
      {
        title: "Advanced Web Development Bootcamp",
        description: "Master Full Stack development with Next.js, Node.js, and advanced system design principles.",
        startDate: new Date(Date.now() + 86400000 * 30),
        endDate: new Date(Date.now() + 86400000 * 30 + 3600000 * 8),
        venueName: "Tech Park Auditorium",
        venueCity: "Pune",
        isDemo: true,
        isFree: false,
        price: 499,
      },
      {
        title: "Music Concert 2026",
        description: "Experience the biggest musical event of the year featuring top artists and live bands.",
        startDate: new Date(Date.now() + 86400000 * 15),
        endDate: new Date(Date.now() + 86400000 * 15 + 3600000 * 6),
        venueName: "Grand Arena",
        venueCity: "Delhi",
        isDemo: true,
        isFree: false,
        price: 999,
      },
      {
        title: "Business Growth Seminar",
        description: "Insights and strategies from industry leaders on how to scale your business effectively.",
        startDate: new Date(Date.now() + 86400000 * 20),
        endDate: new Date(Date.now() + 86400000 * 20 + 3600000 * 5),
        venueName: "Convention Center",
        venueCity: "Hyderabad",
        isDemo: true,
        isFree: false,
        price: 299,
      },
    ];

    for (const data of demoEvents) {
      const slug = this.generateSlug(data.title);
      const exists = await this.eventRepository.findOne({
        where: { title: data.title },
      });
      if (!exists) {
        const event = this.eventRepository.create({
          id: uuidv4(),
          title: data.title,
          description: data.description,
          startDate: data.startDate,
          endDate: data.endDate,
          venueName: data.venueName,
          venueCity: data.venueCity,
          organizerId,
          slug,
          status: EventStatus.PUBLISHED,
          isFree: data.isFree,
          isDemo: true,
          publishedAt: new Date(),
        });
        const savedEvent = await this.eventRepository.save(event);

        // Create Default Ticket Type
        const ticketType = this.eventRepository.manager.create(TicketType, {
          id: uuidv4(),
          eventId: savedEvent.id,
          name: data.isFree ? "Free Entry" : "General Admission",
          price: data.price,
          capacity: 100,
          currency: "INR",
        });
        await this.eventRepository.manager.save(ticketType);
      }
    }
  }

  private generateSlug(title: string): string {
    return (
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") +
      "-" +
      Date.now().toString(36)
    );
  }
}

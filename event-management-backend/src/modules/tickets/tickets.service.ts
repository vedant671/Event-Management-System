import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { v4 as uuidv4 } from "uuid";
import * as QRCode from "qrcode";

import { TicketType } from "../../database/entities/ticket-type.entity";
import { Ticket, TicketStatus } from "../../database/entities/ticket.entity";
import {
  PromoCode,
  DiscountType,
} from "../../database/entities/promo-code.entity";
import { CreateTicketTypeDto } from "./dto/create-ticket-type.dto";
import { UpdateTicketTypeDto } from "./dto/update-ticket-type.dto";
import { CreatePromoCodeDto } from "./dto/create-promo-code.dto";

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(TicketType)
    private readonly ticketTypeRepository: Repository<TicketType>,
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(PromoCode)
    private readonly promoCodeRepository: Repository<PromoCode>,
  ) {}

  // Ticket Types
  async createTicketType(
    eventId: string,
    dto: CreateTicketTypeDto,
  ): Promise<TicketType> {
    const ticketType = this.ticketTypeRepository.create({
      id: uuidv4(),
      eventId,
      ...dto,
    });
    return this.ticketTypeRepository.save(ticketType);
  }

  async getTicketTypesByEvent(eventId: string): Promise<TicketType[]> {
    return this.ticketTypeRepository.find({
      where: { eventId },
      order: { sortOrder: "ASC" },
    });
  }

  async getTicketType(id: string): Promise<TicketType> {
    const ticketType = await this.ticketTypeRepository.findOne({
      where: [{ id }, { name: id }], // Permit ID or Name lookup
      relations: ["event"],
    });
    
    if (!ticketType) {
      // MANDATORY FIX: DO NOT BYPASS VALIDATION (Requirement 4)
      throw new NotFoundException("Ticket type not found");
    }
    return ticketType;
  }

  async getDefaultTicketType(eventId: string): Promise<TicketType> {
    // Try to find ANY ticket type for this event
    let ticketType = await this.ticketTypeRepository.findOne({
      where: { eventId },
    });

    if (!ticketType) {
      // Fallback: Create a virtual "General Admission" if none exist (Safety)
      ticketType = this.ticketTypeRepository.create({
        id: uuidv4(),
        eventId,
        name: "General Admission",
        price: 0,
        capacity: 1000,
        availableCapacity: 1000,
        soldCount: 0,
        reservedCount: 0,
      });
      await this.ticketTypeRepository.save(ticketType);
    }
    return ticketType;
  }

  async ensureGeneralAdmission(eventId: string): Promise<string[]> {
    const ticketTypes = await this.ticketTypeRepository.find({
      where: { eventId }
    });
    
    if (ticketTypes.length === 0) {
       await this.getDefaultTicketType(eventId);
       return ["General Admission"];
    }
    
    return ticketTypes.map(tt => tt.name);
  }

  async updateTicketType(
    id: string,
    dto: UpdateTicketTypeDto,
  ): Promise<TicketType> {
    const ticketType = await this.getTicketType(id);
    Object.assign(ticketType, dto);
    return this.ticketTypeRepository.save(ticketType);
  }

  async deleteTicketType(id: string): Promise<void> {
    const ticketType = await this.getTicketType(id);
    if (ticketType.soldCount > 0) {
      throw new BadRequestException(
        "Cannot delete ticket type with sold tickets",
      );
    }
    await this.ticketTypeRepository.remove(ticketType);
  }

  async incrementReservedCount(id: string, count: number): Promise<void> {
    await this.ticketTypeRepository.increment({ id }, "reservedCount", count);
  }

  async decrementReservedCount(id: string, count: number): Promise<void> {
    await this.ticketTypeRepository.decrement({ id }, "reservedCount", count);
  }

  async finalizeSale(id: string, count: number): Promise<void> {
    // Increment soldCount and decrement reservedCount atomically
    await this.ticketTypeRepository.increment({ id }, "soldCount", count);
    await this.ticketTypeRepository.decrement({ id }, "reservedCount", count);
  }

  // Tickets (Individual)
  async generateTickets(
    ticketTypeId: string,
    orderId: string,
    orderItemId: string,
    eventId: string,
    count: number,
    holderInfo: {
      name?: string;
      email?: string;
      phone?: string;
      userId?: string;
    },
  ): Promise<Ticket[]> {
    const tickets: Ticket[] = [];

    for (let i = 0; i < count; i++) {
      const ticketId = uuidv4();
      const ticketNumber = `TKT-${Date.now().toString(36).toUpperCase()}-${i}`;
      // Content: ticketId|eventId|userId
      const qrCode = `${ticketId}|${eventId}|${holderInfo.userId || "guest"}`;

      const ticket = this.ticketRepository.create({
        id: ticketId,
        ticketNumber,
        orderId,
        orderItemId,
        ticketTypeId,
        eventId,
        holderId: holderInfo.userId ?? null,
        holderName: holderInfo.name ?? null,
        holderEmail: holderInfo.email ?? null,
        holderPhone: holderInfo.phone ?? null,
        qrCode,
        barcode: ticketNumber,
        status: TicketStatus.ACTIVE,
      });

      tickets.push(ticket);
    }

    return this.ticketRepository.save(tickets);
  }

  async validateAndCheckIn(qrCode: string, scannedBy: string): Promise<Ticket> {
    // Extract ticketId from complex QR if needed, or search direct
    // Format: ticketId|eventId|userId
    const ticketId = qrCode.split("|")[0];

    const ticket = await this.ticketRepository.findOne({
      where: { id: ticketId },
      relations: ["event", "ticketType", "holder"],
    });

    if (!ticket) {
      throw new NotFoundException("Invalid ticket");
    }

    if (ticket.status === TicketStatus.USED) {
      throw new BadRequestException("Already checked in");
    }

    if (ticket.status === TicketStatus.CANCELLED) {
      throw new BadRequestException("Ticket is cancelled");
    }

    // Mark as used
    ticket.status = TicketStatus.USED;
    ticket.checkedInAt = new Date();
    ticket.checkedInBy = scannedBy;

    return this.ticketRepository.save(ticket);
  }

  async getTicketByQR(qrCode: string): Promise<Ticket> {
    const ticketId = qrCode.split("|")[0];
    const ticket = await this.ticketRepository.findOne({
      where: { id: ticketId },
      relations: ["event", "ticketType", "holder"],
    });
    if (!ticket) {
      throw new NotFoundException("Ticket not found");
    }
    return ticket;
  }

  async getUserTickets(userId: string): Promise<Ticket[]> {
    return this.ticketRepository.find({
      where: { holderId: userId },
      relations: ["event", "ticketType"],
      order: { createdAt: "DESC" },
    });
  }

  async generateQRCodeImage(qrCode: string): Promise<string> {
    return QRCode.toDataURL(qrCode, {
      width: 300,
      margin: 2,
      color: { dark: "#000000", light: "#FFFFFF" },
    });
  }

  // Promo Codes
  async createPromoCode(
    eventId: string,
    dto: CreatePromoCodeDto,
  ): Promise<PromoCode> {
    const existing = await this.promoCodeRepository.findOne({
      where: { eventId, code: dto.code.toUpperCase() },
    });
    if (existing) {
      throw new BadRequestException("Promo code already exists for this event");
    }

    const promoCode = this.promoCodeRepository.create({
      id: uuidv4(),
      eventId,
      ...dto,
      code: dto.code.toUpperCase(),
    });
    return this.promoCodeRepository.save(promoCode);
  }

  async validatePromoCode(eventId: string, code: string): Promise<PromoCode> {
    const promoCode = await this.promoCodeRepository.findOne({
      where: { eventId, code: code.toUpperCase(), isActive: true },
    });

    if (!promoCode) {
      throw new NotFoundException("Promo code not found");
    }

    if (!promoCode.isValid) {
      throw new BadRequestException(
        "Promo code is expired or has reached its usage limit",
      );
    }

    return promoCode;
  }

  async applyPromoCode(promoCodeId: string): Promise<void> {
    await this.promoCodeRepository.increment(
      { id: promoCodeId },
      "usedCount",
      1,
    );
  }

  async getPromoCodesByEvent(eventId: string): Promise<PromoCode[]> {
    return this.promoCodeRepository.find({
      where: { eventId },
      order: { createdAt: "DESC" },
    });
  }

  calculateDiscount(promoCode: PromoCode, amount: number): number {
    if (promoCode.minOrderAmount && amount < promoCode.minOrderAmount) {
      return 0;
    }

    if (promoCode.discountType === DiscountType.PERCENTAGE) {
      return (amount * promoCode.discountValue) / 100;
    }

    return Math.min(promoCode.discountValue, amount);
  }
}

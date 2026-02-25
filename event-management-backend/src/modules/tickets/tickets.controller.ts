import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { TicketsService } from './tickets.service';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';
import { UpdateTicketTypeDto } from './dto/update-ticket-type.dto';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Tickets')
@Controller()
export class TicketsController {
    constructor(private readonly ticketsService: TicketsService) { }

    // Ticket Types
    @Get('events/:eventId/tickets')
    @ApiOperation({ summary: 'Get ticket types for an event' })
    async getTicketTypes(@Param('eventId') eventId: string) {
        return this.ticketsService.getTicketTypesByEvent(eventId);
    }

    @Post('events/:eventId/tickets')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create a ticket type' })
    async createTicketType(
        @Param('eventId') eventId: string,
        @Body() dto: CreateTicketTypeDto,
    ) {
        return this.ticketsService.createTicketType(eventId, dto);
    }

    @Put('tickets/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update a ticket type' })
    async updateTicketType(
        @Param('id') id: string,
        @Body() dto: UpdateTicketTypeDto,
    ) {
        return this.ticketsService.updateTicketType(id, dto);
    }

    @Delete('tickets/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Delete a ticket type' })
    async deleteTicketType(@Param('id') id: string) {
        return this.ticketsService.deleteTicketType(id);
    }

    // User Tickets
    @Get('users/me/tickets')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get current user tickets' })
    async getMyTickets(@Request() req: any) {
        return this.ticketsService.getUserTickets(req.user.id);
    }

    // Promo Codes
    @Get('events/:eventId/promo-codes')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get promo codes for an event' })
    async getPromoCodes(@Param('eventId') eventId: string) {
        return this.ticketsService.getPromoCodesByEvent(eventId);
    }

    @Post('events/:eventId/promo-codes')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create a promo code' })
    async createPromoCode(
        @Param('eventId') eventId: string,
        @Body() dto: CreatePromoCodeDto,
    ) {
        return this.ticketsService.createPromoCode(eventId, dto);
    }

    @Post('events/:eventId/promo-codes/validate')
    @ApiOperation({ summary: 'Validate a promo code' })
    async validatePromoCode(
        @Param('eventId') eventId: string,
        @Body('code') code: string,
    ) {
        return this.ticketsService.validatePromoCode(eventId, code);
    }
}

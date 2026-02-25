import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    UseGuards,
    Request,
    Ip,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { CheckinService } from './checkin.service';
import { ScanTicketDto } from './dto/scan-ticket.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Check-in')
@Controller()
export class CheckinController {
    constructor(private readonly checkinService: CheckinService) { }

    @Post('checkin/scan')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Scan a ticket for check-in' })
    async scanTicket(
        @Body() dto: ScanTicketDto,
        @Request() req: any,
        @Ip() ip: string,
    ) {
        return this.checkinService.scanTicket(dto, req.user.id, ip);
    }

    @Get('events/:eventId/checkins')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get check-ins for an event' })
    async getCheckins(@Param('eventId') eventId: string) {
        return this.checkinService.getCheckinsByEvent(eventId);
    }

    @Get('events/:eventId/checkins/stats')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get check-in statistics' })
    async getCheckinStats(@Param('eventId') eventId: string) {
        return this.checkinService.getCheckinStats(eventId);
    }
}

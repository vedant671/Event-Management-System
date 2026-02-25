import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Request,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
    ApiQuery,
} from '@nestjs/swagger';

import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { QueryEventsDto } from './dto/query-events.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Events')
@Controller('events')
export class EventsController {
    constructor(private readonly eventsService: EventsService) { }

    @Get()
    @Public()
    @ApiOperation({ summary: 'Get all published events' })
    @ApiResponse({ status: 200, description: 'List of events' })
    async findAll(@Query() query: QueryEventsDto) {
        return this.eventsService.findAll(query);
    }

    @Get('categories')
    @Public()
    @ApiOperation({ summary: 'Get all event categories' })
    async getCategories() {
        return this.eventsService.getCategories();
    }

    @Get('my-events')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get events created by current user' })
    async getMyEvents(@Request() req: any) {
        return this.eventsService.findByOrganizer(req.user.id);
    }

    @Get(':id')
    @Public()
    @ApiOperation({ summary: 'Get event by ID' })
    @ApiResponse({ status: 200, description: 'Event details' })
    @ApiResponse({ status: 404, description: 'Event not found' })
    async findOne(@Param('id') id: string) {
        return this.eventsService.findOne(id);
    }

    @Get('slug/:slug')
    @Public()
    @ApiOperation({ summary: 'Get event by slug' })
    async findBySlug(@Param('slug') slug: string) {
        return this.eventsService.findBySlug(slug);
    }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create a new event' })
    @ApiResponse({ status: 201, description: 'Event created successfully' })
    async create(@Body() createEventDto: CreateEventDto, @Request() req: any) {
        return this.eventsService.create(createEventDto, req.user.id);
    }

    @Put(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Update an event' })
    async update(
        @Param('id') id: string,
        @Body() updateEventDto: UpdateEventDto,
        @Request() req: any,
    ) {
        const isAdmin = req.user.roles?.some((r: any) => r.name === 'admin');
        return this.eventsService.update(id, updateEventDto, req.user.id, isAdmin);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Delete an event' })
    async remove(@Param('id') id: string, @Request() req: any) {
        const isAdmin = req.user.roles?.some((r: any) => r.name === 'admin');
        return this.eventsService.remove(id, req.user.id, isAdmin);
    }

    @Post(':id/submit')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Submit event for approval' })
    async submitForApproval(@Param('id') id: string, @Request() req: any) {
        return this.eventsService.submitForApproval(id, req.user.id);
    }

    @Post(':id/publish')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Publish an approved event' })
    async publish(@Param('id') id: string, @Request() req: any) {
        return this.eventsService.publish(id, req.user.id);
    }

    @Post(':id/cancel')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Cancel an event' })
    async cancel(
        @Param('id') id: string,
        @Body('reason') reason: string,
        @Request() req: any,
    ) {
        const isAdmin = req.user.roles?.some((r: any) => r.name === 'admin');
        return this.eventsService.cancel(id, req.user.id, reason, isAdmin);
    }

    @Get(':id/stats')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get real-time event statistics' })
    async getStats(@Param('id') id: string) {
        return this.eventsService.getEventStats(id);
    }

    @Post('seed-demo')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Seed demo events' })
    async seedDemo(@Request() req: any) {
        return this.eventsService.seedDemoEvents(req.user.id);
    }
}

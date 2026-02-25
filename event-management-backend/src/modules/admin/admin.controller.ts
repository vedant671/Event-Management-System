import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { EventsService } from '../events/events.service';
import { UsersService } from '../users/users.service';
import { AnalyticsService } from '../analytics/analytics.service';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@ApiBearerAuth('JWT-auth')
export class AdminController {
    constructor(
        private readonly eventsService: EventsService,
        private readonly usersService: UsersService,
        private readonly analyticsService: AnalyticsService,
    ) { }

    @Get('dashboard')
    @ApiOperation({ summary: 'Get admin dashboard data' })
    async getDashboard() {
        return this.analyticsService.getPlatformStats();
    }

    @Get('events/pending')
    @ApiOperation({ summary: 'Get pending events for approval' })
    async getPendingEvents() {
        return this.eventsService.getPendingEvents();
    }

    @Post('events/:id/approve')
    @ApiOperation({ summary: 'Approve an event' })
    async approveEvent(
        @Param('id') id: string,
        @Body('notes') notes: string,
        @Body('adminId') adminId: string,
    ) {
        return this.eventsService.approve(id, adminId, notes);
    }

    @Post('events/:id/reject')
    @ApiOperation({ summary: 'Reject an event' })
    async rejectEvent(
        @Param('id') id: string,
        @Body('notes') notes: string,
        @Body('adminId') adminId: string,
    ) {
        return this.eventsService.reject(id, adminId, notes);
    }

    @Get('users')
    @ApiOperation({ summary: 'Get all users' })
    async getUsers(@Query('page') page = 1, @Query('limit') limit = 20) {
        return this.usersService.findAll(page, limit);
    }

    @Put('users/:id/role')
    @ApiOperation({ summary: 'Update user role' })
    async updateUserRole(@Param('id') id: string, @Body('role') role: string) {
        return this.usersService.updateRole(id, role);
    }

    @Put('users/:id/deactivate')
    @ApiOperation({ summary: 'Deactivate a user' })
    async deactivateUser(@Param('id') id: string) {
        return this.usersService.deactivate(id);
    }

    @Put('users/:id/activate')
    @ApiOperation({ summary: 'Activate a user' })
    async activateUser(@Param('id') id: string) {
        return this.usersService.activate(id);
    }
}

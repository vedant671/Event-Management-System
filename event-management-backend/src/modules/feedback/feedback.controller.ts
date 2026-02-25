import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FeedbackService } from './feedback.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Feedback')
@Controller()
export class FeedbackController {
    constructor(private readonly feedbackService: FeedbackService) { }

    @Get('events/:eventId/feedback')
    @Public()
    @ApiOperation({ summary: 'Get feedback for an event' })
    async findByEvent(@Param('eventId') eventId: string) {
        return this.feedbackService.findByEvent(eventId);
    }

    @Post('events/:eventId/feedback')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Submit feedback for an event' })
    async create(
        @Param('eventId') eventId: string,
        @Body() dto: CreateFeedbackDto,
        @Request() req: any,
    ) {
        return this.feedbackService.create(eventId, req.user.id, dto);
    }

    @Post('feedback/:id/respond')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles('organizer', 'admin')
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Respond to feedback' })
    async respond(@Param('id') id: string, @Body('response') response: string) {
        return this.feedbackService.respond(id, response);
    }

    @Post('feedback/:id/helpful')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Mark feedback as helpful' })
    async markHelpful(@Param('id') id: string) {
        await this.feedbackService.markHelpful(id);
        return { success: true };
    }
}

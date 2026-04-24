import { Controller, Get, Param, UseGuards, Request } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { AnalyticsService } from "./analytics.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

@ApiTags("Analytics")
@Controller("analytics")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth("JWT-auth")
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get("platform")
  @ApiOperation({ summary: "Get platform-wide analytics (Admin)" })
  async getPlatformStats() {
    return this.analyticsService.getPlatformStats();
  }

  @Get("events/:eventId")
  @ApiOperation({ summary: "Get analytics for a specific event" })
  async getEventAnalytics(@Param("eventId") eventId: string) {
    return this.analyticsService.getEventAnalytics(eventId);
  }

  @Get("organizer")
  @ApiOperation({ summary: "Get analytics for current organizer" })
  async getOrganizerAnalytics(@Request() req: any) {
    return this.analyticsService.getOrganizerAnalytics(req.user.id);
  }
}

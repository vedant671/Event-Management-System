import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ScanService } from './scan.service';

@ApiTags('Scan')
@Controller()
export class ScanController {
  constructor(private readonly scanService: ScanService) {}

  @Post('verify-ticket')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Verify a ticket booking ID' })
  async verifyTicket(@Body() body: { bookingId: string }, @Request() req: any) {
    // The instruction forces the responses to be simple text/object. The service returns a structure.
    const result = await this.scanService.verifyTicket(body.bookingId, req.user);
    // Even if it failed, returning HTTP 200 with error message might be easier for simple frontend if it doesn't try-catch.
    // But NestJS handles errors with exceptions usually. We return the object for frontend to handle.
    return result;
  }
}

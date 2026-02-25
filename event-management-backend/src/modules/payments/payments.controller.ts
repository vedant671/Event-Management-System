import {
    Controller,
    Post,
    Body,
    Param,
    Headers,
    Req,
    UseGuards,
    RawBodyRequest,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';

import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Payments')
@Controller()
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) { }

    @Post('orders/:orderId/pay')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create payment intent for an order' })
    async createPaymentIntent(@Param('orderId') orderId: string) {
        return this.paymentsService.createPaymentIntent(orderId);
    }

    @Post('webhooks/stripe')
    @ApiOperation({ summary: 'Stripe webhook handler' })
    async handleStripeWebhook(
        @Headers('stripe-signature') signature: string,
        @Req() req: RawBodyRequest<Request>,
    ) {
        await this.paymentsService.handleStripeWebhook(signature, req.rawBody!);
        return { received: true };
    }

    @Post('payments/:id/refund')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Refund a payment' })
    async refundPayment(
        @Param('id') id: string,
        @Body('amount') amount?: number,
    ) {
        return this.paymentsService.refundPayment(id, amount);
    }
}

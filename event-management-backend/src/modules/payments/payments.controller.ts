import {
  Controller,
  Post,
  Body,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";

import { PaymentsService } from "./payments.service";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

import { OrdersService } from "../orders/orders.service";
import { CreateOrderDto } from "../orders/dto/create-order.dto";

@ApiTags("Payments")
@Controller("payments")
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly ordersService: OrdersService,
  ) {}

  @Post("create-checkout-session")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Create internal order and Stripe Checkout Session" })
  async createCheckoutSession(
    @Body() createOrderDto: CreateOrderDto,
    @Body("success_url") success_url: string,
    @Body("cancel_url") cancel_url: string,
    @Req() req: any,
  ) {
    // 1. Create Internal Order
    const order = await this.ordersService.create(createOrderDto, req.user.id);

    // 2. If free event, order is already completed
    if (Number(order.totalAmount) <= 0) {
      return {
        url: null,
        free: true,
        orderId: order.id,
        orderNumber: order.orderNumber,
      };
    }

    // 3. Create Stripe Checkout Session
    const session = await this.paymentsService.createCheckoutSession(
      order.id,
      success_url,
      cancel_url,
    );

    return {
      url: session.url,
      sessionId: session.sessionId,
      orderId: order.id,
      free: false,
    };
  }

  @Post("verify-session")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("JWT-auth")
  @ApiOperation({ summary: "Verify Stripe Checkout Session payment" })
  async verifySession(
    @Body() body: { sessionId: string },
  ) {
    const isValid = await this.paymentsService.verifySession(
      body.sessionId,
    );
    return { success: isValid };
  }
}

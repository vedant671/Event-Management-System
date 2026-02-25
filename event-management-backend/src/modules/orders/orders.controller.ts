import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Create a new order' })
    async create(@Body() createOrderDto: CreateOrderDto, @Request() req: any) {
        return this.ordersService.create(createOrderDto, req.user.id);
    }

    @Get()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get current user orders' })
    async findMyOrders(@Request() req: any) {
        return this.ordersService.findByUser(req.user.id);
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get order by ID' })
    async findOne(@Param('id') id: string) {
        return this.ordersService.findOne(id);
    }

    @Get('number/:orderNumber')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get order by order number' })
    async findByOrderNumber(@Param('orderNumber') orderNumber: string) {
        return this.ordersService.findByOrderNumber(orderNumber);
    }

    @Post(':id/cancel')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Cancel an order' })
    async cancel(@Param('id') id: string, @Request() req: any) {
        return this.ordersService.cancelOrder(id, req.user.id);
    }
}

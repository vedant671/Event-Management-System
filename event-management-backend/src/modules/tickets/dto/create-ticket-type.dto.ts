import { IsString, IsNumber, IsOptional, IsDateString, IsBoolean, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTicketTypeDto {
    @ApiProperty({ example: 'VIP Access' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: 'Full access to all sessions and VIP lounge' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ example: 149.99 })
    @IsNumber()
    @Min(0)
    price: number;

    @ApiPropertyOptional({ example: 'USD' })
    @IsOptional()
    @IsString()
    currency?: string;

    @ApiProperty({ example: 100 })
    @IsNumber()
    @Min(1)
    capacity: number;

    @ApiPropertyOptional({ example: 1 })
    @IsOptional()
    @IsNumber()
    @Min(1)
    minPerOrder?: number;

    @ApiPropertyOptional({ example: 10 })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(100)
    maxPerOrder?: number;

    @ApiPropertyOptional({ example: '2024-05-01T00:00:00Z' })
    @IsOptional()
    @IsDateString()
    saleStartDate?: string;

    @ApiPropertyOptional({ example: '2024-06-14T23:59:59Z' })
    @IsOptional()
    @IsDateString()
    saleEndDate?: string;

    @ApiPropertyOptional({ example: 99.99 })
    @IsOptional()
    @IsNumber()
    @Min(0)
    earlyBirdPrice?: number;

    @ApiPropertyOptional({ example: '2024-05-15T23:59:59Z' })
    @IsOptional()
    @IsDateString()
    earlyBirdEndDate?: string;

    @ApiPropertyOptional({ example: true })
    @IsOptional()
    @IsBoolean()
    isVisible?: boolean;

    @ApiPropertyOptional({ example: true })
    @IsOptional()
    @IsBoolean()
    isTransferable?: boolean;

    @ApiPropertyOptional({ example: 0 })
    @IsOptional()
    @IsNumber()
    sortOrder?: number;
}

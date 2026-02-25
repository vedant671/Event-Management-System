import { IsString, IsNumber, IsOptional, IsDateString, IsEnum, IsBoolean, IsArray, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DiscountType } from '../../../database/entities/promo-code.entity';

export class CreatePromoCodeDto {
    @ApiProperty({ example: 'EARLY20' })
    @IsString()
    code: string;

    @ApiPropertyOptional({ example: '20% off early registration' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ enum: DiscountType, example: 'percentage' })
    @IsEnum(DiscountType)
    discountType: DiscountType;

    @ApiProperty({ example: 20 })
    @IsNumber()
    @Min(0)
    discountValue: number;

    @ApiPropertyOptional({ example: 100 })
    @IsOptional()
    @IsNumber()
    @Min(1)
    maxUses?: number;

    @ApiPropertyOptional({ example: 50 })
    @IsOptional()
    @IsNumber()
    @Min(0)
    minOrderAmount?: number;

    @ApiPropertyOptional({ example: '2024-05-01T00:00:00Z' })
    @IsOptional()
    @IsDateString()
    validFrom?: string;

    @ApiPropertyOptional({ example: '2024-05-31T23:59:59Z' })
    @IsOptional()
    @IsDateString()
    validUntil?: string;

    @ApiPropertyOptional({ example: true })
    @IsOptional()
    @IsBoolean()
    isActive?: boolean;

    @ApiPropertyOptional({ example: ['ticket-type-id-1', 'ticket-type-id-2'] })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    applicableTicketTypes?: string[];
}

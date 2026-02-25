import { IsOptional, IsString, IsNumber, IsDateString, IsBoolean, IsEnum, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { EventStatus } from '../../../database/entities/event.entity';

export class QueryEventsDto {
    @ApiPropertyOptional({ example: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    page?: number = 1;

    @ApiPropertyOptional({ example: 10 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    @Min(1)
    limit?: number = 10;

    @ApiPropertyOptional({ example: 'tech conference' })
    @IsOptional()
    @IsString()
    search?: string;

    @ApiPropertyOptional({ example: 'conference' })
    @IsOptional()
    @IsString()
    category?: string;

    @ApiPropertyOptional({ enum: EventStatus })
    @IsOptional()
    @IsEnum(EventStatus)
    status?: EventStatus;

    @ApiPropertyOptional({ example: '2024-01-01' })
    @IsOptional()
    @IsDateString()
    startDate?: string;

    @ApiPropertyOptional({ example: '2024-12-31' })
    @IsOptional()
    @IsDateString()
    endDate?: string;

    @ApiPropertyOptional({ example: true })
    @IsOptional()
    @Type(() => Boolean)
    @IsBoolean()
    isFeatured?: boolean;
}

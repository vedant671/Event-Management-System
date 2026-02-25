import { IsString, IsOptional, IsDateString, IsNumber, IsBoolean, IsEnum, IsArray, MaxLength, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EventVisibility } from '../../../database/entities/event.entity';

export class TicketTypeDto {
    @ApiProperty({ example: 'General Admission' })
    @IsString()
    name: string;

    @ApiProperty({ example: 49.99 })
    @IsNumber()
    @Min(0)
    price: number;

    @ApiProperty({ example: 100 })
    @IsNumber()
    @Min(1)
    capacity: number;
}

export class CreateEventDto {
    @ApiProperty({ example: 'Tech Conference 2024' })
    @IsString()
    @MaxLength(255)
    title: string;

    @ApiPropertyOptional({ example: 'Join us for the biggest tech conference of the year!' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional({ example: 'Join us for the biggest tech conference!' })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    shortDescription?: string;

    @ApiPropertyOptional({ example: 1 })
    @IsOptional()
    @IsNumber()
    categoryId?: number;

    @ApiProperty({ example: 'Convention Center' })
    @IsOptional()
    @IsString()
    venueName?: string;

    @ApiPropertyOptional({ example: '123 Main Street' })
    @IsOptional()
    @IsString()
    venueAddress?: string;

    @ApiPropertyOptional({ example: 'San Francisco' })
    @IsOptional()
    @IsString()
    venueCity?: string;

    @ApiPropertyOptional({ example: 'California' })
    @IsOptional()
    @IsString()
    venueState?: string;

    @ApiPropertyOptional({ example: 'USA' })
    @IsOptional()
    @IsString()
    venueCountry?: string;

    @ApiPropertyOptional({ example: '94102' })
    @IsOptional()
    @IsString()
    venueZip?: string;

    @ApiProperty({ example: '2024-06-15T09:00:00Z' })
    @IsDateString()
    startDate: string;

    @ApiProperty({ example: '2024-06-17T18:00:00Z' })
    @IsDateString()
    endDate: string;

    @ApiPropertyOptional({ example: 'America/Los_Angeles' })
    @IsOptional()
    @IsString()
    timezone?: string;

    @ApiPropertyOptional({ example: 'https://example.com/banner.jpg' })
    @IsOptional()
    @IsString()
    bannerUrl?: string;

    @ApiPropertyOptional({ example: 'https://example.com/thumb.jpg' })
    @IsOptional()
    @IsString()
    thumbnailUrl?: string;

    @ApiPropertyOptional({ example: 1000 })
    @IsOptional()
    @IsNumber()
    @Min(1)
    maxAttendees?: number;

    @ApiPropertyOptional({ enum: EventVisibility })
    @IsOptional()
    @IsEnum(EventVisibility)
    visibility?: EventVisibility;

    @ApiPropertyOptional({ example: false })
    @IsOptional()
    @IsBoolean()
    isFree?: boolean;

    @ApiPropertyOptional({ example: ['technology', 'conference', 'networking'] })
    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    tags?: string[];

    @ApiPropertyOptional({ example: 'San Francisco, CA' })
    @IsOptional()
    @IsString()
    location?: string;

    @ApiPropertyOptional({ example: 'Conference' })
    @IsOptional()
    @IsString()
    category?: string;

    @ApiPropertyOptional({ example: 'https://example.com/event.jpg' })
    @IsOptional()
    @IsString()
    imageUrl?: string;

    @ApiProperty({ type: [TicketTypeDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => TicketTypeDto)
    ticketTypes: TicketTypeDto[];
}

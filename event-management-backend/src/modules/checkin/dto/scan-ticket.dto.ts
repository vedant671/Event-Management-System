import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ScanType } from '../../../database/entities/checkin.entity';

export class ScanTicketDto {
    @ApiProperty({ example: 'QR-uuid-string' })
    @IsString()
    qrCode: string;

    @ApiProperty({ example: 'event-uuid' })
    @IsString()
    eventId: string;

    @ApiPropertyOptional({ enum: ScanType })
    @IsOptional()
    @IsEnum(ScanType)
    scanType?: ScanType;

    @ApiPropertyOptional({ example: 'Main Entrance' })
    @IsOptional()
    @IsString()
    scanLocation?: string;

    @ApiPropertyOptional({ example: 'iPhone 14 Pro' })
    @IsOptional()
    @IsString()
    deviceInfo?: string;
}

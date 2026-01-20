import { IsDateString, IsInt, IsOptional, IsPositive, IsUUID } from 'class-validator';

export class CreateBookingDto {
  @IsUUID()
  ticketId!: string;

  @IsUUID()
  roomTypeId!: string;

  @IsDateString()
  checkInDate!: string;

  @IsDateString()
  checkOutDate!: string;

  @IsInt()
  @IsOptional()
  @IsPositive()
  pricePerNightCentsOverride?: number;
}

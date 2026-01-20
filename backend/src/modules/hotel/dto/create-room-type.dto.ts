import { IsBoolean, IsInt, IsOptional, IsPositive, IsString, IsUUID, Min, Length } from 'class-validator';

export class CreateRoomTypeDto {
  @IsUUID()
  hotelId!: string;

  @IsString()
  @Length(1, 120)
  name!: string;

  @IsInt()
  @Min(0)
  totalRooms!: number;

  @IsInt()
  @IsPositive()
  maxGuests!: number;

  @IsInt()
  @IsPositive()
  pricePerNightCents!: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

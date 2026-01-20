import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Length,
} from 'class-validator';

export class CreateTicketTypeDto {
  @IsString()
  @Length(1, 100)
  name!: string;

  @IsString()
  @IsOptional()
  description?: string | null;

  @IsInt()
  @IsPositive()
  priceCents!: number;

  @IsString()
  @Length(3, 3)
  currency!: string;

  @IsInt()
  @IsPositive()
  capacity!: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

   @IsString()
   @IsOptional()
   @Length(1, 100)
   badgeLabel?: string | null;

   @IsString()
   @IsOptional()
   @Length(1, 50)
   roleKey?: string | null;

   @IsOptional()
   @IsString({ each: true })
   zoneKeys?: string[];
}

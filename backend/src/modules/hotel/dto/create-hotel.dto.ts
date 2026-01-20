import { IsOptional, IsString, Length } from 'class-validator';

export class CreateHotelDto {
  @IsString()
  @Length(1, 200)
  name!: string;

  @IsString()
  @IsOptional()
  @Length(1, 255)
  addressLine1?: string;

  @IsString()
  @IsOptional()
  @Length(1, 255)
  addressLine2?: string;

  @IsString()
  @IsOptional()
  @Length(1, 120)
  city?: string;

  @IsString()
  @IsOptional()
  @Length(1, 20)
  postalCode?: string;

  @IsString()
  @IsOptional()
  @Length(1, 120)
  country?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}

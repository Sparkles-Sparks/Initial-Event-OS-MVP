import { IsInt, IsOptional, IsPositive, IsString, Length } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  @Length(1, 100)
  name!: string;

  @IsString()
  @IsOptional()
  @Length(1, 255)
  location?: string | null;

  @IsInt()
  @IsPositive()
  capacity!: number;

  @IsInt()
  @IsOptional()
  sortOrder?: number;
}

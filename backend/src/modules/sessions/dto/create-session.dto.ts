import { IsDateString, IsInt, IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class CreateSessionDto {
  @IsString()
  @Length(1, 200)
  title!: string;

  @IsString()
  @IsOptional()
  description?: string | null;

  @IsDateString()
  startTime!: string;

  @IsDateString()
  endTime!: string;

  @IsUUID()
  @IsOptional()
  roomId?: string | null;

  @IsInt()
  @IsOptional()
  capacity?: number | null;
}

import { IsBoolean, IsDateString, IsIn, IsString, Length } from 'class-validator';
import { EventStatus } from '../event.entity';

export class ActiveEventDto {
  @IsString()
  @Length(1, 255)
  name!: string;

  @IsString()
  @Length(1, 255)
  location!: string;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsString()
  @Length(2, 10)
  language!: string;

  @IsString()
  @Length(1, 64)
  timezone!: string;

  @IsIn(['PLANNING', 'SALES_OPEN', 'LIVE', 'COMPLETED', 'ARCHIVED'])
  status!: EventStatus;

  @IsBoolean()
  isTestMode!: boolean;
}

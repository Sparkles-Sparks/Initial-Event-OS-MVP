import { IsEmail, IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class RegisterTicketDto {
  @IsUUID()
  ticketTypeId!: string;

  @IsString()
  @Length(1, 100)
  firstName!: string;

  @IsString()
  @Length(1, 100)
  lastName!: string;

  @IsEmail()
  @Length(3, 255)
  email!: string;

  @IsString()
  @IsOptional()
  @Length(1, 255)
  company?: string | null;
}

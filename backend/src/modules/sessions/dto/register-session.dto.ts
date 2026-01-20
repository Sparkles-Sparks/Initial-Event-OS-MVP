import { IsUUID } from 'class-validator';

export class RegisterSessionDto {
  @IsUUID()
  sessionId!: string;

  @IsUUID()
  ticketId!: string;
}

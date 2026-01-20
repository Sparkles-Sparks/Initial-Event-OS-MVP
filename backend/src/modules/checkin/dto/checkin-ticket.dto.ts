import { IsUUID } from 'class-validator';

export class CheckinTicketDto {
  @IsUUID()
  ticketId!: string;
}

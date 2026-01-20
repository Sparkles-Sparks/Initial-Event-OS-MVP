import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportingController } from './reporting.controller';
import { ReportingService } from './reporting.service';
import { Event } from '../event-core/event.entity';
import { Ticket } from '../ticketing/ticket.entity';
import { TicketType } from '../ticketing/ticket-type.entity';
import { Session } from '../sessions/session.entity';
import { SessionRegistration } from '../sessions/session-registration.entity';
import { SessionRoom } from '../sessions/session-room.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Event,
      Ticket,
      TicketType,
      Session,
      SessionRegistration,
      SessionRoom,
    ]),
  ],
  controllers: [ReportingController],
  providers: [ReportingService],
})
export class ReportingModule {}

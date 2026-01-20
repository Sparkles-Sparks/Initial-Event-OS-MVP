import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketingController } from './ticketing.controller';
import { TicketingService } from './ticketing.service';
import { TicketType } from './ticket-type.entity';
import { Participant } from './participant.entity';
import { Ticket } from './ticket.entity';
import { Event } from '../event-core/event.entity';
import { IntegrationModule } from '../integration/integration.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([TicketType, Participant, Ticket, Event]),
    IntegrationModule,
  ],
  controllers: [TicketingController],
  providers: [TicketingService],
})
export class TicketingModule {}

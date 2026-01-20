import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinController } from './checkin.controller';
import { CheckinService } from './checkin.service';
import { Ticket } from '../ticketing/ticket.entity';
import { Event } from '../event-core/event.entity';
import { IntegrationModule } from '../integration/integration.module';

@Module({
  imports: [TypeOrmModule.forFeature([Ticket, Event]), IntegrationModule],
  controllers: [CheckinController],
  providers: [CheckinService],
})
export class CheckinModule {}

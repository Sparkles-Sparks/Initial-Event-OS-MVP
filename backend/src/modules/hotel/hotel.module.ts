import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Hotel } from './hotel.entity';
import { HotelRoomType } from './hotel-room-type.entity';
import { HotelBooking } from './hotel-booking.entity';
import { Event } from '../event-core/event.entity';
import { Ticket } from '../ticketing/ticket.entity';
import { HotelService } from './hotel.service';
import { HotelController } from './hotel.controller';
import { IntegrationModule } from '../integration/integration.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Hotel, HotelRoomType, HotelBooking, Event, Ticket]),
    IntegrationModule,
  ],
  controllers: [HotelController],
  providers: [HotelService],
})
export class HotelModule {}

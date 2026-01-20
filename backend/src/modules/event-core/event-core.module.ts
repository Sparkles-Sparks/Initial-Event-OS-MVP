import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventCoreController } from './event-core.controller';
import { EventCoreService } from './event-core.service';
import { Event } from './event.entity';
import { EventVersion } from './event-version.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Event, EventVersion])],
  controllers: [EventCoreController],
  providers: [EventCoreService],
})
export class EventCoreModule {}

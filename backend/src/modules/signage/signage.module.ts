import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SignageController } from './signage.controller';
import { SignageService } from './signage.service';
import { Event } from '../event-core/event.entity';
import { SessionRoom } from '../sessions/session-room.entity';
import { Session } from '../sessions/session.entity';
import { SessionRegistration } from '../sessions/session-registration.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Event, SessionRoom, Session, SessionRegistration])],
  controllers: [SignageController],
  providers: [SignageService],
})
export class SignageModule {}

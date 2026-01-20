import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventCoreModule } from './modules/event-core/event-core.module';
import { TicketingModule } from './modules/ticketing/ticketing.module';
import { CheckinModule } from './modules/checkin/checkin.module';
import { IntegrationModule } from './modules/integration/integration.module';
import { SessionsModule } from './modules/sessions/sessions.module';
import { ReportingModule } from './modules/reporting/reporting.module';
import { AuthModule } from './modules/auth/auth.module';
import { HotelModule } from './modules/hotel/hotel.module';
import { SignageModule } from './modules/signage/signage.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER || 'event_os',
      password: process.env.DB_PASSWORD || 'event_os_password',
      database: process.env.DB_NAME || 'event_os',
      autoLoadEntities: true,
      synchronize: true,
    }),
    EventCoreModule,
    TicketingModule,
    CheckinModule,
    IntegrationModule,
    SessionsModule,
    ReportingModule,
    AuthModule,
    HotelModule,
    SignageModule,
  ],
})
export class AppModule {}

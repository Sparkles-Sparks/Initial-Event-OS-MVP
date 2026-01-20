import { Body, Controller, Get, Put } from '@nestjs/common';
import { EventCoreService } from './event-core.service';
import { ActiveEventDto } from './dto/active-event.dto';

@Controller('event-core')
export class EventCoreController {
  constructor(private readonly eventCoreService: EventCoreService) {}

  @Get('health')
  async getHealth() {
    return this.eventCoreService.getHealth();
  }

  @Get('active-event')
  async getActiveEvent() {
    return this.eventCoreService.getActiveEvent();
  }

  @Put('active-event')
  async upsertActiveEvent(@Body() dto: ActiveEventDto) {
    return this.eventCoreService.upsertActiveEvent(dto);
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './event.entity';
import { EventVersion } from './event-version.entity';
import { ActiveEventDto } from './dto/active-event.dto';

@Injectable()
export class EventCoreService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    @InjectRepository(EventVersion)
    private readonly eventVersionRepository: Repository<EventVersion>,
  ) {}

  async getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  async getActiveEvent(): Promise<Event> {
    const active = await this.eventRepository.findOne({ where: { isActive: true } });

    if (!active) {
      throw new NotFoundException('No active event configured');
    }

    return active;
  }

  async upsertActiveEvent(dto: ActiveEventDto): Promise<Event> {
    let active = await this.eventRepository.findOne({ where: { isActive: true } });

    if (active) {
      active.name = dto.name;
      active.location = dto.location;
      active.startDate = new Date(dto.startDate);
      active.endDate = new Date(dto.endDate);
      active.language = dto.language;
      active.timezone = dto.timezone;
      active.status = dto.status;
      active.isTestMode = dto.isTestMode;
      active.isActive = true;
    } else {
      active = this.eventRepository.create({
        name: dto.name,
        location: dto.location,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        language: dto.language,
        timezone: dto.timezone,
        status: dto.status,
        isTestMode: dto.isTestMode,
        isActive: true,
      });
    }

    const saved = await this.eventRepository.save(active);

    const version = this.eventVersionRepository.create({
      eventId: saved.id,
      snapshot: saved,
    });
    await this.eventVersionRepository.save(version);

    return saved;
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IntegrationEvent, IntegrationEventStatus } from './integration-event.entity';

@Injectable()
export class IntegrationService {
  constructor(
    @InjectRepository(IntegrationEvent)
    private readonly integrationEventRepository: Repository<IntegrationEvent>,
  ) {}

  async enqueue(
    type: string,
    payload: unknown,
    options?: { eventId?: string | null; source?: string | null },
  ): Promise<IntegrationEvent> {
    const entity = this.integrationEventRepository.create({
      type,
      payload,
      eventId: options?.eventId ?? null,
      source: options?.source ?? null,
      status: 'PENDING',
    });

    return this.integrationEventRepository.save(entity);
  }

  async getPending(limit = 50, type?: string): Promise<IntegrationEvent[]> {
    const baseWhere: Partial<IntegrationEvent> = { status: 'PENDING' };
    const where = type ? { ...baseWhere, type } : baseWhere;

    return this.integrationEventRepository.find({
      where,
      order: { createdAt: 'ASC' },
      take: limit,
    });
  }

  async ack(id: string): Promise<IntegrationEvent> {
    const event = await this.integrationEventRepository.findOne({ where: { id } });
    if (!event) {
      throw new NotFoundException('Integration event not found');
    }

    event.status = 'PROCESSED';
    event.processedAt = new Date();

    return this.integrationEventRepository.save(event);
  }

  async fail(id: string): Promise<IntegrationEvent> {
    const event = await this.integrationEventRepository.findOne({ where: { id } });
    if (!event) {
      throw new NotFoundException('Integration event not found');
    }

    event.status = 'FAILED';
    event.retryCount += 1;

    return this.integrationEventRepository.save(event);
  }
}

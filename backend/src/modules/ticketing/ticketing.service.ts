import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Event } from '../event-core/event.entity';
import { TicketType } from './ticket-type.entity';
import { Participant } from './participant.entity';
import { Ticket } from './ticket.entity';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';
import { RegisterTicketDto } from './dto/register-ticket.dto';
import { IntegrationService } from '../integration/integration.service';

@Injectable()
export class TicketingService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    @InjectRepository(TicketType)
    private readonly ticketTypeRepository: Repository<TicketType>,
    @InjectRepository(Participant)
    private readonly participantRepository: Repository<Participant>,
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    private readonly integrationService: IntegrationService,
  ) {}

  private async getActiveEvent(): Promise<Event> {
    const active = await this.eventRepository.findOne({ where: { isActive: true } });
    if (!active) {
      throw new NotFoundException('No active event configured');
    }
    return active;
  }

  async createTicketType(dto: CreateTicketTypeDto): Promise<TicketType> {
    const event = await this.getActiveEvent();

    const type = this.ticketTypeRepository.create({
      event,
      name: dto.name,
      description: dto.description ?? null,
      priceCents: dto.priceCents,
      currency: dto.currency.toUpperCase(),
      capacity: dto.capacity,
      isActive: dto.isActive ?? true,
      badgeLabel: dto.badgeLabel ?? null,
      roleKey: dto.roleKey ?? null,
      zoneKeys: dto.zoneKeys ?? [],
    });

    return this.ticketTypeRepository.save(type);
  }

  async listTicketTypes(): Promise<TicketType[]> {
    const event = await this.getActiveEvent();
    return this.ticketTypeRepository.find({
      where: { event: { id: event.id }, isActive: true },
      order: { createdAt: 'ASC' },
      relations: ['event'],
    });
  }

  async registerTicket(dto: RegisterTicketDto): Promise<Ticket> {
    const event = await this.getActiveEvent();

    const ticketType = await this.ticketTypeRepository.findOne({
      where: { id: dto.ticketTypeId, event: { id: event.id }, isActive: true },
    });

    if (!ticketType) {
      throw new NotFoundException('Ticket type not found for active event');
    }

    const usedCount = await this.ticketRepository.count({
      where: {
        ticketType: { id: ticketType.id },
        status: Not('CANCELLED'),
      },
    });

    if (usedCount >= ticketType.capacity) {
      throw new BadRequestException('Ticket capacity exceeded for this ticket type');
    }

    let participant = await this.participantRepository.findOne({ where: { email: dto.email } });
    if (participant) {
      participant.firstName = dto.firstName;
      participant.lastName = dto.lastName;
      participant.company = dto.company ?? null;
    } else {
      participant = this.participantRepository.create({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        company: dto.company ?? null,
      });
    }

    const savedParticipant = await this.participantRepository.save(participant);

    const ticket = this.ticketRepository.create({
      event,
      ticketType,
      participant: savedParticipant,
      status: 'CONFIRMED',
      priceCents: ticketType.priceCents,
      currency: ticketType.currency,
    });

    const savedTicket = await this.ticketRepository.save(ticket);

    await this.integrationService.enqueue('ticket.registered', {
      ticketId: savedTicket.id,
      eventId: event.id,
      ticketTypeId: ticketType.id,
      participant: {
        id: savedParticipant.id,
        firstName: savedParticipant.firstName,
        lastName: savedParticipant.lastName,
        email: savedParticipant.email,
        company: savedParticipant.company,
      },
    }, {
      eventId: event.id,
      source: 'ticketing.registerTicket',
    });

    return savedTicket;
  }
}

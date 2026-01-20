import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from '../ticketing/ticket.entity';
import { Event } from '../event-core/event.entity';
import { CheckinTicketDto } from './dto/checkin-ticket.dto';
import { IntegrationService } from '../integration/integration.service';

@Injectable()
export class CheckinService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    private readonly integrationService: IntegrationService,
  ) {}

  private async getActiveEvent(): Promise<Event> {
    const active = await this.eventRepository.findOne({ where: { isActive: true } });
    if (!active) {
      throw new NotFoundException('No active event configured');
    }
    return active;
  }

  async checkinTicket(dto: CheckinTicketDto) {
    const activeEvent = await this.getActiveEvent();

    const ticket = await this.ticketRepository.findOne({
      where: { id: dto.ticketId },
      relations: ['event', 'ticketType', 'participant'],
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    if (ticket.event.id !== activeEvent.id) {
      throw new BadRequestException('Ticket does not belong to the active event');
    }

    if (ticket.status === 'CANCELLED') {
      throw new BadRequestException('Cancelled ticket cannot be checked in');
    }

    const now = new Date();
    const previousCount = ticket.checkInCount || 0;

    ticket.checkInCount = previousCount + 1;
    ticket.checkedInAt = now;

    const saved = await this.ticketRepository.save(ticket);

    const isFirstCheckIn = previousCount === 0;

    await this.integrationService.enqueue('checkin.completed', {
      ticketId: saved.id,
      eventId: activeEvent.id,
      participantId: saved.participant.id,
      ticketTypeId: saved.ticketType.id,
      checkInCount: saved.checkInCount,
      checkedInAt: saved.checkedInAt,
      isFirstCheckIn,
    }, {
      eventId: activeEvent.id,
      source: 'checkin.checkinTicket',
    });

    return this.buildBadgeResponse(saved, activeEvent, {
      isFirstCheckIn,
      isRepeatedCheckIn: !isFirstCheckIn,
    });
  }

  private buildBadgeResponse(
    ticket: Ticket,
    event: Event,
    flags?: { isFirstCheckIn?: boolean; isRepeatedCheckIn?: boolean },
  ) {
    const badgeLabel = ticket.ticketType.badgeLabel || ticket.ticketType.name;

    return {
      ticket: {
        id: ticket.id,
        status: ticket.status,
        checkedInAt: ticket.checkedInAt,
        checkInCount: ticket.checkInCount,
      },
      participant: {
        id: ticket.participant.id,
        firstName: ticket.participant.firstName,
        lastName: ticket.participant.lastName,
        email: ticket.participant.email,
        company: ticket.participant.company,
      },
      ticketType: {
        id: ticket.ticketType.id,
        name: ticket.ticketType.name,
        badgeLabel,
        roleKey: ticket.ticketType.roleKey,
        zoneKeys: ticket.ticketType.zoneKeys,
      },
      event: {
        id: event.id,
        name: event.name,
        status: event.status,
        isTestMode: event.isTestMode,
      },
      flags: {
        isFirstCheckIn: flags?.isFirstCheckIn ?? false,
        isRepeatedCheckIn: flags?.isRepeatedCheckIn ?? false,
      },
    };
  }

  async getBadgeForTicket(ticketId: string) {
    const activeEvent = await this.getActiveEvent();

    const ticket = await this.ticketRepository.findOne({
      where: { id: ticketId },
      relations: ['event', 'ticketType', 'participant'],
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    if (ticket.event.id !== activeEvent.id) {
      throw new BadRequestException('Ticket does not belong to the active event');
    }

    return this.buildBadgeResponse(ticket, activeEvent);
  }
}

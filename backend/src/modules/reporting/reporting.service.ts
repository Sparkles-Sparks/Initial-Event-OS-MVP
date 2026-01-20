import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../event-core/event.entity';
import { Ticket } from '../ticketing/ticket.entity';
import { TicketType } from '../ticketing/ticket-type.entity';
import { Session } from '../sessions/session.entity';
import { SessionRegistration } from '../sessions/session-registration.entity';
import { SessionRoom } from '../sessions/session-room.entity';

@Injectable()
export class ReportingService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(TicketType)
    private readonly ticketTypeRepository: Repository<TicketType>,
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
    @InjectRepository(SessionRegistration)
    private readonly registrationRepository: Repository<SessionRegistration>,
    @InjectRepository(SessionRoom)
    private readonly roomRepository: Repository<SessionRoom>,
  ) {}

  private async getActiveEvent(): Promise<Event> {
    const active = await this.eventRepository.findOne({ where: { isActive: true } });
    if (!active) {
      throw new NotFoundException('No active event configured');
    }
    return active;
  }

  async getEventSummary() {
    const event = await this.getActiveEvent();

    const [tickets, checkinTickets] = await Promise.all([
      this.ticketRepository.find({
        where: { event: { id: event.id } },
      }),
      this.ticketRepository.find({
        where: { event: { id: event.id }, checkInCount: 1 },
      }),
    ]);

    const totalTickets = tickets.length;
    const cancelledTickets = tickets.filter((t) => t.status === 'CANCELLED').length;
    const confirmedTickets = tickets.filter((t) => t.status !== 'CANCELLED').length;
    const checkedInTickets = tickets.filter((t) => (t.checkInCount || 0) > 0).length;

    const revenueCents = tickets
      .filter((t) => t.status !== 'CANCELLED')
      .reduce((sum, t) => sum + (t.priceCents || 0), 0);

    return {
      event: {
        id: event.id,
        name: event.name,
        status: event.status,
        startDate: event.startDate,
        endDate: event.endDate,
      },
      tickets: {
        total: totalTickets,
        confirmed: confirmedTickets,
        cancelled: cancelledTickets,
        checkedIn: checkedInTickets,
      },
      revenue: {
        totalCents: revenueCents,
      },
    };
  }

  async getTicketTypeBreakdown() {
    const event = await this.getActiveEvent();

    const types = await this.ticketTypeRepository.find({
      where: { event: { id: event.id } },
    });

    const tickets = await this.ticketRepository.find({
      where: { event: { id: event.id } },
      relations: ['ticketType'],
    });

    const byType = types.map((type) => {
      const related = tickets.filter((t) => t.ticketType.id === type.id);
      const cancelled = related.filter((t) => t.status === 'CANCELLED').length;
      const confirmed = related.filter((t) => t.status !== 'CANCELLED').length;
      const checkedIn = related.filter((t) => (t.checkInCount || 0) > 0).length;
      const revenueCents = related
        .filter((t) => t.status !== 'CANCELLED')
        .reduce((sum, t) => sum + (t.priceCents || 0), 0);

      return {
        ticketTypeId: type.id,
        name: type.name,
        capacity: type.capacity,
        sold: related.length,
        confirmed,
        cancelled,
        checkedIn,
        revenueCents,
      };
    });

    return {
      eventId: event.id,
      ticketTypes: byType,
    };
  }

  async getSessionStats() {
    const event = await this.getActiveEvent();

    const sessions = await this.sessionRepository.find({
      where: { event: { id: event.id }, status: 'PUBLISHED' },
      relations: ['room'],
      order: { startTime: 'ASC' },
    });

    const registrations = await this.registrationRepository.find({
      where: { status: 'REGISTERED' },
      relations: ['session'],
    });

    const bySession = sessions.map((session) => {
      const roomCapacity = session.room?.capacity ?? null;
      const sessionCapacity = session.capacity ?? roomCapacity;
      const regs = registrations.filter((r) => r.session.id === session.id);
      const registeredCount = regs.length;
      const occupancyRate =
        sessionCapacity && sessionCapacity > 0
          ? Math.min(1, registeredCount / sessionCapacity)
          : null;

      return {
        sessionId: session.id,
        title: session.title,
        room: session.room
          ? { id: session.room.id, name: session.room.name }
          : null,
        startTime: session.startTime,
        endTime: session.endTime,
        capacity: sessionCapacity,
        registered: registeredCount,
        occupancyRate,
      };
    });

    return {
      eventId: event.id,
      sessions: bySession,
    };
  }
}

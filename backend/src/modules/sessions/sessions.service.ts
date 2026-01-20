import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SessionRoom } from './session-room.entity';
import { Session } from './session.entity';
import { SessionRegistration } from './session-registration.entity';
import { Event } from '../event-core/event.entity';
import { Ticket } from '../ticketing/ticket.entity';
import { CreateRoomDto } from './dto/create-room.dto';
import { CreateSessionDto } from './dto/create-session.dto';
import { RegisterSessionDto } from './dto/register-session.dto';
import { IntegrationService } from '../integration/integration.service';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(SessionRoom)
    private readonly roomRepository: Repository<SessionRoom>,
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
    @InjectRepository(SessionRegistration)
    private readonly registrationRepository: Repository<SessionRegistration>,
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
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

  async createRoom(dto: CreateRoomDto): Promise<SessionRoom> {
    const event = await this.getActiveEvent();

    const room = this.roomRepository.create({
      event,
      name: dto.name,
      location: dto.location ?? null,
      capacity: dto.capacity,
      sortOrder: dto.sortOrder ?? 0,
    });

    return this.roomRepository.save(room);
  }

  async listRooms(): Promise<SessionRoom[]> {
    const event = await this.getActiveEvent();
    return this.roomRepository.find({
      where: { event: { id: event.id } },
      order: { sortOrder: 'ASC', name: 'ASC' },
    });
  }

  async createSession(dto: CreateSessionDto): Promise<Session> {
    const event = await this.getActiveEvent();

    let room: SessionRoom | null = null;
    if (dto.roomId) {
      room = await this.roomRepository.findOne({ where: { id: dto.roomId, event: { id: event.id } } });
      if (!room) {
        throw new NotFoundException('Room not found for active event');
      }
    }

    const session = this.sessionRepository.create({
      event,
      room,
      title: dto.title,
      description: dto.description ?? null,
      startTime: new Date(dto.startTime),
      endTime: new Date(dto.endTime),
      capacity: dto.capacity ?? null,
      status: 'PUBLISHED',
    });

    return this.sessionRepository.save(session);
  }

  async listSessions(): Promise<Session[]> {
    const event = await this.getActiveEvent();
    return this.sessionRepository.find({
      where: { event: { id: event.id }, status: 'PUBLISHED' },
      order: { startTime: 'ASC' },
      relations: ['room'],
    });
  }

  async registerForSession(dto: RegisterSessionDto): Promise<SessionRegistration> {
    const event = await this.getActiveEvent();

    const session = await this.sessionRepository.findOne({
      where: { id: dto.sessionId, event: { id: event.id }, status: 'PUBLISHED' },
      relations: ['room'],
    });

    if (!session) {
      throw new NotFoundException('Session not found for active event');
    }

    const ticket = await this.ticketRepository.findOne({
      where: { id: dto.ticketId },
      relations: ['event', 'ticketType', 'participant'],
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    if (ticket.event.id !== event.id) {
      throw new BadRequestException('Ticket does not belong to the active event');
    }

    if (ticket.status === 'CANCELLED') {
      throw new BadRequestException('Cancelled ticket cannot register for sessions');
    }

    const roomCapacity = session.room?.capacity ?? null;
    const sessionCapacity = session.capacity ?? roomCapacity;

    if (sessionCapacity !== null) {
      const usedCount = await this.registrationRepository.count({
        where: { session: { id: session.id }, status: 'REGISTERED' },
      });

      if (usedCount >= sessionCapacity) {
        throw new BadRequestException('Session capacity exceeded');
      }
    }

    let registration = await this.registrationRepository.findOne({
      where: { session: { id: session.id }, ticket: { id: ticket.id } },
      relations: ['session', 'ticket'],
    });

    if (registration && registration.status === 'REGISTERED') {
      // Already registered, return as is
      return registration;
    }

    if (registration) {
      registration.status = 'REGISTERED';
    } else {
      registration = this.registrationRepository.create({
        session,
        ticket,
        status: 'REGISTERED',
      });
    }

    const saved = await this.registrationRepository.save(registration);

    await this.integrationService.enqueue('session.registration.created', {
      registrationId: saved.id,
      sessionId: session.id,
      eventId: event.id,
      ticketId: ticket.id,
      participantId: ticket.participant.id,
      ticketTypeId: ticket.ticketType.id,
    }, {
      eventId: event.id,
      source: 'sessions.registerForSession',
    });

    return saved;
  }
}

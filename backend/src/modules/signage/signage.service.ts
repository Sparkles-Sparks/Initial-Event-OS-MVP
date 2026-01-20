import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../event-core/event.entity';
import { SessionRoom } from '../sessions/session-room.entity';
import { Session } from '../sessions/session.entity';
import { SessionRegistration } from '../sessions/session-registration.entity';

@Injectable()
export class SignageService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    @InjectRepository(SessionRoom)
    private readonly roomRepository: Repository<SessionRoom>,
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
    @InjectRepository(SessionRegistration)
    private readonly registrationRepository: Repository<SessionRegistration>,
  ) {}

  private async getActiveEvent(): Promise<Event> {
    const active = await this.eventRepository.findOne({ where: { isActive: true } });
    if (!active) {
      throw new NotFoundException('No active event configured');
    }
    return active;
  }

  async getRoomsNowNext() {
    const event = await this.getActiveEvent();
    const now = new Date();

    const [rooms, sessions] = await Promise.all([
      this.roomRepository.find({
        where: { event: { id: event.id } },
        order: { sortOrder: 'ASC', name: 'ASC' },
      }),
      this.sessionRepository.find({
        where: { event: { id: event.id }, status: 'PUBLISHED' },
        relations: ['room'],
        order: { startTime: 'ASC' },
      }),
    ]);

    const byRoom: Record<string, Session[]> = {};
    for (const s of sessions) {
      if (!s.room) continue;
      const roomId = s.room.id;
      if (!byRoom[roomId]) byRoom[roomId] = [];
      byRoom[roomId].push(s);
    }

    return rooms.map((room) => {
      const list = byRoom[room.id] ?? [];

      const current = list.find((s) => s.startTime <= now && s.endTime > now) || null;
      const next = list.find((s) => s.startTime > now) || null;

      return {
        roomId: room.id,
        roomName: room.name,
        currentSession: current
          ? {
              sessionId: current.id,
              title: current.title,
              startTime: current.startTime,
              endTime: current.endTime,
            }
          : null,
        nextSession: next
          ? {
              sessionId: next.id,
              title: next.title,
              startTime: next.startTime,
              endTime: next.endTime,
            }
          : null,
      };
    });
  }

  async getSessionOccupancy() {
    const event = await this.getActiveEvent();

    const [sessions, registrations] = await Promise.all([
      this.sessionRepository.find({
        where: { event: { id: event.id }, status: 'PUBLISHED' },
        relations: ['room'],
        order: { startTime: 'ASC' },
      }),
      this.registrationRepository.find({
        where: { status: 'REGISTERED' },
        relations: ['session'],
      }),
    ]);

    return {
      eventId: event.id,
      sessions: sessions.map((session) => {
        const roomCapacity = session.room?.capacity ?? null;
        const sessionCapacity = session.capacity ?? roomCapacity;

        const regs = registrations.filter((r) => r.session.id === session.id);
        const registeredCount = regs.length;

        const occupancyRate =
          sessionCapacity && sessionCapacity > 0
            ? Math.min(1, registeredCount / sessionCapacity)
            : null;

        let crowdLevel: 'LOW' | 'MEDIUM' | 'HIGH' | null = null;
        if (occupancyRate !== null) {
          if (occupancyRate < 0.5) crowdLevel = 'LOW';
          else if (occupancyRate < 0.8) crowdLevel = 'MEDIUM';
          else crowdLevel = 'HIGH';
        }

        return {
          sessionId: session.id,
          title: session.title,
          room: session.room ? { id: session.room.id, name: session.room.name } : null,
          startTime: session.startTime,
          endTime: session.endTime,
          capacity: sessionCapacity,
          registered: registeredCount,
          occupancyRate,
          crowdLevel,
        };
      }),
    };
  }
}

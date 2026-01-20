import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Event } from '../event-core/event.entity';
import { TicketType } from './ticket-type.entity';
import { Participant } from './participant.entity';

export type TicketStatus = 'RESERVED' | 'CONFIRMED' | 'CANCELLED';

@Entity({ name: 'tickets' })
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Event, { nullable: false })
  event!: Event;

  @ManyToOne(() => TicketType, (ticketType) => ticketType.tickets, {
    nullable: false,
  })
  ticketType!: TicketType;

  @ManyToOne(() => Participant, (participant) => participant.tickets, {
    nullable: false,
  })
  participant!: Participant;

  @Column({ type: 'varchar', length: 16 })
  status!: TicketStatus;

  @Column({ type: 'integer' })
  priceCents!: number;

  @Column({ length: 3 })
  currency!: string;

  @Column({ type: 'timestamptz', nullable: true })
  checkedInAt!: Date | null;

  @Column({ type: 'integer', default: 0 })
  checkInCount!: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}

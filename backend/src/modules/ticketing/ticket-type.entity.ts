import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Event } from '../event-core/event.entity';
import { Ticket } from './ticket.entity';

@Entity({ name: 'ticket_types' })
export class TicketType {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Event, { nullable: false })
  event!: Event;

  @Column({ length: 100 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'integer' })
  priceCents!: number;

  @Column({ length: 3 })
  currency!: string;

  @Column({ type: 'integer' })
  capacity!: number;

  @Column({ default: true })
  isActive!: boolean;

  @Column({ length: 100, nullable: true })
  badgeLabel!: string | null;

  @Column({ length: 50, nullable: true })
  roleKey!: string | null;

  @Column('text', { array: true, default: '{}' })
  zoneKeys!: string[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => Ticket, (ticket) => ticket.ticketType)
  tickets!: Ticket[];
}

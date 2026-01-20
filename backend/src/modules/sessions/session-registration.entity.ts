import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Session } from './session.entity';
import { Ticket } from '../ticketing/ticket.entity';

export type SessionRegistrationStatus = 'REGISTERED' | 'CANCELLED';

@Entity({ name: 'session_registrations' })
export class SessionRegistration {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Session, (session) => session.registrations, { nullable: false })
  session!: Session;

  @ManyToOne(() => Ticket, { nullable: false })
  ticket!: Ticket;

  @Column({ type: 'varchar', length: 20, default: 'REGISTERED' })
  status!: SessionRegistrationStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}

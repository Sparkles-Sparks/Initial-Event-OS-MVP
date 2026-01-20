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
import { SessionRoom } from './session-room.entity';
import { SessionRegistration } from './session-registration.entity';

export type SessionStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED';

@Entity({ name: 'sessions' })
export class Session {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Event, { nullable: false })
  event!: Event;

  @ManyToOne(() => SessionRoom, (room) => room.sessions, { nullable: true })
  room!: SessionRoom | null;

  @Column({ length: 200 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'timestamptz' })
  startTime!: Date;

  @Column({ type: 'timestamptz' })
  endTime!: Date;

  @Column({ type: 'integer', nullable: true })
  capacity!: number | null;

  @Column({ type: 'varchar', length: 20, default: 'DRAFT' })
  status!: SessionStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => SessionRegistration, (registration) => registration.session)
  registrations!: SessionRegistration[];
}

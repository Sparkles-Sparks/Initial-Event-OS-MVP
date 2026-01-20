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
import { Session } from './session.entity';

@Entity({ name: 'session_rooms' })
export class SessionRoom {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Event, { nullable: false })
  event!: Event;

  @Column({ length: 100 })
  name!: string;

  @Column({ length: 255, nullable: true })
  location!: string | null;

  @Column({ type: 'integer' })
  capacity!: number;

  @Column({ type: 'integer', default: 0 })
  sortOrder!: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;

  @OneToMany(() => Session, (session) => session.room)
  sessions!: Session[];
}

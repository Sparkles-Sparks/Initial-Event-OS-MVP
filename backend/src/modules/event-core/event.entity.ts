import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type EventStatus =
  | 'PLANNING'
  | 'SALES_OPEN'
  | 'LIVE'
  | 'COMPLETED'
  | 'ARCHIVED';

@Entity({ name: 'events' })
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 255 })
  name!: string;

  @Column({ length: 255 })
  location!: string;

  @Column({ type: 'timestamptz' })
  startDate!: Date;

  @Column({ type: 'timestamptz' })
  endDate!: Date;

  @Column({ length: 10 })
  language!: string;

  @Column({ length: 64 })
  timezone!: string;

  @Column({ type: 'varchar', length: 32 })
  status!: EventStatus;

  @Column({ default: false })
  isActive!: boolean;

  @Column({ default: false })
  isTestMode!: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}

import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'event_versions' })
export class EventVersion {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', nullable: true })
  eventId!: string | null;

  @Column({ type: 'jsonb' })
  snapshot!: unknown;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}

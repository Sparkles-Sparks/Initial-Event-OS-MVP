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
import { HotelRoomType } from './hotel-room-type.entity';

@Entity({ name: 'hotels' })
export class Hotel {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Event, (event) => event.hotels, { nullable: false })
  event!: Event;

  @Column({ length: 200 })
  name!: string;

  @Column({ length: 255, nullable: true })
  addressLine1!: string | null;

  @Column({ length: 255, nullable: true })
  addressLine2!: string | null;

  @Column({ length: 120, nullable: true })
  city!: string | null;

  @Column({ length: 20, nullable: true })
  postalCode!: string | null;

  @Column({ length: 120, nullable: true })
  country!: string | null;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @OneToMany(() => HotelRoomType, (rt) => rt.hotel)
  roomTypes!: HotelRoomType[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}

import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Event } from '../event-core/event.entity';
import { Ticket } from '../ticketing/ticket.entity';
import { Hotel } from './hotel.entity';
import { HotelRoomType } from './hotel-room-type.entity';

export type HotelBookingStatus = 'CONFIRMED' | 'CANCELLED';

@Entity({ name: 'hotel_bookings' })
export class HotelBooking {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Event, { nullable: false })
  event!: Event;

  @ManyToOne(() => Ticket, { nullable: false })
  ticket!: Ticket;

  @ManyToOne(() => Hotel, { nullable: false })
  hotel!: Hotel;

  @ManyToOne(() => HotelRoomType, (rt) => rt.bookings, { nullable: false })
  roomType!: HotelRoomType;

  @Column({ type: 'date' })
  checkInDate!: string;

  @Column({ type: 'date' })
  checkOutDate!: string;

  @Column({ type: 'int' })
  nights!: number;

  @Column({ type: 'int' })
  pricePerNightCents!: number;

  @Column({ type: 'int' })
  totalPriceCents!: number;

  @Column({ type: 'varchar', length: 20, default: 'CONFIRMED' })
  status!: HotelBookingStatus;

  @Column({ type: 'text', nullable: true })
  notes!: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}

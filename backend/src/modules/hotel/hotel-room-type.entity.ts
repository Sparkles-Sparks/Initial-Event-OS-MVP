import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Hotel } from './hotel.entity';
import { HotelBooking } from './hotel-booking.entity';

@Entity({ name: 'hotel_room_types' })
export class HotelRoomType {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Hotel, (hotel) => hotel.roomTypes, { nullable: false })
  hotel!: Hotel;

  @Column({ length: 120 })
  name!: string;

  @Column({ type: 'int', default: 0 })
  totalRooms!: number;

  @Column({ type: 'int', default: 1 })
  maxGuests!: number;

  @Column({ type: 'int' })
  pricePerNightCents!: number;

  @Column({ default: true })
  isActive!: boolean;

  @OneToMany(() => HotelBooking, (b) => b.roomType)
  bookings!: HotelBooking[];

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}

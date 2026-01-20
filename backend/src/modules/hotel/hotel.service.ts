import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from '../event-core/event.entity';
import { Ticket } from '../ticketing/ticket.entity';
import { IntegrationService } from '../integration/integration.service';
import { Hotel } from './hotel.entity';
import { HotelRoomType } from './hotel-room-type.entity';
import { HotelBooking } from './hotel-booking.entity';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { CreateRoomTypeDto } from './dto/create-room-type.dto';
import { CreateBookingDto } from './dto/create-booking.dto';
import { CancelBookingDto } from './dto/cancel-booking.dto';

@Injectable()
export class HotelService {
  constructor(
    @InjectRepository(Event)
    private readonly eventRepository: Repository<Event>,
    @InjectRepository(Ticket)
    private readonly ticketRepository: Repository<Ticket>,
    @InjectRepository(Hotel)
    private readonly hotelRepository: Repository<Hotel>,
    @InjectRepository(HotelRoomType)
    private readonly roomTypeRepository: Repository<HotelRoomType>,
    @InjectRepository(HotelBooking)
    private readonly bookingRepository: Repository<HotelBooking>,
    private readonly integrationService: IntegrationService,
  ) {}

  private async getActiveEvent(): Promise<Event> {
    const active = await this.eventRepository.findOne({ where: { isActive: true } });
    if (!active) {
      throw new NotFoundException('No active event configured');
    }
    return active;
  }

  async createHotel(dto: CreateHotelDto): Promise<Hotel> {
    const event = await this.getActiveEvent();

    const hotel = this.hotelRepository.create({
      event,
      name: dto.name,
      addressLine1: dto.addressLine1 ?? null,
      addressLine2: dto.addressLine2 ?? null,
      city: dto.city ?? null,
      postalCode: dto.postalCode ?? null,
      country: dto.country ?? null,
      notes: dto.notes ?? null,
    });

    return this.hotelRepository.save(hotel);
  }

  async listHotels(): Promise<Hotel[]> {
    const event = await this.getActiveEvent();
    return this.hotelRepository.find({
      where: { event: { id: event.id } },
      relations: ['roomTypes'],
      order: { name: 'ASC' },
    });
  }

  async createRoomType(dto: CreateRoomTypeDto): Promise<HotelRoomType> {
    const event = await this.getActiveEvent();

    const hotel = await this.hotelRepository.findOne({
      where: { id: dto.hotelId, event: { id: event.id } },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel not found for active event');
    }

    const roomType = this.roomTypeRepository.create({
      hotel,
      name: dto.name,
      totalRooms: dto.totalRooms,
      maxGuests: dto.maxGuests,
      pricePerNightCents: dto.pricePerNightCents,
      isActive: dto.isActive ?? true,
    });

    return this.roomTypeRepository.save(roomType);
  }

  async listRoomTypes(hotelId?: string): Promise<HotelRoomType[]> {
    const event = await this.getActiveEvent();

    const where: any = { hotel: { event: { id: event.id } } };
    if (hotelId) {
      where.hotel.id = hotelId;
    }

    return this.roomTypeRepository.find({
      where,
      relations: ['hotel'],
      order: { name: 'ASC' },
    });
  }

  private calculateNights(checkInDate: string, checkOutDate: string): number {
    const inDate = new Date(checkInDate);
    const outDate = new Date(checkOutDate);

    if (isNaN(inDate.getTime()) || isNaN(outDate.getTime())) {
      throw new BadRequestException('Invalid check-in or check-out date');
    }

    if (outDate <= inDate) {
      throw new BadRequestException('Check-out date must be after check-in date');
    }

    const msPerDay = 24 * 60 * 60 * 1000;
    const diffDays = Math.round((outDate.getTime() - inDate.getTime()) / msPerDay);
    return diffDays;
  }

  async createBooking(dto: CreateBookingDto): Promise<HotelBooking> {
    const event = await this.getActiveEvent();

    const ticket = await this.ticketRepository.findOne({
      where: { id: dto.ticketId },
      relations: ['event', 'participant'],
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    if (ticket.event.id !== event.id) {
      throw new BadRequestException('Ticket does not belong to active event');
    }

    if (ticket.status === 'CANCELLED') {
      throw new BadRequestException('Cancelled ticket cannot be booked into a hotel');
    }

    const roomType = await this.roomTypeRepository.findOne({
      where: { id: dto.roomTypeId, hotel: { event: { id: event.id } } },
      relations: ['hotel'],
    });

    if (!roomType || !roomType.isActive) {
      throw new NotFoundException('Room type not found or inactive for active event');
    }

    // Enforce 1 ticket = 1 active booking
    const existingActive = await this.bookingRepository.findOne({
      where: { ticket: { id: ticket.id }, status: 'CONFIRMED' },
    });

    if (existingActive) {
      throw new BadRequestException('Ticket already has an active hotel booking');
    }

    const nights = this.calculateNights(dto.checkInDate, dto.checkOutDate);

    // Simple contingent: total CONFIRMED bookings for this room type across the event
    const usedRooms = await this.bookingRepository.count({
      where: { roomType: { id: roomType.id }, status: 'CONFIRMED' },
    });

    if (usedRooms >= roomType.totalRooms) {
      throw new BadRequestException('No rooms left in this room type');
    }

    const pricePerNightCents = dto.pricePerNightCentsOverride ?? roomType.pricePerNightCents;
    const totalPriceCents = pricePerNightCents * nights;

    const booking = this.bookingRepository.create({
      event,
      ticket,
      hotel: roomType.hotel,
      roomType,
      checkInDate: dto.checkInDate.substring(0, 10),
      checkOutDate: dto.checkOutDate.substring(0, 10),
      nights,
      pricePerNightCents,
      totalPriceCents,
      status: 'CONFIRMED',
      notes: null,
    });

    const saved = await this.bookingRepository.save(booking);

    await this.integrationService.enqueue(
      'hotel.booking.created',
      {
        bookingId: saved.id,
        eventId: event.id,
        ticketId: ticket.id,
        hotelId: roomType.hotel.id,
        roomTypeId: roomType.id,
        checkInDate: saved.checkInDate,
        checkOutDate: saved.checkOutDate,
        nights: saved.nights,
        totalPriceCents: saved.totalPriceCents,
        participantId: ticket.participant.id,
      },
      {
        eventId: event.id,
        source: 'hotel.createBooking',
      },
    );

    return saved;
  }

  async cancelBooking(dto: CancelBookingDto): Promise<HotelBooking> {
    const event = await this.getActiveEvent();

    const booking = await this.bookingRepository.findOne({
      where: { id: dto.bookingId, event: { id: event.id } },
      relations: ['ticket', 'hotel', 'roomType'],
    });

    if (!booking) {
      throw new NotFoundException('Booking not found for active event');
    }

    if (booking.status === 'CANCELLED') {
      return booking;
    }

    booking.status = 'CANCELLED';
    const saved = await this.bookingRepository.save(booking);

    await this.integrationService.enqueue(
      'hotel.booking.cancelled',
      {
        bookingId: saved.id,
        eventId: event.id,
        ticketId: saved.ticket.id,
        hotelId: saved.hotel.id,
        roomTypeId: saved.roomType.id,
      },
      {
        eventId: event.id,
        source: 'hotel.cancelBooking',
      },
    );

    return saved;
  }

  async listBookings(): Promise<HotelBooking[]> {
    const event = await this.getActiveEvent();
    return this.bookingRepository.find({
      where: { event: { id: event.id } },
      relations: ['ticket', 'hotel', 'roomType'],
      order: { checkInDate: 'ASC' },
    });
  }
}

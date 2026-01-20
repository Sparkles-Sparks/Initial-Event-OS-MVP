import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { HotelService } from './hotel.service';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { CreateRoomTypeDto } from './dto/create-room-type.dto';
import { CreateBookingDto } from './dto/create-booking.dto';
import { CancelBookingDto } from './dto/cancel-booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('hotel')
export class HotelController {
  constructor(private readonly hotelService: HotelService) {}

  @Post('hotels')
  async createHotel(@Body() dto: CreateHotelDto) {
    return this.hotelService.createHotel(dto);
  }

  @Get('hotels')
  async listHotels() {
    return this.hotelService.listHotels();
  }

  @Post('room-types')
  async createRoomType(@Body() dto: CreateRoomTypeDto) {
    return this.hotelService.createRoomType(dto);
  }

  @Get('room-types')
  async listRoomTypes(@Query('hotelId') hotelId?: string) {
    return this.hotelService.listRoomTypes(hotelId);
  }

  @Post('bookings')
  async createBooking(@Body() dto: CreateBookingDto) {
    return this.hotelService.createBooking(dto);
  }

  @Post('bookings/cancel')
  async cancelBooking(@Body() dto: CancelBookingDto) {
    return this.hotelService.cancelBooking(dto);
  }

  @Get('bookings')
  async listBookings() {
    return this.hotelService.listBookings();
  }
}

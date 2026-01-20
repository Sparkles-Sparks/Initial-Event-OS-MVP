import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { TicketingService } from './ticketing.service';
import { CreateTicketTypeDto } from './dto/create-ticket-type.dto';
import { RegisterTicketDto } from './dto/register-ticket.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('ticketing')
export class TicketingController {
  constructor(private readonly ticketingService: TicketingService) {}

  @Get('ticket-types')
  @UseGuards(JwtAuthGuard)
  async listTicketTypes() {
    return this.ticketingService.listTicketTypes();
  }

  @Post('ticket-types')
  @UseGuards(JwtAuthGuard)
  async createTicketType(@Body() dto: CreateTicketTypeDto) {
    return this.ticketingService.createTicketType(dto);
  }

  @Post('register')
  async registerTicket(@Body() dto: RegisterTicketDto) {
    return this.ticketingService.registerTicket(dto);
  }
}

import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CheckinService } from './checkin.service';
import { CheckinTicketDto } from './dto/checkin-ticket.dto';

@Controller('checkin')
export class CheckinController {
  constructor(private readonly checkinService: CheckinService) {}

  @Post('by-ticket')
  async checkinByTicket(@Body() dto: CheckinTicketDto) {
    return this.checkinService.checkinTicket(dto);
  }

  @Get('badge/:ticketId')
  async getBadge(@Param('ticketId') ticketId: string) {
    return this.checkinService.getBadgeForTicket(ticketId);
  }
}

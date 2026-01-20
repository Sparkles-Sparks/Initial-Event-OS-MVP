import { Controller, Get, UseGuards } from '@nestjs/common';
import { ReportingService } from './reporting.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('reporting')
export class ReportingController {
  constructor(private readonly reportingService: ReportingService) {}

  @Get('event-summary')
  async getEventSummary() {
    return this.reportingService.getEventSummary();
  }

  @Get('ticket-types')
  async getTicketTypeBreakdown() {
    return this.reportingService.getTicketTypeBreakdown();
  }

  @Get('sessions')
  async getSessionStats() {
    return this.reportingService.getSessionStats();
  }
}

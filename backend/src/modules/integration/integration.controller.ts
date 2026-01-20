import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { IntegrationService } from './integration.service';

@Controller('integration/events')
export class IntegrationController {
  constructor(private readonly integrationService: IntegrationService) {}

  @Get('pending')
  async getPending(
    @Query('limit') limit?: string,
    @Query('type') type?: string,
  ) {
    const parsedLimit = limit ? Math.max(1, Math.min(Number(limit), 200)) : 50;
    return this.integrationService.getPending(parsedLimit, type);
  }

  @Post(':id/ack')
  async ack(@Param('id') id: string) {
    return this.integrationService.ack(id);
  }

  @Post(':id/fail')
  async fail(@Param('id') id: string) {
    return this.integrationService.fail(id);
  }
}

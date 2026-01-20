import { Controller, Get } from '@nestjs/common';
import { SignageService } from './signage.service';

@Controller('signage')
export class SignageController {
  constructor(private readonly signageService: SignageService) {}

  @Get('rooms/now-next')
  async getRoomsNowNext() {
    return this.signageService.getRoomsNowNext();
  }

  @Get('sessions/occupancy')
  async getSessionOccupancy() {
    return this.signageService.getSessionOccupancy();
  }
}

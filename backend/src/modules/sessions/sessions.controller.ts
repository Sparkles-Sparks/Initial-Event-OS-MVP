import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { CreateSessionDto } from './dto/create-session.dto';
import { RegisterSessionDto } from './dto/register-session.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Post('rooms')
  async createRoom(@Body() dto: CreateRoomDto) {
    return this.sessionsService.createRoom(dto);
  }

  @Get('rooms')
  async listRooms() {
    return this.sessionsService.listRooms();
  }

  @Post()
  async createSession(@Body() dto: CreateSessionDto) {
    return this.sessionsService.createSession(dto);
  }

  @Get()
  async listSessions() {
    return this.sessionsService.listSessions();
  }

  @Post('register')
  async registerForSession(@Body() dto: RegisterSessionDto) {
    return this.sessionsService.registerForSession(dto);
  }
}

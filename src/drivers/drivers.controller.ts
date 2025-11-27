import { Controller, Post, Body, Get, Headers, UnauthorizedException } from '@nestjs/common'; // Adicione Get, Headers, UnauthorizedException
import { DriversService } from './drivers.service';

@Controller('auth/driver')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Post('register')
  register(@Body() body: any) {
    return this.driversService.register(body);
  }

  @Post('login')
  login(@Body() body: any) {
    return this.driversService.login(body.email, body.password);
  }

  // --- NOVO ENDPOINT ---
  @Get('profile')
  getProfile(@Headers('authorization') authHeader: string) {
    if (!authHeader) throw new UnauthorizedException('Token não informado');
    const token = authHeader.replace('Bearer ', '');
    return this.driversService.getProfile(token);
  }
}
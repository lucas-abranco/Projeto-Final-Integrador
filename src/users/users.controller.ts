import { Controller, Post, Body, Get, Headers, UnauthorizedException, Logger } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('auth')
export class UsersController {
  // 1. Criamos uma instância do Logger
  private readonly logger = new Logger(UsersController.name);

  constructor(private readonly usersService: UsersService) {}

  @Post('client/register')
  async registerClient(@Body() body: any) {
    // 2. Log quando a requisição bate aqui
    this.logger.log(`[CONTROLLER] Recebida tentativa de cadastro para: ${body.email}`);
    
    try {
      const result = await this.usersService.register({ ...body, role: 'client' });
      this.logger.log(`[CONTROLLER] Cadastro finalizado com sucesso para: ${body.email}`);
      return result;
    } catch (error) {
      this.logger.error(`[CONTROLLER] Erro ao cadastrar: ${error.message}`);
      throw error; // Re-lança o erro para o NestJS tratar o status HTTP
    }
  }

  @Post('client/login')
  async loginClient(@Body() body: any) {
    this.logger.log(`[CONTROLLER] Tentativa de login para: ${body.email}`);
    return this.usersService.login(body.email, body.password);
  }

  @Get('profile')
  async getProfile(@Headers('authorization') authHeader: string) {
    if (!authHeader) throw new UnauthorizedException('Token não informado');
    const token = authHeader.replace('Bearer ', '');
    return this.usersService.getProfile(token);
  }
}
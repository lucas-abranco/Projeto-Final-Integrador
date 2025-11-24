import { Injectable, UnauthorizedException, ConflictException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  // 1. Logger do Service
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(data: Partial<User>): Promise<User> {
    this.logger.log('[SERVICE] Iniciando registro...');

    // Validação
    if (!data.email || !data.password) {
        this.logger.warn('[SERVICE] Falha: Email ou senha ausentes');
        throw new BadRequestException('Email e senha são obrigatórios');
    }

    // Verifica existência
    this.logger.log(`[SERVICE] Verificando se ${data.email} já existe no banco...`);
    const existing = await this.usersRepository.findOne({ where: { email: data.email } });
    
    if (existing) {
        this.logger.warn(`[SERVICE] Email ${data.email} já existe!`);
        throw new ConflictException('Email já cadastrado');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const userToCreate = this.usersRepository.create({ 
        name: data.name,
        cpf: data.cpf,
        phone: data.phone,
        email: data.email,
        role: data.role || 'client',
        password: hashedPassword 
    });

    this.logger.log('[SERVICE] Objeto criado, tentando salvar no MySQL...');
    
    try {
        // Tenta salvar
        const savedUser = await this.usersRepository.save(userToCreate);
        this.logger.log(`[SERVICE] SUCESSO! Usuário salvo com ID: ${savedUser.id}`);
        return savedUser;
    } catch (error) {
        this.logger.error(`[SERVICE] ERRO CRÍTICO AO SALVAR NO BANCO: ${error.message}`, error.stack);
        throw error;
    }
  }

  async login(email: string, pass: string) {
    // ... Lógica de login (pode deixar como estava ou adicionar logs similares se quiser)
    if (!email || !pass) {
        throw new BadRequestException('Email e senha são necessários');
    }

    const user = await this.usersRepository.findOne({ where: { email } });
    if (!user) throw new UnauthorizedException('Credenciais inválidas');

    const isMatch = await bcrypt.compare(pass, user.password);
    if (!isMatch) throw new UnauthorizedException('Credenciais inválidas');

    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }

  async getProfile(token: string) {
    // ... Lógica de profile
    try {
      const decoded = this.jwtService.verify(token);
      const user = await this.usersRepository.findOne({ where: { id: decoded.sub } });
      if (!user) throw new UnauthorizedException('Usuário não encontrado');
      
      const { password, ...result } = user;
      return result;
    } catch (e) {
      throw new UnauthorizedException('Token inválido');
    }
  }
}
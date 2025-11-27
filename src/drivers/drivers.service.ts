import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Driver } from './driver.entity';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class DriversService {
  constructor(
    @InjectRepository(Driver) private repo: Repository<Driver>,
    private jwtService: JwtService,
  ) {}

  async register(data: Partial<Driver>) {
    // Validação manual para o TypeScript não reclamar
    if (!data.email || !data.password || !data.name || !data.cpf) {
        throw new BadRequestException('Dados obrigatórios faltando.');
    }

    const existing = await this.repo.findOne({ where: { email: data.email } });
    if (existing) throw new ConflictException('Email já cadastrado');

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const driver = this.repo.create({
        name: data.name,
        cpf: data.cpf,
        phone: data.phone,
        email: data.email,
        password: hashedPassword,
        vehicleType: data.vehicleType,
        licensePlate: data.licensePlate,
        cnh: data.cnh
    });

    return this.repo.save(driver);
  }

  async login(email: string, pass: string) {
    if (!email || !pass) {
        throw new BadRequestException('Email e senha necessários');
    }

    const driver = await this.repo.findOne({ where: { email } });
    if (!driver) throw new UnauthorizedException('Credenciais inválidas');

    const isMatch = await bcrypt.compare(pass, driver.password);
    if (!isMatch) throw new UnauthorizedException('Credenciais inválidas');

    const payload = { sub: driver.id, email: driver.email, role: 'driver' };
    return {
      access_token: this.jwtService.sign(payload),
      user: { ...driver, role: 'driver' },
    };
  }
  async getProfile(token: string) {
    try {
      const decoded = this.jwtService.verify(token);
      const driver = await this.repo.findOne({ where: { id: decoded.sub } });
      if (!driver) throw new UnauthorizedException('Motorista não encontrado');
      
      const { password, ...result } = driver;
      return { ...result, role: 'driver' }; // Forçamos o role para o front saber
    } catch (e) {
      throw new UnauthorizedException('Token inválido');
    }
  }

}

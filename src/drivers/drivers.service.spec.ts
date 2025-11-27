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
    // 1. Validação obrigatória para o TypeScript entender que existem
    if (!data.email || !data.password || !data.name || !data.cpf) {
        throw new BadRequestException('Dados obrigatórios faltando (Nome, Email, Senha, CPF)');
    }

    const existing = await this.repo.findOne({ where: { email: data.email } });
    if (existing) throw new ConflictException('Email já cadastrado');

    // 2. Criptografia
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // 3. Criação explícita do objeto (resolve o erro de Overload)
    const driver = this.repo.create({
        name: data.name,
        cpf: data.cpf,
        phone: data.phone,
        email: data.email,
        vehicleType: data.vehicleType,
        licensePlate: data.licensePlate,
        cnh: data.cnh,
        password: hashedPassword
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
}

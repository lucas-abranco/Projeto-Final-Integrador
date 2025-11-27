import { Injectable, Inject, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientProxy } from '@nestjs/microservices';
import { Payment } from './entities/payment.entity';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    @InjectRepository(Payment) private paymentRepo: Repository<Payment>,
    @Inject('ORDERS_SERVICE') private rabbitClient: ClientProxy,
  ) {}

  async processPayment(data: any) {
    this.logger.log(`Processando pagamento para o pedido: ${data.orderId} | Valor: ${data.total}`);

    // 1. Cria registro de pagamento PENDENTE
    const payment = this.paymentRepo.create({
      orderId: data.orderId,
      userId: data.userId,
      amount: data.total,
      status: 'PENDING',
    });
    await this.paymentRepo.save(payment);

    // 2. Simula tempo de processamento (ex: contato com banco)
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 3. Aprova (Simulação: sempre aprova)
    payment.status = 'APPROVED';
    await this.paymentRepo.save(payment);
    this.logger.log(`Pagamento APROVADO para o pedido: ${data.orderId}`);

    // 4. Emite evento de volta para quem interessar (ms-orders)
    this.rabbitClient.emit('payment_approved', {
      orderId: data.orderId,
      status: 'APPROVED',
    });
  }
}
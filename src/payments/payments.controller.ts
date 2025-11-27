import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { PaymentsService } from './payments.service';

@Controller()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  // Escuta o evento 'order_created' vindo do RabbitMQ
  @EventPattern('order_created')
  async handleOrderCreated(@Payload() data: any) {
    await this.paymentsService.processPayment(data);
  }
}
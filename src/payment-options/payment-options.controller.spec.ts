import { Test, TestingModule } from '@nestjs/testing';
import { PaymentOptionsController } from './payment-options.controller';

describe('PaymentOptionsController', () => {
  let controller: PaymentOptionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymentOptionsController],
    }).compile();

    controller = module.get<PaymentOptionsController>(PaymentOptionsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

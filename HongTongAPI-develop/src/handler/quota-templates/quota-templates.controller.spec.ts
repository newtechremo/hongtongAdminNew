import { Test, TestingModule } from '@nestjs/testing';
import { QuotaTemplatesController } from './quota-templates.controller';
import { QuotaTemplatesService } from './quota-templates.service';

describe('QuotaTemplatesController', () => {
  let controller: QuotaTemplatesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [QuotaTemplatesController],
      providers: [QuotaTemplatesService],
    }).compile();

    controller = module.get<QuotaTemplatesController>(QuotaTemplatesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

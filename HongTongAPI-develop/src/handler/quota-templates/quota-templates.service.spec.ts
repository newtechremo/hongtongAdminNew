import { Test, TestingModule } from '@nestjs/testing';
import { QuotaTemplatesService } from './quota-templates.service';

describe('QuotaTemplatesService', () => {
  let service: QuotaTemplatesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [QuotaTemplatesService],
    }).compile();

    service = module.get<QuotaTemplatesService>(QuotaTemplatesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

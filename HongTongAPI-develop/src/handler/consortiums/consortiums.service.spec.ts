import { Test, TestingModule } from '@nestjs/testing';
import { ConsortiumsService } from './consortiums.service';

describe('ConsortiumsService', () => {
  let service: ConsortiumsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ConsortiumsService],
    }).compile();

    service = module.get<ConsortiumsService>(ConsortiumsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

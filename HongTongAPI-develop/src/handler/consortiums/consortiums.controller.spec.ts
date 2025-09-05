import { Test, TestingModule } from '@nestjs/testing';
import { ConsortiumsController } from './consortiums.controller';
import { ConsortiumsService } from './consortiums.service';

describe('ConsortiumsController', () => {
  let controller: ConsortiumsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ConsortiumsController],
      providers: [ConsortiumsService],
    }).compile();

    controller = module.get<ConsortiumsController>(ConsortiumsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});

import { Controller } from '@nestjs/common';
import { ConsortiumsService } from './consortiums.service';
import { ApiTags } from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/consortiums'])
@Controller({ version: '1', path: RESOURCE_ENUM['/consortiums'] })
export class ConsortiumsController {
  constructor(private readonly consortiumsService: ConsortiumsService) {}
}

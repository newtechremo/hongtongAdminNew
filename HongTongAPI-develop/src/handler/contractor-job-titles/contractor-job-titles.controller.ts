import { Controller } from '@nestjs/common';
import { ContractorJobTitlesService } from './contractor-job-titles.service';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';
import { ApiTags } from '@nestjs/swagger';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/contractor-job-titles'])
@Controller({ version: '1', path: RESOURCE_ENUM['/contractor-job-titles'] })
export class ContractorJobTitlesController {
  constructor(
    private readonly contractorJobTitlesService: ContractorJobTitlesService,
  ) {}
}

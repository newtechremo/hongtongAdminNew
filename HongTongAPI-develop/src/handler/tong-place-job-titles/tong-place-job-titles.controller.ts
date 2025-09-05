import { Controller } from '@nestjs/common';
import { TongPlaceJobTitlesService } from './tong-place-job-titles.service';
import { ApiTags } from '@nestjs/swagger';
import { RESOURCE_ENUM } from '../../settings/QuotaManager';

@ApiTags(RESOURCE_ENUM['/v1'], RESOURCE_ENUM['/tong-place-job-titles'])
@Controller({ version: '1', path: RESOURCE_ENUM['/tong-place-job-titles'] })
export class TongPlaceJobTitlesController {
  constructor(
    private readonly tongPlaceJobTitlesService: TongPlaceJobTitlesService,
  ) {}
}

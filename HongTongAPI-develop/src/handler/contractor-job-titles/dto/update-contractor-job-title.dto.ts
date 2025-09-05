import { PartialType } from '@nestjs/swagger';
import { CreateContractorJobTitleDto } from './create-contractor-job-title.dto';

export class UpdateContractorJobTitleDto extends PartialType(
  CreateContractorJobTitleDto,
) {}

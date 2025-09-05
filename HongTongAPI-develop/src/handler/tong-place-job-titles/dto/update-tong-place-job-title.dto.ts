import { PartialType } from '@nestjs/swagger';
import { CreateTongPlaceJobTitleDto } from './create-tong-place-job-title.dto';

export class UpdateTongPlaceJobTitleDto extends PartialType(
  CreateTongPlaceJobTitleDto,
) {}

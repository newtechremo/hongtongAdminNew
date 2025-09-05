import { PartialType } from '@nestjs/swagger';
import { CreateQuotaTemplateDto } from './create-quota-template.dto';

export class UpdateQuotaTemplateDto extends PartialType(
  CreateQuotaTemplateDto,
) {}

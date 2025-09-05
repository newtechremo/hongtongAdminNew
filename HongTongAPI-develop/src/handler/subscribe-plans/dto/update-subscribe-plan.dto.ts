import { PartialType } from '@nestjs/swagger';
import { CreateSubscribePlanDto } from './create-subscribe-plan.dto';

export class UpdateSubscribePlanDto extends PartialType(
  CreateSubscribePlanDto,
) {}

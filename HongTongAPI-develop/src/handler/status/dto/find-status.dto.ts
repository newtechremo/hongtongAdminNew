import { HealthStatusEnum } from '../enums/health-status-enum';
import { IsEnum, IsOptional } from 'class-validator';
import { PageNation } from '../../../base/pageNation';

export class FindAllStatusDto extends PageNation {
  @IsOptional()
  @IsEnum(HealthStatusEnum)
  healthStatus?: HealthStatusEnum;
}
export class FindAllNormalAnnouncementsStatusDto extends PageNation {}

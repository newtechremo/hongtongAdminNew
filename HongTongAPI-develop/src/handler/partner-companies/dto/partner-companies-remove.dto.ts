import { IsUUID } from 'class-validator';

export class PartnerCompaniesRemoveDto {
  @IsUUID(4)
  partnerCompanyUUID: string;
  @IsUUID(4)
  ownerUUID: string;
}

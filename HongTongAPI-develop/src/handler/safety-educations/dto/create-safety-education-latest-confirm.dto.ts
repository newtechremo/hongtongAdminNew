import { HongTongPermissionProfileEntity } from '../../../base/hongTongBaseEntity';
import { ContractorDocument } from '../../contractors/schemas/contractor.schema';
import { PartnerCompanyDocument } from '../../partner-companies/schemas/partner-company.schema';
import { TongPlaceDocument } from '../../tong-places/schemas/tongPlace.schema';
import { User } from '../../users/entities/user.entity';
import { SafetyEducationDocument } from '../schemas/safety-education.schema';

export class CreateSafetyEducationLatestConfirmDto {
  contractor?: ContractorDocument;
  partnerCompany?: PartnerCompanyDocument;
  tongPlace: TongPlaceDocument;
  user: User;
  permissionProfile: HongTongPermissionProfileEntity;
  safetyEducation: SafetyEducationDocument;

  constructor(params?: {
    contractor?: ContractorDocument;
    partnerCompany?: PartnerCompanyDocument;
    tongPlace: TongPlaceDocument;
    user: User;
    permissionProfile: HongTongPermissionProfileEntity;
    safetyEducation: SafetyEducationDocument;
  }) {
    if (params) {
      this.user = params.user;
      this.permissionProfile = params.permissionProfile;
      if (params.contractor) this.contractor = params.contractor;
      if (params.partnerCompany) this.partnerCompany = params.partnerCompany;
      this.tongPlace = params.tongPlace;
      this.safetyEducation = params.safetyEducation;
    }
  }
}

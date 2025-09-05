import { FindOptionsSelect } from 'typeorm';
import { EmployeeFeedback } from '../entities/employee-feedback.entity';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';
import { TongPlaceDefaultSelect } from '../../tong-places/constants/tong-place.default-select';
import { ContractorDefaultSelect } from '../../contractors/constants/contractor.default-select';
import { PartnerCompanyDefaultSelect } from '../../partner-companies/constants/partner-company.default-select';
import {
  AfterEmployeeFeedBackDefaultSelect,
  BeforeEmployeeFeedBackDefaultSelect,
} from './employee-feedback.default-select';
import { FileDefaultSelect } from '../../files/constants/file.default-select';

export const EmployeeFeedBackAllRelationSelect: FindOptionsSelect<EmployeeFeedback> =
  {
    id: true,
    uuid: true,
    isProcessing: true,
    isPublic: true,
    content: true,
    place: true,
    riskType: true,
    permissionProfileUUID: true,
    permissionProfileType: true,
    authorUUID: true,
    tongPlaceUUID: true,
    contractorUUID: true,
    partnerCompanyUUID: true,
    beforeFeedBackUUID: true,
    afterFeedBackUUID: true,
    images: FileDefaultSelect,
    author: UserWithProfileWithOutPasswordSelect,
    tongPlace: TongPlaceDefaultSelect,
    contractor: ContractorDefaultSelect,
    partnerCompany: PartnerCompanyDefaultSelect,
    beforeFeedBack: BeforeEmployeeFeedBackDefaultSelect,
    afterFeedBack: AfterEmployeeFeedBackDefaultSelect,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const EmployeeFeedBackAllRelationForDeleteSelect: FindOptionsSelect<EmployeeFeedback> =
  {
    id: true,
    uuid: true,
    isProcessing: true,
    isPublic: true,
    content: true,
    place: true,
    riskType: true,
    permissionProfileUUID: true,
    permissionProfileType: true,
    authorUUID: true,
    tongPlaceUUID: true,
    contractorUUID: true,
    partnerCompanyUUID: true,
    beforeFeedBackUUID: true,
    afterFeedBackUUID: true,
    images: FileDefaultSelect,
    partnerCompany: PartnerCompanyDefaultSelect,
    beforeFeedBack: BeforeEmployeeFeedBackDefaultSelect,
    afterFeedBack: AfterEmployeeFeedBackDefaultSelect,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };

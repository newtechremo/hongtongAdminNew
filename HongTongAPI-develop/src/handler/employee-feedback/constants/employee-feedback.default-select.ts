import { FindOptionsSelect } from 'typeorm';
import { EmployeeFeedback } from '../entities/employee-feedback.entity';
import { FileDefaultSelect } from '../../files/constants/file.default-select';

export const EmployeeFeedBackDefaultSelect: FindOptionsSelect<EmployeeFeedback> =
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
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const BeforeEmployeeFeedBackDefaultSelect: FindOptionsSelect<EmployeeFeedback> =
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
    afterFeedBackUUID: true,
    images: FileDefaultSelect,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };
export const AfterEmployeeFeedBackDefaultSelect: FindOptionsSelect<EmployeeFeedback> =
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
    beforeFeedBackUUID: true,
    images: FileDefaultSelect,
    createdAt: true,
    updatedAt: true,
    deletedAt: true,
  };

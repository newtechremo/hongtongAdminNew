import { UserWithoutPasswordSelect } from '../../users/constants/user.default-select';
import { TongPlace } from '../entities/tong-place.entity';
import { TongPlaceDefaultSelect } from './tong-place.default-select';
import { FindOptionsSelect } from 'typeorm';
import { PaymentsWithALLRelationSelect } from '../../payments/constants/payments.relation-select';
import { ContractorDefaultSelect } from '../../contractors/constants/contractor.default-select';
import { UserWithProfileWithOutPasswordSelect } from '../../users/constants/user.relation-select';
import { ContractorWithOwnerWithProfileSelect } from '../../contractors/constants/contractor.relation-select';

export const TongPlaceWithOwnerSelect: FindOptionsSelect<TongPlace> = {
  ...TongPlaceDefaultSelect,
  owner: UserWithoutPasswordSelect,
};
export const TongPlaceWithPaymentsSelect: FindOptionsSelect<TongPlace> = {
  ...TongPlaceDefaultSelect,
  payments: PaymentsWithALLRelationSelect,
};
export const TongPlaceWithContractorSelect: FindOptionsSelect<TongPlace> = {
  ...TongPlaceDefaultSelect,
  contractor: ContractorDefaultSelect,
};
export const TongPlaceWithOwnerAndProfileSelect: FindOptionsSelect<TongPlace> =
  {
    ...TongPlaceDefaultSelect,
    owner: UserWithProfileWithOutPasswordSelect,
  };

export const TongPlaceForAttendanceCalibrationDefaultSelect: FindOptionsSelect<TongPlace> =
  {
    id: true,
    uuid: true,
    deletedAt: true,
    industryClassification: true,
    name: true,
    state: true,
    allowState: true,
    initializationState: true,
    placeClassification: true,
    contractorName: true,
    affiliatedCompany: true,
    businessRegisterNumber: true,
    dunsNumber: true,
    tongPlaceNumber: true,
    locale: true,
    constructionType: true,
    constructionAmount: true,
    timeZoneLocale: true,
    ownerUUID: true,
    contractor: ContractorDefaultSelect,
  };

export const TongPlaceWithContractorAndOwnersSelect: FindOptionsSelect<TongPlace> =
  {
    ...TongPlaceDefaultSelect,
    contractor: ContractorWithOwnerWithProfileSelect,
    owner: UserWithoutPasswordSelect,
  };

import { FindOptionsSelect } from 'typeorm';
import { PartnerCompany } from '../entities/partner-company.entity';
import { PartnerCompanyDefaultSelect } from './partner-company.default-select';
import { ContractorDefaultSelect } from '../../contractors/constants/contractor.default-select';

export const PartnerCompanyWithContractorSelect: FindOptionsSelect<PartnerCompany> =
  {
    ...PartnerCompanyDefaultSelect,
    contractor: ContractorDefaultSelect,
  };
export const PartnerCompanyWithTeamListSelect: FindOptionsSelect<PartnerCompany> =
  {
    ...PartnerCompanyDefaultSelect,
    partnerCompanyTeamList: true,
  };

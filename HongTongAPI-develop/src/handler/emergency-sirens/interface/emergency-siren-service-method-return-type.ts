import { Types } from 'mongoose';
import { EmergencySirenDocument } from '../schemas/emergency-siren.schema';

export type evacueeCountAggregationResultItemBaseType = {
  totalTargetCount: number;
  evacueeCount: number;
  NonEvacueeCount: number;
};
export type evacueeCountAggregationResultItemType =
  evacueeCountAggregationResultItemBaseType & {
    _id: Types.ObjectId;
  };
export type findEmergencySirenDocumentsReturnType = EmergencySirenDocument &
  Omit<evacueeCountAggregationResultItemType, '_id'>;

export type contractorEvacueeCountResultItemType =
  evacueeCountAggregationResultItemBaseType & {
    contractorUUID: string;
  };
export type partnerCompanyEvacueeCountResultItemType =
  evacueeCountAggregationResultItemBaseType & {
    partnerCompanyUUID: string;
  };
export type findOneEmergencySirenDocumentForDetailReturnType = {
  emergencySiren: EmergencySirenDocument;
  contractorAggregate?: Array<contractorEvacueeCountResultItemType>;
  partnerCompanyAggregate: Array<partnerCompanyEvacueeCountResultItemType>;
};
export type contractorEvacueeCountReformatItemType =
  contractorEvacueeCountResultItemType & {
    name: string;
  };
export type PartnerCompanyEvacueeCountReformatItemType =
  partnerCompanyEvacueeCountResultItemType & {
    name: string;
  };

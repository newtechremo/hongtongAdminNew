import { TONG_PLACE_CONTRACTOR } from '../enum/tong-place-contractor.enum';
import { TONG_PLACE_INDUSTRY } from '../enum/tong-place-industry.enum';
import { TIME_ZONE } from '../enum/tong-place-time-zone';
import { TONG_PLACE_TYPE } from '../enum/tong-place-type.enum';
import { TongPlaceStateType } from '../enum/tong-place-state.enum';
import { PERMISSION_STATE } from '../../../settings/QuotaManager';

export interface ITongPlace {
  state: TongPlaceStateType;
  allowState: PERMISSION_STATE;
  allowStateSorting: number;
  initializationState: number;
  industryClassification: TONG_PLACE_INDUSTRY;
  name: string;
  placeImg?: string;
  businessRegisterNumberImg?: string;
  placeClassification: TONG_PLACE_CONTRACTOR;
  contractorName?: string;
  affiliatedCompany?: string;
  businessRegisterNumber?: string;
  dunsNumber?: string;
  constructionStartDate: Date;
  constructionEndDate: Date;
  address: string;
  addressDetail?: string;
  longitude?: number;
  latitude?: number;
  tongPlaceNumber: string;
  locale: string;
  constructionType: TONG_PLACE_TYPE;
  constructionAmount: number;
  timeZoneLocale: TIME_ZONE;
  useSystemLeave: boolean;
  // 산재 개시 번호는 없어질 수 있음
  workersCompensationClaimNumber?: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { BaseParanoidResponse } from '../../../base/responseBaseClass';
import { TONG_PLACE_INDUSTRY } from '../enum/tong-place-industry.enum';
import { TONG_PLACE_CONTRACTOR } from '../enum/tong-place-contractor.enum';
import { TONG_PLACE_TYPE } from '../enum/tong-place-type.enum';
import {
  getKenAndValueArrayFromEnum,
  getKeysFromEnum,
} from '../../../utils/EnumUtil';
import {
  generateGFMTable,
  lineBreakFromMD,
} from '../../../utils/MarkDownUtils';
import { TIME_ZONE } from '../enum/tong-place-time-zone';
import {
  TongPlaceStateEnum,
  TongPlaceStateType,
} from '../enum/tong-place-state.enum';
import { PaymentDefaultSuccessResponse } from '../../payments/responses/payment.success.response';
import { ContractorDefaultSuccessResponse } from '../../contractors/responses/contractor.success.response';
import {
  INITIALIZATION_STATE,
  PERMISSION_STATE,
} from '../../../settings/QuotaManager';
import { InitializationTypeEnum } from '../../scehdule-queue/initialization.processor';

export class TongPlaceDefaultSuccessResponse extends BaseParanoidResponse {
  @ApiProperty({
    description: `현장의 공사 진행 상태.${lineBreakFromMD}
    처음 공사 시작일 과 공사 마감일이 설정 안된 상태는 ${
      TongPlaceStateEnum.NOT_STARTED
    } 이다.${lineBreakFromMD}
    constructionStartDate(공사 시작 날짜)부터 constructionEndDate(공사 마감 날짜) 까지는 ${
      TongPlaceStateEnum.IN_OPERATION
    } 이다.${lineBreakFromMD}
    constructionEndDate 가 지난 경우는 ${
      TongPlaceStateEnum.COMPLETED
    } 상태이고${lineBreakFromMD}
    중간에 중단 요청을 한경우는 ${
      TongPlaceStateEnum.STOPPED
    } 이다.${lineBreakFromMD}
    ${generateGFMTable([
      ['가능한 상태.'],
      getKeysFromEnum(TongPlaceStateEnum),
    ])}`,
    required: true,
    nullable: false,
  })
  state: TongPlaceStateType;
  @ApiProperty({
    description: `현장 허용 상태 ${generateGFMTable([
      ['키', '설명 '],
      ...getKenAndValueArrayFromEnum(PERMISSION_STATE),
    ])}`,
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  allowState: PERMISSION_STATE;
  @ApiProperty({
    description: `현장 허용 상태 sorting용 컬럼${lineBreakFromMD}
    REQUESTED:0, ALLOWED:1, DISALLOWED:2`,
    required: true,
    nullable: false,
    enum: PERMISSION_STATE,
  })
  allowStateSorting: number;
  @ApiProperty({
    description: `초기화 작업 진행 상태.${lineBreakFromMD}
    ${generateGFMTable([
      ['key', 'description'],
      getKenAndValueArrayFromEnum(INITIALIZATION_STATE),
    ])}
    
    각각 완료된 여부를 나타낸다. 전부 완료된 경우는 INITIALIZATION_STATE.ALL_INITIALIZED: ${
      INITIALIZATION_STATE.ALL_INITIALIZED
    } 이다.`,
    required: true,
    nullable: false,
    enum: INITIALIZATION_STATE,
  })
  initializationState: INITIALIZATION_STATE;
  @ApiProperty({
    description: `산업 구분`,
    required: true,
    nullable: false,
  })
  industryClassification: TONG_PLACE_INDUSTRY;
  @ApiProperty({
    description: `현장 이름`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `현장 사진`,
    required: true,
    nullable: false,
  })
  placeImg: string;
  @ApiProperty({
    description: `사업자 등록증 이미지`,
    required: false,
    nullable: true,
  })
  businessRegisterNumberImg: string;
  @ApiProperty({
    description: `현장 구분`,
    required: true,
    nullable: false,
  })
  placeClassification: TONG_PLACE_CONTRACTOR;
  @ApiProperty({
    description: `시공사 이름`,
    required: false,
    nullable: true,
  })
  contractorName?: string;
  @ApiProperty({
    description: `시공사 이름`,
    required: false,
    nullable: true,
  })
  affiliatedCompany?: string;
  @ApiProperty({
    description: `사업자 등록 번호`,
    required: true,
    nullable: false,
  })
  businessRegisterNumber: string;
  @ApiProperty({
    description: `D-U-N-S(Data Universal Numbering System) 번호`,
    required: false,
    nullable: true,
  })
  dunsNumber?: string;
  @ApiProperty({
    description: `공사 시작 날짜`,
    required: true,
    nullable: false,
  })
  constructionStartDate: Date;
  @ApiProperty({
    description: `공사 종료 날짜`,
    required: true,
    nullable: false,
  })
  constructionEndDate: Date;
  @ApiProperty({
    description: `현장 주소`,
    required: true,
    nullable: false,
  })
  address: string;
  @ApiProperty({
    description: `현장 주소 상세`,
    required: false,
    nullable: true,
  })
  addressDetail?: string;
  @ApiProperty({
    description: `주소 경도`,
    required: false,
    nullable: true,
  })
  longitude?: number;
  @ApiProperty({
    description: `주소 위도`,
    required: false,
    nullable: true,
  })
  latitude?: number;
  @ApiProperty({
    description: `현장 전화번호, 팩스번호`,
    required: true,
    nullable: false,
  })
  tongPlaceNumber: string;
  @ApiProperty({
    description: `현장 locale`,
    required: true,
    nullable: false,
  })
  locale: string;
  @ApiProperty({
    description: `현장 공사 종류`,
    required: true,
    nullable: false,
  })
  constructionType: TONG_PLACE_TYPE;
  @ApiProperty({
    description: `공사 금액 (백만원)`,
    required: true,
    nullable: false,
  })
  constructionAmount: number;
  @ApiProperty({
    description: `Intl, IANA 에서 지원하는 time zone. ${generateGFMTable([
      ['키', '값'],
      ...getKenAndValueArrayFromEnum(TIME_ZONE),
    ])}`,
    required: true,
    nullable: false,
  })
  timeZoneLocale: TIME_ZONE;
  @ApiProperty({
    description: `산재 개시 번호`,
    required: false,
    nullable: true,
  })
  workersCompensationClaimNumber?: string;
  @ApiProperty({
    description: '엔티티 버전',
    required: true,
    nullable: false,
  })
  version: number;
  @ApiProperty({
    description: 'ownerUUID',
    required: true,
    nullable: false,
  })
  ownerUUID: string;
}
export class FindTongPlaceDefaultSuccessResponse extends TongPlaceDefaultSuccessResponse {
  @ApiProperty({
    description: `해당 현장의 최신 결제 내역.`,
    required: true,
    nullable: true,
  })
  latestPayment: PaymentDefaultSuccessResponse;
}
export class ModifyTongPlaceDefaultSuccessResponse {
  @ApiProperty({
    description: `수정된 현장.`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: `해당 현장의 최신 결제 내역.`,
    required: true,
    nullable: true,
  })
  latestPayment: PaymentDefaultSuccessResponse;
}

export class TongPlaceWithContractor {
  @ApiProperty({
    description: `현장`,
    required: true,
    nullable: false,
    type: () => TongPlaceDefaultSuccessResponse,
  })
  tongPlace: TongPlaceDefaultSuccessResponse;
  @ApiProperty({
    description: `현장에 연결된 시공사`,
    required: true,
    nullable: false,
    type: () => ContractorDefaultSuccessResponse,
  })
  contractor: ContractorDefaultSuccessResponse;
}

export class SearchTongPlaceSuccessResponse {
  @ApiProperty({
    description: `검색된 현장`,
    required: true,
    nullable: false,
    type: () => [TongPlaceWithContractor],
  })
  tongPlace: TongPlaceWithContractor[];
  @ApiProperty({
    description: `count`,
    required: true,
    nullable: false,
  })
  count: number;
}

export class DuplicateCheckResponse {
  @ApiProperty({
    description: `message${lineBreakFromMD}
    사용하고 있는 번호라면 already used business register number.${lineBreakFromMD}
    사용하고 있지 않는 번호라면 null 반환.`,
    required: true,
    nullable: false,
  })
  message: string;
}

import { ApiProperty, OmitType, PickType } from '@nestjs/swagger';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../../documents/schemas/review-item.schema';
import { PointDocument } from '../schemas/point.schema';
import { MongoDBModelBaseResponse } from '../../../base/responseBaseClass';
import { EmergencySirenSettingDefaultSuccessResponse } from './emergency-sirens.success.response';

export class EmergencySirenSuccessBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `시공사 uuid`,
    required: false,
    nullable: false,
  })
  contractorUUID?: string;
  @ApiProperty({
    description: `현장 uuid`,
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
  @ApiProperty({
    description: `위급사이렌 발동자 user uuid.`,
    required: true,
    nullable: false,
  })
  initiatorUUID: string;
  @ApiProperty({
    description: `위급 사이렌 발동자의 권한 프로필의 uuid`,
    required: true,
    nullable: false,
  })
  initiatorPermissionProfileUUID: string;
  @ApiProperty({
    description: `위급 사이렌 발동자의 권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  initiatorPermissionProfileType: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `사고 위치 나타내는 텍스트. optional`,
    required: false,
    nullable: false,
  })
  accidentLocationDescription?: string;
  @ApiProperty({
    description: `사고 위치 나타내는 좌표. optional`,
    required: false,
    nullable: false,
  })
  accidentLocation?: PointDocument;
  @ApiProperty({
    description: `사고 진행 상태`,
    required: true,
    nullable: false,
  })
  accidentStateName: string;
  @ApiProperty({
    description: `사고 진행 상태 숫자`,
    required: true,
    nullable: false,
  })
  accidentState: number;
  @ApiProperty({
    description: `상황 종료자의 user uuid.`,
    required: false,
    nullable: false,
  })
  situationTerminatorUUID?: string;
  @ApiProperty({
    description: `상황 종료자 권한 프로필의 uuid`,
    required: false,
    nullable: false,
  })
  situationTerminatorPermissionProfileUUID?: string;
  @ApiProperty({
    description: `상황 종료자의 권한 프로필의 종류(현장,협력사,시공사)`,
    required: false,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  situationTerminatorPermissionProfileType?: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `발동시간. 타임존 적용된 UTC 0 시간`,
    required: true,
    nullable: false,
  })
  initiatedAtLocal: Date;
  @ApiProperty({
    description: `발동시간. 타임존 미적용된 UTC 0 시간`,
    required: true,
    nullable: false,
  })
  initiatedAtUTC: Date;
  @ApiProperty({
    description: `발동 종료된 시간. 타임존 적용된 UTC 0 시간`,
    required: false,
    nullable: false,
  })
  terminatedAtLocal?: Date;
  @ApiProperty({
    description: `발동 종료된 시간.. 타임존 적용된 UTC 0 시간`,
    required: false,
    nullable: false,
  })
  terminatedAtUTC?: Date;

  @ApiProperty({
    description: `삭제된 시간`,
    required: false,
    nullable: true,
  })
  deletedAt?: Date | null;
}
export class EmergencySirenMappingUUIDDataResponse extends EmergencySirenSuccessBaseResponse {
  @ApiProperty({
    description: `삭제된 시간`,
    required: true,
    nullable: false,
  })
  tongPlaceName: string;
  @ApiProperty({
    description: `발동자 이름`,
    required: false,
    nullable: false,
  })
  initiatorName?: string;
  @ApiProperty({
    description: `발동자 전화번호(권한 프로필에 세팅된)`,
    required: false,
    nullable: false,
  })
  initiatorPhone?: string;
  @ApiProperty({
    description: `발동자 직책직종`,
    required: false,
    nullable: false,
  })
  initiatorJobTitle?: string;
  @ApiProperty({
    description: `발동자 소속`,
    required: false,
    nullable: false,
  })
  initiatorAffiliatedCompany?: string;
  @ApiProperty({
    description: `상황 종료시킨 사람 이름`,
    required: true,
    nullable: false,
  })
  situationTerminatorName?: string;
  @ApiProperty({
    description: `상황 종료시킨 사람 전화번호(권한 프로필에 세팅된)`,
    required: false,
    nullable: false,
  })
  situationTerminatorPhone?: string;
  @ApiProperty({
    description: `상황 종료시킨 사람 직책직종`,
    required: true,
    nullable: false,
  })
  situationTerminatorJobTitle?: string;
  @ApiProperty({
    description: `상황 종료시킨 사람 소속`,
    required: false,
    nullable: false,
  })
  situationTerminatorAffiliatedCompany?: string;
}
export class FindEmergencySirenSuccessBaseResponse extends OmitType(
  EmergencySirenMappingUUIDDataResponse,
  ['deletedAt'],
) {}
export class FindEmergencySirenWithAggregatedEscapeTargetCountItemResponse extends FindEmergencySirenSuccessBaseResponse {
  @ApiProperty({
    description: `총 대상자 수.`,
    required: true,
    nullable: false,
  })
  totalTargetCount: number;
  @ApiProperty({
    description: `대피완료자 수`,
    required: true,
    nullable: false,
  })
  evacueeCount: number;
  @ApiProperty({
    description: `대피 완료하지 못한 사람 수`,
    required: true,
    nullable: false,
  })
  NonEvacueeCount: number;
}
export class FindEmergencySirensWithAggregatedEscapeTargetCountSuccessResponse {
  @ApiProperty({
    description: `대피 대상자 수 포함된 위급 사이렌 리스트`,
    required: true,
    nullable: false,
    type: () => [FindEmergencySirenWithAggregatedEscapeTargetCountItemResponse],
  })
  list: Array<FindEmergencySirenWithAggregatedEscapeTargetCountItemResponse>;

  @ApiProperty({
    description: `위급사이렌 설정 데이터.`,
    required: true,
    nullable: false,
    type: () => EmergencySirenSettingDefaultSuccessResponse,
  })
  setting: EmergencySirenSettingDefaultSuccessResponse;

  @ApiProperty({
    description: `조회 조건에 해당하는 위급사이렌 문서 총 갯수.`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}
export class GetEmergencySirenForStateResponse extends PickType(
  EmergencySirenSuccessBaseResponse,
  [
    '_id',
    'contractorUUID',
    'tongPlaceUUID',
    'accidentStateName',
    'accidentState',
    'createdAt',
    'updatedAt',
    'deletedAt',
  ],
) {}

export class GetEmergencySirenForFirstCheckResponse extends PickType(
  EmergencySirenMappingUUIDDataResponse,
  [
    '_id',
    'contractorUUID',
    'tongPlaceUUID',
    'tongPlaceName',
    'initiatorName',
    'initiatorPhone',
    'initiatorJobTitle',
    'initiatorAffiliatedCompany',
    'initiatorUUID',
    'initiatorPermissionProfileUUID',
    'initiatorPermissionProfileType',
    'accidentStateName',
    'accidentState',
    'accidentLocation',
    'accidentLocationDescription',
    'createdAt',
    'updatedAt',
    'deletedAt',
  ],
) {}

export class GetEmergencySirenForStateSuccessResponse {
  @ApiProperty({
    description: '조회된 위급사이렌. 없는 경우는 null 로 세팅되서 응답된다.',
    required: true,
    nullable: true,
    type: () => GetEmergencySirenForStateResponse,
  })
  emergencySiren: GetEmergencySirenForStateResponse | null;
}
export class GetOneEmergencySirenForEnterSirenPageSuccessResponse {
  @ApiProperty({
    description: '조회된 위급사이렌. 없는 경우는 null 로 세팅되서 응답된다.',
    required: true,
    nullable: true,
    type: () => GetEmergencySirenForFirstCheckResponse,
  })
  emergencySiren: GetEmergencySirenForFirstCheckResponse | null;
  @ApiProperty({
    description: '조회된 위급사이렌. 없는 경우는 null 로 세팅되서 응답된다.',
    required: true,
    nullable: true,
    type: () => EmergencySirenSettingDefaultSuccessResponse,
  })
  emergencySirenSetting: EmergencySirenSettingDefaultSuccessResponse | null;
}
export class EvacueeCountItemBaseResponse {
  @ApiProperty({
    description: `총 대상자 수.`,
    required: true,
    nullable: false,
  })
  totalTargetCount: number;
  @ApiProperty({
    description: `대피완료자 수`,
    required: true,
    nullable: false,
  })
  evacueeCount: number;
  @ApiProperty({
    description: `대피 완료하지 못한 사람 수`,
    required: true,
    nullable: false,
  })
  NonEvacueeCount: number;
}
export class FindOneEmergencySirenDetailAggregateResultItemBaseResponse extends EvacueeCountItemBaseResponse {
  @ApiProperty({
    description: '조직의 이름.',
    required: true,
    nullable: false,
  })
  name: string;
}
export class FindOneEmergencySirenDetailForContractorAggregateResultItemResponse extends FindOneEmergencySirenDetailAggregateResultItemBaseResponse {
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  contractorUUID: string;
}
export class FindOneEmergencySirenDetailForPartnerCompanyAggregateResultItemResponse extends FindOneEmergencySirenDetailAggregateResultItemBaseResponse {
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  partnerCompanyUUID: string;
}
export class FindOneEmergencySirenDetailForContractorSuccessResponse {
  @ApiProperty({
    description: '조회된 위급사이렌.',
    required: true,
    nullable: false,
    type: () => EmergencySirenMappingUUIDDataResponse,
  })
  emergencySiren: EmergencySirenMappingUUIDDataResponse;
  @ApiProperty({
    description:
      '시공사 데이터 리스트. 시공사 하나이면 길이 1짜리. 혹은 없으면 빈 어레이 내려감',
    required: true,
    nullable: false,
    type: () => [
      FindOneEmergencySirenDetailForContractorAggregateResultItemResponse,
    ],
  })
  contractorAggregate: Array<FindOneEmergencySirenDetailForContractorAggregateResultItemResponse>;
  @ApiProperty({
    description: '협력사 데이터 리스트. 없으면 빈 어레이 내려감',
    required: true,
    nullable: false,
    type: () => [
      FindOneEmergencySirenDetailForPartnerCompanyAggregateResultItemResponse,
    ],
  })
  partnerCompanyAggregate: Array<FindOneEmergencySirenDetailForPartnerCompanyAggregateResultItemResponse>;
}
export class FindOneEmergencySirenDetailForPartnerCompanySuccessResponse extends OmitType(
  FindOneEmergencySirenDetailForContractorSuccessResponse,
  ['contractorAggregate'],
) {}

import { ApiProperty } from '@nestjs/swagger';
import {
  PermissionProfileAndAttendanceInfoType,
  PermissionProfileAndAttendanceInfoTypeEnum,
} from '../schemas/review-item.schema';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';
import { RISK_ASSESSMENT_CONFIRM_LIST_LENGTH } from '../../../constants/MongoConstraintConstants';

export class RiskAssessmentCheckUserBaseResponse {
  @ApiProperty({
    description: `유저 uuid`,
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: `권한 프로필의 uuid`,
    required: true,
    nullable: false,
  })
  permissionProfileUUID: string;
  @ApiProperty({
    description: `권한 프로필의 종류(현장,협력사,시공사)`,
    required: true,
    nullable: false,
    enum: PermissionProfileAndAttendanceInfoTypeEnum,
  })
  profileType: PermissionProfileAndAttendanceInfoType;
  @ApiProperty({
    description: `유저 이름 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  name: string;
  @ApiProperty({
    description: `소속사 이름(시공사 or 협력사 or 현장 이름) ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  affiliatedCompany: string;
  @ApiProperty({
    description: `직책직종 텍스트 ${NAME_LENGTH_CONSTANT}자 제한`,
    required: true,
    nullable: false,
  })
  jobTitle: string;
}

export class RiskAssessmentConfirmedListBaseResponse {
  @ApiProperty({
    description: `위험성 평가, TBM 문서 확인 날짜`,
    required: true,
    nullable: false,
  })
  checkWorkingDate: Date;
  @ApiProperty({
    description: `문서 확인 유저 리스트`,
    required: true,
    nullable: false,
    type: () => [RiskAssessmentCheckUserBaseResponse],
  })
  confirmedUserList: RiskAssessmentCheckUserBaseResponse[];
  @ApiProperty({
    description: `문서 확인 유저 수. 최소 0, 최대$${RISK_ASSESSMENT_CONFIRM_LIST_LENGTH}
    일시적으로 수 안맞을 수 있음. 정확한 숫자는 confirmedUserList 길이`,
    required: true,
    nullable: false,
  })
  count: number;
  @ApiProperty({
    description: `문서 식별자 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  document: string;
}

export class RiskAssessmentUnConfirmedListBaseResponse {
  @ApiProperty({
    description: `위험성 평가, TBM 문서 확인 날짜`,
    required: true,
    nullable: false,
  })
  checkWorkingDate: Date;
  @ApiProperty({
    description: `문서 미확인 유저 리스트`,
    required: true,
    nullable: false,
    type: () => [RiskAssessmentCheckUserBaseResponse],
  })
  unConfirmedUserList: RiskAssessmentCheckUserBaseResponse[];
  @ApiProperty({
    description: `문서 미확인 유저 수. 최소 0, 최대$${RISK_ASSESSMENT_CONFIRM_LIST_LENGTH}
    일시적으로 수 안맞을 수 있음. 정확한 숫자는 confirmedUserList 길이`,
    required: true,
    nullable: false,
  })
  count: number;
  @ApiProperty({
    description: `문서 식별자 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  document: string;
}

export class ConfirmAssessmentDocumentSuccessResponse {
  @ApiProperty({
    description: '수정된 확인자 목록.(문서가 TBM 이면 참석자)',
    required: true,
    nullable: false,
    type: () => RiskAssessmentConfirmedListBaseResponse,
  })
  riskAssessmentConfirmedList: RiskAssessmentConfirmedListBaseResponse;
  @ApiProperty({
    description: '수정된 미확인자 목록.',
    required: true,
    nullable: false,
    type: () => RiskAssessmentUnConfirmedListBaseResponse,
  })
  riskAssessmentUnConfirmedList: RiskAssessmentUnConfirmedListBaseResponse;
}

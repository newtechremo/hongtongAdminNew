import { ApiProperty, OmitType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDate,
  IsDateString,
  IsIn,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { PageNation } from '../../../base/pageNation';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { DocumentDiscriminators } from '../schemas/risk-assessment-document.schema';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { Types } from 'mongoose';
import { WorkPlanForVehicleOperationsDocumentSchema } from '../schemas/work-plan-for-vehicle-operation-document.schema';

export class GetWorkPlanGuideDataQueryDto {
  @ApiProperty({
    description: `가이드 데이터 조회할 작업계획서 종류. 일단 차량 운행 작업계획서 내용만 있으므로 아무 문자나 세팅해서 보내도록 한다.${lineBreakFromMD}
    나중에 문서 종류 ${WorkPlanForVehicleOperationsDocumentSchema.getCollectionName()} 과 같은 것을 넣도록 한다.`,
    required: true,
    nullable: false,
  })
  @IsString()
  documentKind: string;
  @ApiProperty({
    description: `가이드 데이터 종류.${lineBreakFromMD}
    workplaceSafetyCheckList 는 안전점검요인 리스트${lineBreakFromMD}
    operatingPathAndMethod 는 운행계획 및 방법 리스트`,
    required: true,
    nullable: false,
    enum: ['workplaceSafetyCheckList', 'operatingPathAndMethod'],
  })
  @IsIn(['workplaceSafetyCheckList', 'operatingPathAndMethod'])
  category: 'workplaceSafetyCheckList' | 'operatingPathAndMethod';
}
export class GetAllDocumentParamsDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}

export class GetAllDocumentQueryDto extends PageNation {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `조회할 문서 종류.${lineBreakFromMD}
    ${DocumentDiscriminators.map((discriminator) =>
      discriminator.getCollectionName(),
    ).join(lineBreakFromMD)}`,
    required: false,
    nullable: false,
    enum: DocumentDiscriminators.map((discriminator) =>
      discriminator.getCollectionName(),
    ),
  })
  @IsOptional()
  @IsString()
  kind?: string;
  @ApiProperty({
    description: `협력사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `시공사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;

  @ApiProperty({
    description: `TBM 검색 시 사용하는 파라미터로 위험성 평가 문서 조회시에는 사용안함.
    workingDay 가 포함되어있는 월간 데이터 조회.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  workingDay?: Date;
  @ApiProperty({
    description: `TBM 검색 시 사용하는 파라미터로 위험성 평가 문서 조회시에는 사용안함.
    workingDay or createdAt 을 세팅하며 이에 따라 최신기준 정렬 키 지정됨.(default 는 workingDay)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsIn(['workingDay', 'createdAt'])
  sortKey?: 'workingDay' | 'createdAt';
}

export class GetAllDocumentDto extends PageNation {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `조회할 문서 종류.${lineBreakFromMD}
    ${DocumentDiscriminators.map((discriminator) =>
      discriminator.getCollectionName(),
    ).join(lineBreakFromMD)}`,
    required: false,
    nullable: false,
    enum: DocumentDiscriminators.map((discriminator) =>
      discriminator.getCollectionName(),
    ),
  })
  @IsOptional()
  @IsString()
  kind?: string;
  @ApiProperty({
    description: `협력사 UUID.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
  @ApiProperty({
    description: `시공사 UUID`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `집계 할 떄나 확인자 미확인자 생성 로직에서 대상 협력사들 용도로 사용하는 파라미터.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4, { each: true })
  joinedPartnerCompanyUUIDList?: string[];
  @ApiProperty({
    description: `집계 할 떄 응답에 포함될 협력사 갯수.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsNumber()
  joinedPartnerCompanyUUIDListTotalCount?: number;

  @ApiProperty({
    description: `작업 기간 내의 문서 필터`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  checkWorkingDate?: Date;

  @ApiProperty({
    description: `TBM 검색 시 사용하는 파라미터로 위험성 평가 문서 조회시에는 사용안함.
    workingDay 가 포함되어있는 월간 데이터 조회.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  workingDay?: Date;
  @ApiProperty({
    description: `TBM 및 위험성평가 회의록 검색 시 사용하는 파라미터로 위험성 평가 문서 조회시에는 사용안함.
    workingDay or meetingDay or createdAt 을 세팅하며 이에 따라 최신기준 정렬 키 지정됨.(default 는 workingDay. 위험성 평가 회의록인 경우는 meetingDay)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsIn(['workingDay', 'meetingDay', 'createdAt'])
  sortKey?: 'workingDay' | 'meetingDay' | 'createdAt';

  @ApiProperty({
    description: `삭제된 문서 포함 여부.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsBoolean()
  withDeleted?: boolean;
}
export class GetAllDocumentForConfirmUnConfirmListDto extends OmitType(
  GetAllDocumentDto,
  [
    'partnerCompanyUUID',
    'joinedPartnerCompanyUUIDList',
    'joinedPartnerCompanyUUIDListTotalCount',
  ],
) {
  @ApiProperty({
    description: `문서 조회시 사용할 협력사 UUID List`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4, { each: true })
  partnerCompanyUUIDList?: string[];
}

export class GetOrganizationDocumentAggregationQueryDto extends PageNation {
  @ApiProperty({
    description: `시공사 UUID(시공사 관리자로 조회할 떄만 세팅)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;
  @ApiProperty({
    description: `협력사 UUID(협력사 관리자로 조회할 때만 세팅)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  partnerCompanyUUID?: string;
}

export class GetOneDetailRiskAssessmentDocumentParamsDto {
  @ApiProperty({
    description: `상세 조회할 위험성평가 document _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
export class GetOneRiskAssessmentDocumentWithRangeParamsDto {
  @ApiProperty({
    description: `기간별 확인자&미확인자 리스트 조회할 위험성평가 document _id(ObjectId)${lineBreakFromMD}
    (종료된 문서만 조회 가능하다.)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;

  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
}
export class GetOneRiskAssessmentDocumentWithRangeCursorDto {
  @ApiProperty({
    description: `커서용 확인자 리스트 document _id(ObjectId)${lineBreakFromMD}
    처음 조회시에는 세팅하지 않는다.
    커서가 제공될 시 데이터 순서는 커서 이후 데이터 부터 조회 된다.`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  cursorConfirmDocumentId: string;
  @ApiProperty({
    description: `커서용 미확인자 리스트 document _id(ObjectId)${lineBreakFromMD}
    처음 조회시에는 세팅하지 않는다.
    커서가 제공될 시 데이터 순서는 커서 이후 데이터 부터 조회 된다.`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  cursorUnConfirmDocumentId: string;
}
export class GetOneRiskAssessmentDocumentWithRangeQueryDto {
  @ApiProperty({
    description: `커서로 해당 파라미터를 세팅하지 않고 보낸 결과의 마지막 미확인자 리스트의 checkWorkingDate DateString 값.${lineBreakFromMD}
    처음 조회시에는 세팅하지 않는다.
    커서가 제공될 시 데이터 순서는 커서 이후 데이터 부터 조회 된다.(확인자, 미확인자 모두 동일)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  cursor?: Date;
  @ApiProperty({
    description: `기간별 확인자&미확인자 리스트 조회할 기간의 시작.(종료된 문서만 조회 가능하다.)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  startedAt?: Date;
  @ApiProperty({
    description: `기간별 확인자&미확인자 리스트 조회할 리스트 기간의 종료.(종료된 문서만 조회 가능하다.)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  endedAt?: Date;
}
export class GetOneDetailRiskAssessmentDocumentDto {
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `document 의 대상 현장(TongPlace Entity. Document 아님)`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlace;
}
export class FindConfirmAndUnConfirmListFromDocumentWithRangeParamsDto {
  @ApiProperty({
    description: `커서로 해당 파라미터를 세팅하지 않고 보낸 결과의 마지막 미확인자 리스트의 checkWorkingDate DateString 값.${lineBreakFromMD}
    처음 조회시에는 세팅하지 않는다.
    커서가 제공될 시 데이터 순서는 커서 이후 데이터 부터 조회 된다.(확인자, 미확인자 모두 동일)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  cursor?: Date;
  @ApiProperty({
    description: `기간별 확인자&미확인자 리스트 조회할 기간의 시작.(종료된 문서만 조회 가능하다.)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  startedAt?: Date;

  @ApiProperty({
    description: `기간별 확인자&미확인자 리스트 조회할 리스트 기간의 종료.(종료된 문서만 조회 가능하다.)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  endedAt?: Date;
}
export class FindConfirmAndUnConfirmListRangeParamsDto {
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  document: Types.ObjectId;

  @ApiProperty({
    description: `커서로 해당 파라미터를 세팅하지 않고 보낸 결과의 마지막 미확인자 리스트의 checkWorkingDate DateString 값.${lineBreakFromMD}
    처음 조회시에는 세팅하지 않는다.
    커서가 제공될 시 데이터 순서는 커서 이후 데이터 부터 조회 된다.(확인자, 미확인자 모두 동일)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  cursor?: Date;
  @ApiProperty({
    description: `기간별 확인자&미확인자 리스트 조회할 기간의 시작.(종료된 문서만 조회 가능하다.)`,
    required: false,
    nullable: false,
  })
  @IsDate()
  startedAt?: Date;

  @ApiProperty({
    description: `기간별 확인자&미확인자 리스트 조회할 리스트 기간의 종료.(종료된 문서만 조회 가능하다.)`,
    required: false,
    nullable: false,
  })
  @IsDate()
  endedAt?: Date;
}

export class CountDocumentsDto {
  @ApiProperty({
    description: `시공사`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  contractorUUID?: string;

  @ApiProperty({
    description: `현장`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  @IsString()
  tongPlaceUUID?: string;

  @ApiProperty({
    description: `시작일`,
    required: true,
    nullable: false,
  })
  @IsDate()
  startedAt: Date;

  @ApiProperty({
    description: `종료일`,
    required: true,
    nullable: false,
  })
  @IsDate()
  endedAt: Date;
}

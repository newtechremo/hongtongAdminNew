import { MongoDBModelBaseResponse } from '../../../base/responseBaseClass';
import { ApiProperty } from '@nestjs/swagger';
import { ContractorDocument } from '../../contractors/schemas/contractor.schema';
import { TongPlaceDocument } from '../../tong-places/schemas/tongPlace.schema';
import { SafetyEducationLatestUserDocument } from '../schemas/safety-education-latest-user.schema';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class FindSafetyEducationLatestConfirmBaseResponse extends MongoDBModelBaseResponse {
  @ApiProperty({
    description: `시공사`,
    required: true,
    nullable: false,
  })
  contractor: ContractorDocument;
  @ApiProperty({
    description: `현장`,
    required: true,
    nullable: false,
  })
  tongPlace: TongPlaceDocument;
  @ApiProperty({
    description: `유저 uuid`,
    required: true,
    nullable: false,
  })
  userUUID: string;
  @ApiProperty({
    description: `유저`,
    required: true,
    nullable: false,
  })
  user: SafetyEducationLatestUserDocument;
  @ApiProperty({
    description: `마지막 참석한 교육일(UTC+0) 현장 타임존에 따른 시간을 UTC 0로 저장한 값.${lineBreakFromMD}
    안전교육의 교육일을 세팅하도록한다.`,
    required: true,
    nullable: false,
  })
  educationDate: Date;
  @ApiProperty({
    description: `생성일`,
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: `수정일`,
    required: true,
    nullable: false,
  })
  updatedAt: Date;
  @ApiProperty({
    description: `삭제일`,
    required: false,
    nullable: false,
  })
  deletedAt?: Date;
}

export class GetOverMonthSafetyEducationLatestConfirmSuccessResponse {
  @ApiProperty({
    description: `파라미터인 month count 초과자 리스트`,
    required: true,
    nullable: false,
    type: () => [FindSafetyEducationLatestConfirmBaseResponse],
  })
  documents: FindSafetyEducationLatestConfirmBaseResponse[];
  @ApiProperty({
    description: `총 갯수.`,
    required: true,
    nullable: false,
  })
  totalCount: number;
}

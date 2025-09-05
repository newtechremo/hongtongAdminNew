import { SafetyEducationDocument } from '../schemas/safety-education.schema';
import { Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateSafetyEducationLatestConfirmDto {
  @ApiProperty({
    description: '대상 참석 데이터 _id(ObjectId).',
    required: true,
    nullable: false,
  })
  confirmId: Types.ObjectId | string;
  @ApiProperty({
    description: '대상 유저 uuid.',
    required: true,
    nullable: false,
  })
  userUUID: string;
  @ApiProperty({
    description: 'confirmId 에 해당하는 안전교육.',
    required: true,
    nullable: false,
  })
  safetyEducation: SafetyEducationDocument;

  constructor(params?: {
    confirmId: Types.ObjectId | string;
    userUUID: any;
    safetyEducation: any;
  }) {
    if (params) {
      this.confirmId = params.confirmId;
      this.userUUID = params.userUUID;
      this.safetyEducation = params.safetyEducation;
    }
  }
}

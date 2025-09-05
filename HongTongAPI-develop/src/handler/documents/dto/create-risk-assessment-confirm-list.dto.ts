import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsString } from 'class-validator';

export class CreateRiskAssessmentConfirmListDto {
  constructor(params?: { checkWorkingDate: Date; document: string }) {
    if (params) {
      this.checkWorkingDate = params.checkWorkingDate;
      this.document = params.document;
    }
  }
  @ApiProperty({
    description: `위험성 평가 문서 확인 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  checkWorkingDate: Date;
  @ApiProperty({
    description: `document objectId`,
    required: true,
    nullable: false,
  })
  @IsString()
  document: string;
}

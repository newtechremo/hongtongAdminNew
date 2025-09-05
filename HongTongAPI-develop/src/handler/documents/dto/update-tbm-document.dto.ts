import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsMongoId,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import {
  TBM_ETC_DESCRIPTION_MAX_LENGTH,
  TBM_TASK_DESCRIPTION_MAX_LENGTH,
} from '../../../constants/MongoConstraintConstants';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';

export class UpdateTBMDocumentParamsDto {
  @ApiProperty({
    description: `수정될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
}

export class UpdateContractorTBMDocumentParamsDto extends UpdateTBMDocumentParamsDto {
  @ApiProperty({
    description: `수정될 TBM 문서 소유한 시공사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}

export class UpdatePartnerCompanyTBMDocumentParamsDto extends UpdateTBMDocumentParamsDto {
  @ApiProperty({
    description: `수정될 TBM 문서 소유한 협력사 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}

export class UpdateTongPlaceTBMDocumentParamsDto extends UpdateTBMDocumentParamsDto {
  @ApiProperty({
    description: `수정될 TBM 문서 소유한 현장 uuid.`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}

export class UpdateTBMDocumentBodyDto {
  @ApiProperty({
    description: `TBM 작성일. API 요청 일보다 이후 일이어야함.(당일도 안됨)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  workingDay?: Date;
  @ApiProperty({
    description: `TBM 작업 내용 ${TBM_TASK_DESCRIPTION_MAX_LENGTH} 자 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  taskDescription?: string;
  @ApiProperty({
    description: `TBM 위험요인 ${TBM_TASK_DESCRIPTION_MAX_LENGTH} 자 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  riskFactor?: string;
  @ApiProperty({
    description: `TBM 안전 대책 ${TBM_TASK_DESCRIPTION_MAX_LENGTH} 자 제한`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  safetyMeasure?: string;

  @ApiProperty({
    description: `TBM 기타 내용. ${TBM_ETC_DESCRIPTION_MAX_LENGTH} 자 제한${lineBreakFromMD}
    제103조(안전교육) ① 법 제64조제1항제2호 또는 제3호에 따른 분야별 안전관리책임자 또는 안전관리담당자는 법 제65조에 따른 안전교육을 당일 공사작업자를 대상으로 매일 공사 착수 전에 실시하여야 한다.${lineBreakFromMD}
② 제1항에 따른 안전교육은 당일 작업의 공법 이해, 시공상세도면에 따른 세부 시공순서 및 시공기술상의 주의사항 등을 포함하여야 한다.${lineBreakFromMD}
③ 건설사업자와 주택건설등록업자는 제1항에 따른 안전교육 내용을 기록ㆍ관리해야 하며, 공사 준공 후 발주청에 관계 서류와 함께 제출해야 한다.${lineBreakFromMD}
개정 2020. 1. 7.${lineBreakFromMD}
 제103조의2(일요일 건설공사 시행 제한의 예외) 법 제65조의2 본문에서 “긴급 보수ㆍ보강 공사 등 대통령령으로 정하는 경우”란 다음 각 호의 어느 하나에 해당하는 경우를 말한다.${lineBreakFromMD}
1. 사고ㆍ재해의 복구 및 예방과 안전 확보를 위하여 긴급 보수ㆍ보강 공사가 필요한 경우${lineBreakFromMD}
2. 날씨ㆍ감염병 등 환경조건에 따라 작업일수가 부족하여 추가 작업이 필요한 경우${lineBreakFromMD}
3. 교통ㆍ환경 등의 문제로 평일 공사 시행이 어려운 경우${lineBreakFromMD}
4. 공법ㆍ공사의 특성상 연속적인 시공이 필요한 경우${lineBreakFromMD}
5. 민원, 소송, 보상 문제 등 건설사업자의 귀책사유가 아닌 외부 요인으로 인하여 공정이 지연된 경우${lineBreakFromMD}
6. 도서ㆍ산간벽지 등 낙후지역의 10일 미만의 단기공사로서 짧은 시일 내에 공사를 마칠 필요성이 크다고 인정되는 경우${lineBreakFromMD}
본조신설 2020. 12. 8${lineBreakFromMD}
`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @MaxLength(TBM_ETC_DESCRIPTION_MAX_LENGTH)
  @IsString()
  etcDescription?: string;
}

export class UpdateTBMDocumentDto {
  @ApiProperty({
    description: `수정될 TBM 문서 _id(ObjectId)`,
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
  @ApiProperty({
    description: `TBM 작성일. API 요청 일보다 이후 일이어야함.(당일도 안됨)`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDateString()
  workingDay?: Date;
  @ApiProperty({
    description: `TBM 작업 내용`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  taskDescription?: string;
  @ApiProperty({
    description: `TBM 위험요인`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  riskFactor?: string;
  @ApiProperty({
    description: `TBM 안전 대책`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  safetyMeasure?: string;

  @IsOptional()
  @MaxLength(TBM_ETC_DESCRIPTION_MAX_LENGTH)
  @IsString()
  etcDescription?: string;
}

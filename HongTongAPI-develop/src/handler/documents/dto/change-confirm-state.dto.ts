import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsMongoId,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { lineBreakFromMD } from '../../../utils/MarkDownUtils';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';

export class ConfirmDocumentParamsDto {
  @ApiProperty({
    description: '현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;

  @ApiProperty({
    description: '확인 위험성 평가 문서의 _id(ObjectId)',
    required: true,
    nullable: false,
  })
  @IsMongoId()
  documentId: string;
}

export class ConfirmDocumentBodyDto {
  @ApiProperty({
    description: `위험성 평가 문서 확인 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  checkWorkingDate: Date;
  @ApiProperty({
    description: `TBM or 안전교육 확인자 확인용인 경우 세팅하는 확인 대상 유저 UUID${lineBreakFromMD}
    
    *주의*
    
    위험성평가 확인용으로 API 호출시에는 세팅하지 않도록 주의한다.
    위험성평가는 API 호출자의 토큰정보 기반으로 확인자 세팅되며
    이 파라미터가 전달 될 시 토큰정보는 무시되고 이 정보를 기반으로 확인자 세팅됨.`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsUUID(4)
  userUUID?: string;
}

export class ChangeConfirmStateDto {
  @ApiProperty({
    description: `위험성 평가 문서 확인 날짜`,
    required: true,
    nullable: false,
  })
  @IsDateString()
  checkWorkingDate: Date;
  @ApiProperty({
    description: `document id`,
    required: true,
    nullable: false,
  })
  @IsString()
  document: string;
  @ApiProperty({
    description: `userUUID`,
    required: true,
    nullable: false,
  })
  @IsString()
  @IsUUID(4)
  userUUID: string;
  @ApiProperty({
    description: `현장 엔티티`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @ValidateNested()
  tongPlace?: TongPlace;

  constructor(params?: {
    checkWorkingDate: Date;
    document: string;
    userUUID: string;
    tongPlace?: TongPlace;
  }) {
    if (params) {
      this.checkWorkingDate = params.checkWorkingDate;
      this.document = params.document;
      this.userUUID = params.userUUID;
      if (params.tongPlace) this.tongPlace = params.tongPlace;
    }
  }
}

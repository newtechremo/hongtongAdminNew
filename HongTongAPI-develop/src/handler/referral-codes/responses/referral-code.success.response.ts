import { ApiProperty } from '@nestjs/swagger';

export class ReferralCodeDefaultResponse {
  @ApiProperty({
    description: '추천코드 식별자.',
    required: true,
    nullable: false,
  })
  uuid: string;
  @ApiProperty({
    description: '추천코드 코드 값.',
    required: true,
    nullable: false,
  })
  code: string;
  @ApiProperty({
    description: '추천코드 폐기 상태 값.(true 면 폐기된 코드)',
    required: true,
    nullable: false,
  })
  isDiscarded: boolean;
  @ApiProperty({
    description: '추천코드 등록 상태 값.(true 면 등록된 코드)',
    required: true,
    nullable: false,
  })
  isRegister: boolean;
  @ApiProperty({
    description: '추천코드 만료일',
    required: true,
    nullable: false,
  })
  expiredAt: Date;
  @ApiProperty({
    description: '추천코드 생성일',
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: '추천코드 수정일',
    required: true,
    nullable: false,
  })
  updatedAt: Date;
  @ApiProperty({
    description: '추천코드 삭제 or 폐기 일',
    required: false,
    nullable: true,
  })
  deletedAt: Date | null;
  @ApiProperty({
    description: '추천코드 발행 관리자 uuid',
    required: true,
    nullable: false,
  })
  issuerUUID: string;
  @ApiProperty({
    description: '추천코드 소유자(세일즈 매니저) uuid',
    required: false,
    nullable: true,
  })
  ownerUUID?: string | null;
  @ApiProperty({
    description: '추천코드 사용 현장 uuid',
    required: false,
    nullable: true,
  })
  tongPlaceUUID?: string | null;

  @ApiProperty({
    description: '추천코드 사용 시공사 uuid',
    required: false,
    nullable: true,
  })
  contractorUUID: string | null;
}
export class ReferralCodeRegisterBaseResponse {
  @ApiProperty({
    description: '추천코드 uuid',
    required: true,
    nullable: false,
  })
  referralCodeUUID: string;
  @ApiProperty({
    description: '추천코드 사용일',
    required: true,
    nullable: false,
  })
  createdAt: Date;
  @ApiProperty({
    description: '추천코드 사용정보 수정일',
    required: true,
    nullable: false,
  })
  updatedAt: Date;
  @ApiProperty({
    description: '추천코드 사용정보 삭제일',
    required: false,
    nullable: true,
  })
  deletedAt: Date | null;
}

export class ReferralCodeRegisterTongPlaceDefaultResponse extends ReferralCodeRegisterBaseResponse {
  @ApiProperty({
    description: '현장 uuid',
    required: true,
    nullable: false,
  })
  tongPlaceUUID: string;
}
export class ReferralCodeRegisterContractorDefaultResponse extends ReferralCodeRegisterBaseResponse {
  @ApiProperty({
    description: '시공사 uuid',
    required: true,
    nullable: false,
  })
  contractorUUID: string;
}

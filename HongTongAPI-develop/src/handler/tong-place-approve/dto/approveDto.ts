import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { TONG_PLACE_APPROVE_MEMO_MAX_LENGTH } from '../constants/tong-place-approve-constraint';

export type AssignBodyDtoPropsType = {
  isApproved: boolean;
  tongPlaceUUID: string;
  memo?: string;
};
export type AssignDtoPropsType = AssignBodyDtoPropsType & {
  signerUUID: string;
};
export class ApproveBodyDto {
  @ApiProperty({
    description: '결재 여부. true 면 결재 false 결재 취소',
    required: true,
    nullable: false,
  })
  @IsBoolean()
  isApproved: boolean;
  @ApiProperty({
    description: '결재 혹은 결재 취소할 현장 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
  @ApiProperty({
    description: '결재 비고 내용 텍스트',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @MaxLength(TONG_PLACE_APPROVE_MEMO_MAX_LENGTH)
  @IsString()
  memo?: string;
  constructor(props?: AssignBodyDtoPropsType) {
    if (props) {
      this.isApproved = props.isApproved;
      this.tongPlaceUUID = props.tongPlaceUUID;
      if (props.memo) this.memo = props.memo;
    }
  }
}

export class ApproveDto extends ApproveBodyDto {
  @ApiProperty({
    description: '결재자 UUID',
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  signerUUID: string;
  constructor(props?: AssignDtoPropsType) {
    super(props);
    if (props) {
      this.signerUUID = props.signerUUID;
    }
  }
}

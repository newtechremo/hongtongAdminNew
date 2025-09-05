import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { IsBusinessRegistrationNumber } from '../../../utils/validators/is-business-registration-number.validator';

export class BusinessRegisterNumberDuplicateCheckDto {
  @ApiProperty({
    description: `중복체크할 사업자 등록 번호`,
    required: true,
    nullable: false,
  })
  @IsBusinessRegistrationNumber()
  @IsString()
  businessRegisterNumber: string;
}

export class TongPlaceNumberDuplicateCheckDto {
  @ApiProperty({
    description: `중복체크할 현장 전화번호`,
    required: true,
    nullable: false,
  })
  @IsString()
  tongPlaceNumber: string;
}

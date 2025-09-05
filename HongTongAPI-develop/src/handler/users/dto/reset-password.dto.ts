import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsStrongPassword } from 'class-validator';
import { IsHongTongPassword } from '../../../utils/validators/passwordValidator';

export type ResetPasswordDtoPropsType = { phone: string; password: string };
export type ResetSalesManagerPasswordBodyDtoPropsType = Omit<
  ResetPasswordDtoPropsType,
  'phone'
>;
export class ResetPasswordDto {
  @ApiProperty({
    description: `유저 전화번호 (ID)`,
    required: true,
    nullable: false,
  })
  @IsString()
  phone: string;
  @ApiProperty({
    description: `유저 비밀번호 (숫자 6자리 string 또는 최소8자 strong password(소문자, 숫자, 특수문자 각 1개 이상 포함))`,
    required: true,
    nullable: false,
  })
  @IsHongTongPassword()
  password: string;
  constructor(props?: ResetPasswordDtoPropsType) {
    if (props) {
      this.phone = props.phone;
      this.password = props.password;
    }
  }
}
export class ResetSalesManagerPasswordBodyDto {
  @ApiProperty({
    description: `SalesManager 비밀번호 (처음에 생성시 숫자 6자리 string. 이후 변경시에는 최소8자 strong password(소문자, 숫자, 특수문자 각 1개 이상 포함))`,
    required: true,
    nullable: false,
  })
  @IsStrongPassword({
    minUppercase: 0,
    minLowercase: 1,
    minNumbers: 1,
    minSymbols: 1,
    minLength: 8,
  })
  password: string;
  constructor(props?: ResetSalesManagerPasswordBodyDtoPropsType) {
    if (props) {
      if (props.password) {
        this.password = props.password;
      }
    }
  }
}

export class ResetSalesManagerPasswordDto extends ResetSalesManagerPasswordBodyDto {
  constructor(props?: ResetSalesManagerPasswordBodyDtoPropsType) {
    super(props);
  }
}

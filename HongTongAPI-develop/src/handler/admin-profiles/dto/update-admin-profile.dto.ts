import { CreateAdminProfileBodyDtoPropsType } from './create-admin-profile.dto';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';

export type UpdateAdminProfileBodyDtoPropsType = Omit<
  CreateAdminProfileBodyDtoPropsType,
  'name' | 'phone' | 'locale'
> & { name?: string | null };
export type UpdateSalesManagerProfileBodyDtoPropsType =
  UpdateAdminProfileBodyDtoPropsType & {
    salesPartnerCompanyName?: string | null;
  };
export type UpdateAdminProfileDtoPropsType =
  UpdateSalesManagerProfileBodyDtoPropsType;
export class UpdateAdminProfileBodyDto {
  @ApiProperty({
    description: `email`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  email?: string | null;
  @ApiProperty({
    description: `이름`,
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name?: string;
  @ApiProperty({
    description: `주소`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  address?: string | null;
  @ApiProperty({
    description: `주소 상세`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  addressDetail?: string | null;
  @ApiProperty({
    description: `국적`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  nationality?: string | null;
  @ApiProperty({
    description: `대표 업종`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  representativeIndustry?: string | null;
  @ApiProperty({
    description: `수정될 프로필 소유자 User UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  userUUID: string;
  constructor(props?: UpdateAdminProfileBodyDtoPropsType) {
    if (props) {
      this.userUUID = props.userUUID;
      if (props.name) this.name = props.name;
      if (props.email !== undefined) this.email = props.email;
      if (props.address !== undefined) this.address = props.address;
      if (props.addressDetail !== undefined)
        this.addressDetail = props.addressDetail;
      if (props.nationality !== undefined) this.nationality = props.nationality;
      if (props.representativeIndustry !== undefined)
        this.representativeIndustry = props.representativeIndustry;
    }
  }
}
export class UpdateSalesManagerProfileBodyDto extends UpdateAdminProfileBodyDto {
  @ApiProperty({
    description: `세일즈 매니저 프로필 생성인 경우 세일즈 매니저 회사 이름.`,
    required: false,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  salesPartnerCompanyName?: string | null;
  constructor(props?: UpdateSalesManagerProfileBodyDtoPropsType) {
    super(props);
    if (props) {
      if (props.salesPartnerCompanyName)
        this.salesPartnerCompanyName = props.salesPartnerCompanyName;
    }
  }
}
export class UpdateAdminProfileDto extends UpdateSalesManagerProfileBodyDto {
  constructor(props?: UpdateAdminProfileDtoPropsType) {
    super(props);
  }
}

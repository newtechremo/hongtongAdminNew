import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { NAME_LENGTH_CONSTANT } from '../../../constants/VarcharConstants';

export class UpdateTeamInfoBodyDto {
  constructor(params?: { name?: string }) {
    if (params) {
      this.name = params.name;
    }
  }
  @ApiProperty({
    description: `수정할 이름`,
    required: true,
    nullable: false,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(NAME_LENGTH_CONSTANT)
  name: string;
  @ApiProperty({
    description: `teamUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  teamUUID: string;
}
export class UpdateContractorTeamInfoBodyDto extends UpdateTeamInfoBodyDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  contractorUUID: string;
}
export class UpdatePartnerCompanyTeamInfoBodyDto extends UpdateTeamInfoBodyDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  partnerCompanyUUID: string;
}
export class UpdateTongPlaceTeamInfoBodyDto extends UpdateTeamInfoBodyDto {
  @ApiProperty({
    description: `시공사 uuid`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  tongPlaceUUID: string;
}
export class UpdateTeamDto {
  @ApiProperty({
    description: `body params`,
    required: true,
    nullable: false,
    type: () => UpdateTeamInfoBodyDto,
  })
  @ValidateNested()
  body: UpdateTeamInfoBodyDto;

  @ApiProperty({
    description: `ownerUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  ownerUUID: string;
}

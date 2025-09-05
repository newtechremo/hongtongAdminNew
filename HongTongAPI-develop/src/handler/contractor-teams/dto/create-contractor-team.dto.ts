import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsString } from 'class-validator';
import { CreateTeamBodyDto } from '../../teams/dto/create-team.dto';
import { TIME_ZONE } from '../../tong-places/enum/tong-place-time-zone';

export class CreateContractorTeamBodyDto extends CreateTeamBodyDto {
  constructor(params?: {
    name: string;
    address?: string;
    addressDetail?: string;
    longitude?: number;
    latitude?: number;
    email?: string;
    tel?: string;
    phone?: string;
    businessRegisterNumber?: string;
    dunsNumber?: string;
    timeZoneLocale?: TIME_ZONE;
    logoImg?: string;
    businessRegisterNumberImg?: string;
    contractorUUID: string;
  }) {
    super(params);
    if (params) {
      this.contractorUUID = params.contractorUUID;
    }
  }
  @ApiProperty({
    description: `contractorUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

export class CreateContractorTeamDto {
  @ApiProperty({
    description: `teamUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  teamUUID: string;
  @ApiProperty({
    description: `contractorUUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
}

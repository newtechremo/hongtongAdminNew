import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';
import { AttendancesService } from '../../attendances/attendances.service';
import { PermissionsService } from '../../permissions/permissions.service';

export class GetAllAnnouncementTargetUserUuidListDto {
  @ApiProperty({
    description: `시공사 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  contractorUUID: string;
  @ApiProperty({
    description: `출근 서비스 인스턴스`,
    required: true,
    nullable: false,
  })
  attendancesService: AttendancesService;
}
export class GetTongPlaceAnnouncementTargetUserUuidListDto {
  @ApiProperty({
    description: `현장 UUID`,
    required: true,
    nullable: false,
  })
  @IsUUID(4)
  @IsString()
  tongPlaceUUID: string;
  @ApiProperty({
    description: `출근 서비스 인스턴스`,
    required: true,
    nullable: false,
  })
  attendancesService: AttendancesService;
  @ApiProperty({
    description: `권한 서비스 인스턴스`,
    required: true,
    nullable: false,
  })
  permissionsService: PermissionsService;
}

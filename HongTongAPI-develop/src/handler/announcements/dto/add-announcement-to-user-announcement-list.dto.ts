import { AnnouncementDocument } from '../schemas/announcement.schema';
import { ApiProperty } from '@nestjs/swagger';
import { AttendancesService } from '../../attendances/attendances.service';
import { PermissionsService } from '../../permissions/permissions.service';

export class AddAnnouncementToUserAnnouncementListDto {
  @ApiProperty({
    description: `전달받아야 하는 전달사항`,
    required: true,
    nullable: false,
  })
  announcement: AnnouncementDocument;
  @ApiProperty({
    description: `리스트 소유자 user.uuid`,
    required: true,
    nullable: false,
  })
  ownerUUID: string;
}
export class AddAnnouncementToUsersAnnouncementListDto {
  @ApiProperty({
    description: `전달사항 전달받을 유저 UUID list`,
    required: true,
    nullable: false,
  })
  ownerUUIDList: string[];
  @ApiProperty({
    description: `전달받아야 하는 전달사항`,
    required: true,
    nullable: false,
  })
  announcement: AnnouncementDocument;
}

export class AddContractorAnnouncementToTargetDto {
  @ApiProperty({
    description: `대상 전달사항`,
    required: true,
    nullable: false,
  })
  announcement: AnnouncementDocument;
  @ApiProperty({
    description: `출근 서비스 인스턴스`,
    required: true,
    nullable: false,
  })
  attendancesService: AttendancesService;
  @ApiProperty({
    description: `출근 서비스 인스턴스`,
    required: true,
    nullable: false,
  })
  permissionsService: PermissionsService;
}

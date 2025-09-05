import { ApiProperty } from '@nestjs/swagger';
import { PrimaryColumn, ManyToOne, JoinColumn, Entity } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { PartnerCompany } from '../../partner-companies/entities/partner-company.entity';
import { HongTongAttendanceEntity } from '../../../base/hongTongBaseEntity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { JobTitle } from '../../job-titles/entities/job-title.entity';
import { Team } from '../../teams/entities/team.entity';

@Entity()
export class PartnerCompanyAttendance extends HongTongAttendanceEntity {
  // relation
  @ApiProperty({
    description: '출근한 유저',
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.partnerCompanyAttendanceList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '출근 기록될 협력사',
    required: true,
    nullable: false,
    type: () => PartnerCompany,
  })
  @ManyToOne(
    () => PartnerCompany,
    (partnerCompany) => partnerCompany.partnerCompanyAttendanceList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'partnerCompanyUUID' })
  @PrimaryColumn({ name: 'partnerCompanyUUID', type: 'uuid' })
  partnerCompany: PartnerCompany | (PartnerCompany & string) | string;
  @ApiProperty({
    description: '출근한 현장',
    required: true,
    nullable: false,
    type: () => TongPlace,
  })
  @ManyToOne(() => TongPlace)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'tongPlaceUUID' })
  @PrimaryColumn({ name: 'tongPlaceUUID', type: 'uuid' })
  tongPlace: TongPlace | (TongPlace & string) | string;

  @ApiProperty({
    description: `직책/직종`,
    required: false,
    nullable: true,
    type: () => JobTitle,
  })
  @ManyToOne(() => JobTitle)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'jobTitleUUID' })
  jobTitle: JobTitle;
  @ApiProperty({
    description: `소속 팀`,
    required: false,
    nullable: true,
    type: () => Team,
  })
  @ManyToOne(() => Team)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'teamUUID' })
  team: Team;
}

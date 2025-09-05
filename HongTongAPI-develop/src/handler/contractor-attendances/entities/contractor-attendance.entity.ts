import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Contractor } from '../../contractors/entities/contractor.entity';
import { HongTongAttendanceEntity } from '../../../base/hongTongBaseEntity';
import { TongPlace } from '../../tong-places/entities/tong-place.entity';
import { JobTitle } from '../../job-titles/entities/job-title.entity';
import { Team } from '../../teams/entities/team.entity';

@Entity()
export class ContractorAttendance extends HongTongAttendanceEntity {
  // relation
  @ApiProperty({
    description: '출근한 유저',
    required: true,
    nullable: false,
    type: () => User,
  })
  @ManyToOne(() => User, (user) => user.contractorAttendanceList)
  @JoinColumn({ referencedColumnName: 'uuid', name: 'userUUID' })
  @PrimaryColumn({ name: 'userUUID', type: 'uuid' })
  user: User | (User & string) | string;
  @ApiProperty({
    description: '출근 기록될 시공사',
    required: true,
    nullable: false,
    type: () => Contractor,
  })
  @ManyToOne(
    () => Contractor,
    (contractor) => contractor.contractorAttendanceList,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ referencedColumnName: 'uuid', name: 'contractorUUID' })
  @PrimaryColumn({ name: 'contractorUUID', type: 'uuid' })
  contractor: Contractor | (Contractor & string) | string;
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
